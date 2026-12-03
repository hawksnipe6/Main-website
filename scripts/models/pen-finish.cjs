// Which pieces of the pen are gold. Everything else is silver.
//
// The STL parts carry no colour, but each is thousands of separate solids, so a whole piece is one metal
// or the other. The rules below come from the reference render (public/martand-dark.mp4), where the pen is
// silver with warm gold on the figures, the lattice panels and the lettering; the sword, the brick wall,
// the niche around Khandoba, the lotus petals and the beaded and carved rings stay silver. Pieces are
// told apart by their size and where they sit. Beads are under a millimetre or two long, letter strokes over 3.
// A bead is gold when the video shows it on a gold ornament (the garland on the lamp tower, the jewels on the
// dome plaques) and silver when it is part of a beaded ring or grid (rows above and below the lettering).
//   part:  'topi-top' | 'cap' | 'sword' | 'barrel' | 'topi-bottom'
//   piece: { tris, centre: [x, y, z], size: [w, d, h], radial } in the STL's millimetres, Z along the pen
//          (+Y is the side the sword is on, -Y the side with Khandoba on the cap and the battle on the barrel)
// To see the result without a full build: node scripts/models/preview-pen.cjs <stl-folder> out.png
const between = (v, lo, hi) => v >= lo && v <= hi

exports.isGold = (part, p) => {
  const [, y, z] = p.centre
  const r = p.radial
  const longest = Math.max(...p.size)
  switch (part) {
    case 'topi-top':
      return (
        p.tris >= 100000 || // the four carved ornaments on the dome
        (p.tris === 960 && between(z, 62, 62.6)) // the two jewels set in the heart of each ornament
      )
    case 'sword':
      return p.tris >= 100000 && p.size[2] < 20 // the two inlays along the blade; the blade itself is silver
    case 'cap':
      return (
        (p.tris >= 100000 && r > 8) || // Lord Khandoba, and the two lattice panels either side of the sword
        (z > 52 && between(r, 8.2, 8.9) && longest >= 1.5) || // the Om and swastika letters under the dome, crescents and dots included
        (between(z, 3, 7.6) && r >= 8.4 && longest >= 1.5 && p.size[2] < 5.3) || // script on the ring at the foot: not the twelve stone blocks behind it, which run the full 5.5mm of the ring
        (y < -7.5 && r >= 8.7 && between(z, 20, 40)) || // his weapons, crown and jewellery
        (y > 5 && r >= 8.8 && between(z, 10, 42)) // flowers and Om medallions on the lattice panels
      )
    case 'barrel':
      return (
        (p.tris >= 100000 && z > -50) || // the battle, the lamp tower and the figures beside it (not the carved ring below)
        (p.tris >= 3000 && y > 8 && between(z, -25, -12)) || // tiers of the lamp tower
        (longest < 3.2 && between(z, -57, -10) && r > 7) || // the lamps' cups, the garland of beads round the tower's crown, the mace tip
        (between(z, -7.5, -3.3) && r >= 8.4 && longest >= 1.2 && p.size[2] < 5.3) // script on the ring at the top, with its marks: not the stone blocks behind it
      )
    case 'topi-bottom':
      return between(z, -71, -66) && between(r, 8, 8.9) && longest >= 1.5 // the Om and swastika letters, crescents and dots included
    default:
      return false
  }
}
