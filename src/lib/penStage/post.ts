import * as THREE from 'three'

// What happens to the picture after the scene is drawn: the camera. Everything stays in high dynamic range
// until the last step, the way a real sensor sees light, so a softbox reflected in silver can be far brighter
// than white and still hold its shape.
//
//   scene   anti-aliased half-float colour + a depth texture
//   focus   a lens blur: how soft each pixel is follows how far it sits from the focal plane (thin-lens
//           circle of confusion), gathered over a spiral of samples at half resolution (a blur is soft anyway);
//           sharp things never smear over the blurred ones behind them, and blurred things in front do spill
//           over what is behind. The final pass picks the sharp or the blurred picture per pixel
//   bloom   light that is too bright for the lens spreads a little: a dual-filter chain of blurs
//   final   tone mapping (Khronos PBR Neutral, which keeps gold gold), the studio backdrop under the pen, fine
//           grain, and a dither so that dark gradients never band

export type Quality = {
  dpr: number
  msaa: number
  dofSamples: number
  bloomLevels: number
  /** A ceiling on the pixels drawn, whatever the screen's density: a phone's screen is far denser than its chip is fast. */
  maxPixels?: number
}

/** From best to cheapest. The stage steps down this list when a device cannot keep up. */
export const QUALITY: Quality[] = [
  { dpr: 1.5, msaa: 4, dofSamples: 36, bloomLevels: 5 },
  { dpr: 1.25, msaa: 4, dofSamples: 28, bloomLevels: 5 },
  { dpr: 1, msaa: 2, dofSamples: 18, bloomLevels: 4 },
  { dpr: 1, msaa: 0, dofSamples: 0, bloomLevels: 3 },
]

/** The same ladder for a phone, a tablet or a small machine, which start a step down: a pixel budget rather than a fixed sharpness. */
export const QUALITY_LITE: Quality[] = [
  { dpr: 2, maxPixels: 1.3e6, msaa: 4, dofSamples: 24, bloomLevels: 4 },
  { dpr: 1.5, maxPixels: 0.9e6, msaa: 4, dofSamples: 18, bloomLevels: 4 },
  { dpr: 1.25, maxPixels: 0.6e6, msaa: 2, dofSamples: 10, bloomLevels: 3 },
  { dpr: 1, maxPixels: 0.4e6, msaa: 0, dofSamples: 0, bloomLevels: 3 },
]

export type FrameParams = {
  near: number
  far: number
  /** Distance from the camera to the plane in focus. */
  focus: number
  /** 0 is sharp throughout, 1 is a macro lens wide open. */
  dof: number
  /** The page's own background colour (linear), which the backdrop must match at the frame's edge. */
  bg: THREE.Color
  /** The colour the backdrop lifts to under the pen, as if a soft spot lit the paper behind it. */
  haloColor: THREE.Color
  halo: number
  /** Where that light sits, in screen uv. */
  centre: THREE.Vector2
  exposure: number
  bloom: number
  grain: number
  time: number
  /** The band the pen may be seen in, in screen uv from the bottom: its lower edge, its upper edge, and how softly it lets go.
   *  Outside it the pen (and its glow) fades into the page, so on a screen held upright it never runs under the words.
   *  A lower edge below 0 and an upper above 1 leave the whole picture to the pen. */
  fade: THREE.Vector3
}

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

// How blurred something at view distance z is, as the radius in pixels of its disc of confusion.
const COC = /* glsl */ `
uniform float uNear;
uniform float uFar;
uniform float uFocus;
uniform float uScale;
uniform float uMaxCoc;
uniform float uAmount;
float linearDepth(float d) { return uNear * uFar / (uFar - d * (uFar - uNear)); }
float cocAt(float z) {
  return clamp(abs(z - uFocus) / max(z, 0.001) * uScale, 0.0, 1.0) * uMaxCoc * uAmount;
}
`

