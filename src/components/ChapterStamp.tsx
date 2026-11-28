// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { toRoman } from '../lib/roman'
import { Stamp } from './Stamp'

/** "STAMPED · CHAPTER X": the automatic chapter stamp on a fresh clipping (frame 05). */
export function ChapterStamp({ chapter, label = 'Chapter' }: { chapter: number; label?: string }) {
  return (
    <Stamp tone="red" tilt={-3}>
      Stamped · {label} {toRoman(chapter)}
    </Stamp>
  )
}
