// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Verb suggestions for a new thread (frame 04b), by what kind of cards it joins.
export type End = 'character' | 'evidence'

export function suggestionsFor(from: End, to: End): string[] {
  if (from === 'character' && to === 'character')
    return ['argued with', 'married to', 'vouches for', 'accuses', 'was seen with']
  if (from === 'character') return ['found', 'hid', 'wrote', 'mentioned', 'lied about']
  if (to === 'character') return ['names', 'implicates', 'clears', 'was found by']
  return ['supports', 'doesn’t fit with', 'happened before', 'explains']
}