const dofFrag = (samples: number) => /* glsl */ `
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
${COC}
#define SAMPLES ${samples}
const float GOLDEN = 2.39996323;

float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

void main() {
  vec4 c0 = textureLod(tColor, vUv, 0.0);
  float z0 = linearDepth(textureLod(tDepth, vUv, 0.0).x);
  float coc0 = cocAt(z0);
  // in focus: nothing to do here, and the final pass will use the sharp picture anyway
  if (coc0 < 0.4) {
    gl_FragColor = c0;
    return;
  }
  vec4 col = c0;
  float tot = 1.0;
  float rot = ign(gl_FragCoord.xy) * 6.2831853;
  for (int i = 0; i < SAMPLES; i++) {
    float fi = float(i);
    // the samples cover this pixel's own blur disc, so a gentle blur is not starved of samples
    float r = coc0 * sqrt((fi + 0.5) / float(SAMPLES));
    float a = fi * GOLDEN + rot;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uTexel;
    vec4 cs = textureLod(tColor, uv, 0.0);
    float zs = linearDepth(textureLod(tDepth, uv, 0.0).x);
    float size = cocAt(zs);
    // something behind this pixel may not blur over it more than this pixel itself is blurred
    if (zs > z0) size = clamp(size, 0.0, coc0 * 2.0);
    float m = smoothstep(r - 0.5, r + 0.5, size);
    col += mix(col / tot, cs, m);
    tot += 1.0;
  }
  gl_FragColor = col / tot;
}
`

const BLOOM_DOWN = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uPre;
uniform float uThreshold;
uniform float uKnee;

