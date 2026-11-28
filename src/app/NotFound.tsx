// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'

export function NotFound() {
  return (
    <Page>
      <div style={{ maxWidth: 620, margin: '80px auto' }}>
        <EmptyState
          heading="h1"
          title="Nothing filed here"
          action={<ButtonLink to="/">Return to the front page</ButtonLink>}
        >
          That page isn’t in the casebook. Your cases are on the front page.
        </EmptyState>
      </div>
    </Page>
  )
}
