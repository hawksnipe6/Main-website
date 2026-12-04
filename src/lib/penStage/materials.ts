import * as THREE from 'three'

// The metal. Sterling silver and gold, as physically based materials, with three additions that the plain
// model does not carry and that make close-up shots read as real:
//
//  1. Baked occlusion. The model arrives with two occlusion values per vertex (a tight one for crevices and a
//     broad one for how enclosed a surface is), baked in Blender and packed into its first UV set. They darken
//     what a carved recess would really hide, in the reflections and in the metal's own colour, as the
//     oxidised silver of temple work.
//  2. Micro surface. A procedural grain in the pen's own space. It tilts the normal by a degree or so, which
//     breaks up the mirror into the slightly alive highlights of real polished metal. It fades out by itself
//     where the grain would be smaller than a pixel, so it never shimmers on a wide shot and only appears as
//     the camera comes in.
//  3. Patina. Roughness and tint rise slowly where the occlusion is deepest.
//
// None of this needs UVs, which the model does not have.

export type FinishUniforms = {
  uMicro: { value: number }
  uAo: { value: number }
  uPatina: { value: number }
}

export type Finish = {
  silver: THREE.MeshPhysicalMaterial
  gold: THREE.MeshPhysicalMaterial
  uniforms: FinishUniforms
  dispose: () => void
}

const VERT_PARS = /* glsl */ `
attribute vec2 aAo;
varying vec2 vAo;
varying vec3 vObj;
`

const VERT_MAIN = /* glsl */ `
vAo = aAo;
vObj = position;
`

const FRAG_PARS = /* glsl */ `
varying vec2 vAo;
varying vec3 vObj;
uniform float uMicro;
uniform float uAo;
uniform float uPatina;
uniform vec3 uPatinaTint;

float h31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y);
  float b = mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y);
  return mix(a, b, f.z);
}

// Height of the micro surface at a point on the pen, in pen units (one is about 38 mm). fp is how much of
// the pen one pixel covers here: grain finer than that fades out instead of aliasing.
float microHeight(vec3 p, float fp) {
  const float grain = 340.0;
  float fade = 1.0 - smoothstep(0.2, 0.5, fp * grain);
  return (vnoise(p * grain) - 0.5) * fade * 0.00007;
}

vec3 bumpNormal(vec3 pos, vec3 N, float h) {
  vec3 dpdx = dFdx(pos);
  vec3 dpdy = dFdy(pos);
  float dhdx = dFdx(h);
  float dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, N);
  vec3 r2 = cross(N, dpdx);
  float det = dot(dpdx, r1);
  vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
  return normalize(abs(det) * N - grad);
}
`

// after <color_fragment>: patina on the colour, before the light model reads it
const FRAG_COLOR = /* glsl */ `
float aoT = clamp(vAo.x, 0.0, 1.0);
float aoB = clamp(vAo.y, 0.0, 1.0);
float patina = (1.0 - smoothstep(0.25, 0.85, aoT)) * uPatina;
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uPatinaTint, clamp(patina, 0.0, 1.0));
`

// after <roughnessmap_fragment>
const FRAG_ROUGH = /* glsl */ `
roughnessFactor = clamp(roughnessFactor + patina * 0.3, 0.04, 1.0);
`

// after <normal_fragment_maps>
const FRAG_NORMAL = /* glsl */ `
if (uMicro > 0.001) {
  float fp = length(fwidth(vObj));
  normal = bumpNormal(-vViewPosition, normal, microHeight(vObj, fp) * uMicro);
}
`

// after <aomap_fragment>: the baked occlusion, on the reflections and on the direct light
const FRAG_AO = /* glsl */ `
float aoAll = mix(1.0, aoB, 0.7 * uAo) * mix(1.0, aoT, 0.8 * uAo);
reflectedLight.indirectDiffuse *= aoAll;
float dotNVao = saturate(dot(geometryNormal, geometryViewDir));
reflectedLight.indirectSpecular *= computeSpecularOcclusion(dotNVao, aoAll, material.roughness);
float cavity = mix(0.62, 1.0, smoothstep(0.05, 0.6, aoT));
reflectedLight.directDiffuse *= cavity;
reflectedLight.directSpecular *= cavity;
`