vec3 prefilter(vec3 c) {
  if (uPre < 0.5) return c;
  float br = max(c.r, max(c.g, c.b));
  float soft = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  soft = soft * soft / (4.0 * uKnee + 0.0001);
  float contrib = max(soft, br - uThreshold) / max(br, 0.0001);
  return c * contrib;
}
vec3 P(vec2 o) { return prefilter(texture2D(tSrc, vUv + o * uTexel).rgb); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 karis(vec3 c) { return c / (1.0 + luma(c)); }

void main() {
  vec3 a = P(vec2(-2.0, -2.0)), b = P(vec2(0.0, -2.0)), c = P(vec2(2.0, -2.0));
  vec3 d = P(vec2(-2.0, 0.0)), e = P(vec2(0.0, 0.0)), f = P(vec2(2.0, 0.0));
  vec3 g = P(vec2(-2.0, 2.0)), h = P(vec2(0.0, 2.0)), i = P(vec2(2.0, 2.0));
  vec3 j = P(vec2(-1.0, -1.0)), k = P(vec2(1.0, -1.0)), l = P(vec2(-1.0, 1.0)), m = P(vec2(1.0, 1.0));
  vec3 col;
  if (uPre > 0.5) {
    // the first step averages with weights that tame single blazing pixels, so a glint never flickers
    vec3 g0 = (a + b + d + e) * 0.25;
    vec3 g1 = (b + c + e + f) * 0.25;
    vec3 g2 = (d + e + g + h) * 0.25;
    vec3 g3 = (e + f + h + i) * 0.25;
    vec3 g4 = (j + k + l + m) * 0.25;
    float w0 = 1.0 / (1.0 + luma(g0)), w1 = 1.0 / (1.0 + luma(g1)), w2 = 1.0 / (1.0 + luma(g2)), w3 = 1.0 / (1.0 + luma(g3)), w4 = 1.0 / (1.0 + luma(g4));
    col = (g0 * w0 * 0.125 + g1 * w1 * 0.125 + g2 * w2 * 0.125 + g3 * w3 * 0.125 + g4 * w4 * 0.5) / (w0 * 0.125 + w1 * 0.125 + w2 * 0.125 + w3 * 0.125 + w4 * 0.5);
  } else {
    col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  }
  gl_FragColor = vec4(col, 1.0);
}
`

const BLOOM_UP = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tLow;
uniform sampler2D tHigh;
uniform vec2 uTexel;
uniform float uMix;
void main() {
  vec2 t = uTexel;
  vec3 c = texture2D(tLow, vUv + t * vec2(-1.0, -1.0)).rgb
         + texture2D(tLow, vUv + t * vec2(0.0, -1.0)).rgb * 2.0
         + texture2D(tLow, vUv + t * vec2(1.0, -1.0)).rgb
         + texture2D(tLow, vUv + t * vec2(-1.0, 0.0)).rgb * 2.0
         + texture2D(tLow, vUv).rgb * 4.0
         + texture2D(tLow, vUv + t * vec2(1.0, 0.0)).rgb * 2.0
         + texture2D(tLow, vUv + t * vec2(-1.0, 1.0)).rgb
         + texture2D(tLow, vUv + t * vec2(0.0, 1.0)).rgb * 2.0
         + texture2D(tLow, vUv + t * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 16.0 * uMix + texture2D(tHigh, vUv).rgb, 1.0);
}
`

const FINAL = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform sampler2D tDof;
uniform sampler2D tDepth;
uniform vec2 uTexel;
${COC}
uniform vec3 uBg;
uniform vec3 uHaloColor;
uniform float uHalo;
uniform float uHaloK;
uniform vec2 uCentre;
uniform float uAspect;
uniform float uExposure;
uniform float uBloom;
uniform float uGrain;
uniform float uTime;
uniform vec3 uFade;

// Khronos PBR Neutral: the colour of what you photographed, with the top of the range rolled off gently
vec3 neutral(vec3 color) {
  const float StartCompression = 0.8 - 0.04;
  const float Desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < StartCompression) return color;
  float d = 1.0 - StartCompression;
  float newPeak = 1.0 - d * d / (peak + d - StartCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (Desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}

vec3 toSRGB(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec4 s = texture2D(tScene, vUv);
  if (uAmount > 0.004) {
    // The nearest of the pixel's neighbours decides how sharp it is: on the pen's edge, the pen wins.
    float z = textureLod(tDepth, vUv, 0.0).x;
    z = min(z, textureLod(tDepth, vUv + uTexel * vec2(1.0, 1.0), 0.0).x);
    z = min(z, textureLod(tDepth, vUv + uTexel * vec2(-1.0, 1.0), 0.0).x);
    z = min(z, textureLod(tDepth, vUv + uTexel * vec2(1.0, -1.0), 0.0).x);
    z = min(z, textureLod(tDepth, vUv + uTexel * vec2(-1.0, -1.0), 0.0).x);
    float w = smoothstep(0.35, 1.6, cocAt(linearDepth(z)));
    s = mix(s, texture2D(tDof, vUv), w);
  }
  float a = clamp(s.a, 0.0, 1.0);
  vec3 pen = neutral(s.rgb / max(a, 0.002) * uExposure);

  // the backdrop: the page's own colour, lifted a little under the pen, back to exactly the page's colour at the edges
  vec2 d = (vUv - uCentre) * vec2(uAspect, 1.0);
  float edge = smoothstep(0.0, 0.06, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
  float halo = exp(-dot(d, d) * uHaloK) * uHalo * edge;
  vec3 bg = mix(uBg, uHaloColor, halo);

  float inBand = smoothstep(uFade.x, uFade.x + uFade.z, vUv.y) * (1.0 - smoothstep(uFade.y - uFade.z, uFade.y, vUv.y));
  a *= inBand;

  vec3 col = mix(bg, pen, a);
  vec3 bl = texture2D(tBloom, vUv).rgb * uBloom * inBand;
  col += neutral(bl * uExposure);

  vec3 o = toSRGB(col);
  // grain and dither only where there is something to see: the flat page colour stays exactly the page colour
  float mask = clamp(a + halo * 6.0 + dot(bl, vec3(0.3333)) * 8.0, 0.0, 1.0);
  float n1 = hash12(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
  float n2 = hash12(gl_FragCoord.xy * 1.37 + 17.3 + fract(uTime) * 53.1) - 0.5;
  o += (n1 * uGrain + (n1 - n2) / 255.0) * mask;
  gl_FragColor = vec4(o, 1.0);
}
`

const rt = (w: number, h: number, opts: THREE.RenderTargetOptions = {}) =>
  new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
    ...opts,
  })

export class Post {
  private quality: Quality = QUALITY[0]
  private w = 2
  private h = 2
  private scene = new THREE.Scene()
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  private sceneTarget: THREE.WebGLRenderTarget | null = null
  private dofTarget: THREE.WebGLRenderTarget | null = null
  private down: THREE.WebGLRenderTarget[] = []
  private up: THREE.WebGLRenderTarget[] = []
  private dofMat: THREE.ShaderMaterial | null = null
  private downMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: BLOOM_DOWN,
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uPre: { value: 0 }, uThreshold: { value: 1.4 }, uKnee: { value: 0.7 } },
    depthTest: false,
    depthWrite: false,
  })
  private upMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: BLOOM_UP,
    uniforms: { tLow: { value: null }, tHigh: { value: null }, uTexel: { value: new THREE.Vector2() }, uMix: { value: 1 } },
    depthTest: false,
    depthWrite: false,
  })
  private finalMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FINAL,
    uniforms: {
      tScene: { value: null },
      tBloom: { value: null },
      tDof: { value: null },
      tDepth: { value: null },
      uTexel: { value: new THREE.Vector2() },
      uNear: { value: 0.1 },
      uFar: { value: 100 },
      uFocus: { value: 10 },
      uScale: { value: 3 },
      uMaxCoc: { value: 8 },
      uAmount: { value: 0 },
      uBg: { value: new THREE.Color() },
      uHaloColor: { value: new THREE.Color() },
      uHalo: { value: 0 },
      uHaloK: { value: 9 },
      uCentre: { value: new THREE.Vector2(0.5, 0.5) },
      uAspect: { value: 1 },
      uExposure: { value: 1 },
      uBloom: { value: 0.2 },
      uGrain: { value: 0.012 },
      uTime: { value: 0 },
      uFade: { value: new THREE.Vector3(-1, 2, 0.05) },
    },
    depthTest: false,
    depthWrite: false,
  })

  constructor(private renderer: THREE.WebGLRenderer) {
    this.quad.frustumCulled = false
    this.scene.add(this.quad)
  }

  /** The scene's colour target, for a caller that wants to see what was drawn. */
  get samples() {
    return this.quality.msaa
  }

  setQuality(q: Quality) {
    const rebuild = q.msaa !== this.quality.msaa || q.dofSamples !== this.quality.dofSamples || q.bloomLevels !== this.quality.bloomLevels
    this.quality = q
    if (rebuild) this.build()
  }

  /** `w` and `h` are in device pixels, the size of the canvas's drawing buffer. */
  setSize(w: number, h: number) {
    if (w === this.w && h === this.h && this.sceneTarget) return
    this.w = w
    this.h = h
    this.build()
  }

  private build() {
    this.disposeTargets()
    const { w, h } = this
    const depth = new THREE.DepthTexture(w, h)
    depth.format = THREE.DepthFormat
    depth.type = THREE.UnsignedIntType
    depth.minFilter = depth.magFilter = THREE.NearestFilter
    this.sceneTarget = rt(w, h, { samples: this.quality.msaa, depthBuffer: true, depthTexture: depth })
    this.dofTarget = this.quality.dofSamples > 0 ? rt(Math.ceil(w / 2), Math.ceil(h / 2)) : null

    const levels = this.quality.bloomLevels
    for (let i = 0; i < levels; i++) {
      const lw = Math.floor(w / 2 ** (i + 1))
      const lh = Math.floor(h / 2 ** (i + 1))
      this.down.push(rt(lw, lh))
      if (i < levels - 1) this.up.push(rt(lw, lh))
    }

    this.dofMat?.dispose()
    this.dofMat = this.quality.dofSamples > 0
      ? new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader: dofFrag(this.quality.dofSamples),
          uniforms: {
            tColor: { value: null },
            tDepth: { value: null },
            uTexel: { value: new THREE.Vector2() },
            uNear: { value: 0.1 },
            uFar: { value: 100 },
            uFocus: { value: 10 },
            uScale: { value: 3 },
            uMaxCoc: { value: 8 },
            uAmount: { value: 0 },
          },
          depthTest: false,
          depthWrite: false,
        })
      : null
  }

  private disposeTargets() {
    this.sceneTarget?.depthTexture?.dispose()
    this.sceneTarget?.dispose()
    this.dofTarget?.dispose()
    this.down.forEach((t) => t.dispose())
    this.up.forEach((t) => t.dispose())
    this.sceneTarget = this.dofTarget = null
    this.down = []
    this.up = []
  }

  private pass(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, this.camera)
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, p: FrameParams) {
    const { renderer } = this
    const sceneTarget = this.sceneTarget!
    // 1. the scene, into the half-float target; the clear leaves alpha at 0 wherever the pen is not
    renderer.setRenderTarget(sceneTarget)
    renderer.setClearColor(0x000000, 0)
    renderer.clear()
    renderer.render(scene, camera)

    // 2. the lens, at half resolution; the final pass chooses between this and the sharp picture
    const maxCoc = Math.max(3, (this.h / 1080) * 11)
    const useDof = !!(this.dofMat && this.dofTarget && p.dof > 0.004)
    if (useDof) {
      const u = this.dofMat!.uniforms
      u.tColor.value = sceneTarget.texture
      u.tDepth.value = sceneTarget.depthTexture
      u.uTexel.value.set(1 / this.w, 1 / this.h)
      u.uNear.value = p.near
      u.uFar.value = p.far
      u.uFocus.value = p.focus
      u.uAmount.value = p.dof
      u.uMaxCoc.value = maxCoc
      this.pass(this.dofMat!, this.dofTarget!)
    }

    // 3. bloom, from the sharp picture: a highlight's glow does not care about focus
    const levels = this.down.length
    let src: THREE.Texture = sceneTarget.texture
    let sw = this.w
    let sh = this.h
    for (let i = 0; i < levels; i++) {
      const u = this.downMat.uniforms
      u.tSrc.value = src
      u.uTexel.value.set(1 / sw, 1 / sh)
      u.uPre.value = i === 0 ? 1 : 0
      this.pass(this.downMat, this.down[i])
      src = this.down[i].texture
      sw = this.down[i].width
      sh = this.down[i].height
    }
    let low = this.down[levels - 1].texture
    let lw = this.down[levels - 1].width
    let lh = this.down[levels - 1].height
    for (let i = levels - 2; i >= 0; i--) {
      const u = this.upMat.uniforms
      u.tLow.value = low
      u.tHigh.value = this.down[i].texture
      u.uTexel.value.set(1 / lw, 1 / lh)
      this.pass(this.upMat, this.up[i])
      low = this.up[i].texture
      lw = this.up[i].width
      lh = this.up[i].height
    }

    // 4. to the screen
    const f = this.finalMat.uniforms
    f.tScene.value = sceneTarget.texture
    f.tBloom.value = low
    f.tDof.value = useDof ? this.dofTarget!.texture : null
    f.tDepth.value = sceneTarget.depthTexture
    f.uTexel.value.set(1 / this.w, 1 / this.h)
    f.uNear.value = p.near
    f.uFar.value = p.far
    f.uFocus.value = p.focus
    f.uAmount.value = useDof ? p.dof : 0
    f.uMaxCoc.value = maxCoc
    f.uBg.value.copy(p.bg)
    f.uHaloColor.value.copy(p.haloColor)
    f.uHalo.value = p.halo
    f.uCentre.value.copy(p.centre)
    f.uAspect.value = this.w / this.h
    f.uExposure.value = p.exposure
    f.uBloom.value = p.bloom
    f.uGrain.value = p.grain
    f.uTime.value = p.time
    f.uFade.value.copy(p.fade)
    this.pass(this.finalMat, null)
  }

  dispose() {
    this.disposeTargets()
    this.dofMat?.dispose()
    this.downMat.dispose()
    this.upMat.dispose()
    this.finalMat.dispose()
    this.quad.geometry.dispose()
  }
}
