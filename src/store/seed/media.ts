// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The seeded "photo" (a sketch of the first-floor plan from the start of Ch. III) is generated
// here and written to IndexedDB, so the demo works offline and after a reset.
import { getMedia, mediaWriting, putMedia } from '../../lib/media'
import { PLAN_MEDIA_ID } from './styles'

const PLAN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
<rect width="640" height="420" fill="#f1e8d4"/>
<g fill="none" stroke="#3b3732" stroke-width="3">
<rect x="40" y="60" width="560" height="300"/>
<line x1="40" y1="200" x2="600" y2="200"/><line x1="40" y1="230" x2="600" y2="230"/>
<line x1="170" y1="60" x2="170" y2="200"/><line x1="300" y1="60" x2="300" y2="200"/>
<line x1="430" y1="60" x2="430" y2="200"/><line x1="200" y1="230" x2="200" y2="360"/>
<line x1="360" y1="230" x2="360" y2="360"/><line x1="480" y1="230" x2="480" y2="360"/>
</g>
<g fill="#6e1e22" font-family="Georgia, serif" font-size="15">
<text x="56" y="132">Mrs I.</text><text x="186" y="132">Mr I.</text><text x="316" y="132">Cynthia</text>
<text x="446" y="132">Lawrence</text><text x="56" y="300">John</text><text x="216" y="300">Mary</text>
<text x="376" y="300">Hastings</text><text x="496" y="300">Bath</text>
<text x="250" y="221" font-size="13" fill="#75654f">gallery and passage</text>
</g>
<text x="40" y="38" font-family="Georgia, serif" font-style="italic" font-size="18" fill="#1c1a17">First floor, Styles (sketched from Ch. III)</text>
<text x="40" y="395" font-family="Georgia, serif" font-size="13" fill="#75654f">Doors between the rooms were bolted on the night.</text>
</svg>`

export function ensureSeedMedia(): Promise<void> {
  const p = writeSeedMedia()
  mediaWriting(p)
  return p
}

async function writeSeedMedia(): Promise<void> {
  try {
    const existing = await getMedia(PLAN_MEDIA_ID)
    if (existing) return
    await putMedia(new Blob([PLAN_SVG], { type: 'image/svg+xml' }), PLAN_MEDIA_ID)
  } catch {
    // IndexedDB unavailable (private window): the clue shows its caption instead.
  }
}