function metal(kind: 'silver' | 'gold', uniforms: FinishUniforms): THREE.MeshPhysicalMaterial {
  const silver = kind === 'silver'
  // The colour of a metal is the colour of its reflection at straight-on, so these are measured reflectances
  // (linear), not paint colours.
  const f0 = silver ? new THREE.Color().setRGB(0.95, 0.935, 0.9, THREE.LinearSRGBColorSpace) : new THREE.Color().setRGB(1.0, 0.76, 0.33, THREE.LinearSRGBColorSpace)
  const patinaTint = silver ? new THREE.Color().setRGB(0.42, 0.4, 0.38, THREE.LinearSRGBColorSpace) : new THREE.Color().setRGB(0.5, 0.29, 0.12, THREE.LinearSRGBColorSpace)
  const material = new THREE.MeshPhysicalMaterial({
    name: silver ? 'Sterling silver' : 'Gold',
    color: f0,
    metalness: 1,
    roughness: silver ? 0.23 : 0.18,
    envMapIntensity: 1,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMicro = uniforms.uMicro
    shader.uniforms.uAo = uniforms.uAo
    shader.uniforms.uPatina = uniforms.uPatina
    shader.uniforms.uPatinaTint = { value: patinaTint }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_PARS)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_MAIN)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + FRAG_ROUGH)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_NORMAL)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + FRAG_AO)
  }
  material.customProgramCacheKey = () => 'pen-finish-v4'
  return material
}

export function createFinish(lite: boolean): Finish {
  const uniforms: FinishUniforms = {
    uMicro: { value: lite ? 0.5 : 1 },
    uAo: { value: 1 },
    uPatina: { value: 0.6 },
  }
  const silver = metal('silver', uniforms)
  const gold = metal('gold', uniforms)
  return { silver, gold, uniforms, dispose: () => { silver.dispose(); gold.dispose() } }
}

const GOLD = /gold/i

/**
 * Dresses the loaded model: gold parts get the gold, the rest the silver, and the baked occlusion that came
 * as vertex colour moves to its own attribute so it does not tint the metal.
 */
export function dress(model: THREE.Object3D, finish: Finish): { meshes: THREE.Mesh[]; triangles: number } {
  const meshes: THREE.Mesh[] = []
  let triangles = 0
  model.traverse((node) => {
    const mesh = node as THREE.Mesh
    if (!mesh.isMesh) return
    const old = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    const gold = GOLD.test(mesh.name) || GOLD.test(mesh.parent?.name ?? '') || GOLD.test(old?.name ?? '')
    const geometry = mesh.geometry
    const count = geometry.getAttribute('position').count
    // The two occlusion values arrive as the first UV set (or, in older files, as vertex colour); either way they
    // move to an attribute of their own so nothing mistakes them for a texture coordinate or a tint.
    const baked = geometry.getAttribute('uv') ?? geometry.getAttribute('color')
    if (baked) {
      geometry.setAttribute('aAo', baked)
      geometry.deleteAttribute(geometry.getAttribute('uv') ? 'uv' : 'color')
    } else if (!geometry.getAttribute('aAo')) {
      geometry.setAttribute('aAo', new THREE.BufferAttribute(new Float32Array(count * 2).fill(1), 2))
    }
    mesh.material = gold ? finish.gold : finish.silver
    mesh.frustumCulled = false // the camera is always on the pen, and a few very large parts are not worth testing
    meshes.push(mesh)
    triangles += (geometry.index ? geometry.index.count : count) / 3
  })
  return { meshes, triangles }
}
