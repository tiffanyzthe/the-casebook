// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import s from './DropCap.module.css'

/** A paragraph with a large burgundy first letter (frames 01, 03). */
export function DropCap({ children, className }: { children: string; className?: string }) {
  const first = children.charAt(0)
  return (
    <p className={className}>
      <span className={s.cap} aria-hidden="true">
        {first}
      </span>
      <span className="visually-hidden">{first}</span>
      {children.slice(1)}
    </p>
  )
}
