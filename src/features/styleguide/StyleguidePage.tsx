// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// /styleguide: the "Hello styles" requirement (R2). Every typeface and weight, colour token,
// icon, texture, clipping state, thread style, pop-up, and board paper with its contrast.
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChapterStamp } from '../../components/ChapterStamp'
import { Checkbox } from '../../components/Checkbox'
import { Choice } from '../../components/Choice'
import { Clipping, type ClippingVariant } from '../../components/Clipping'
import { DropCap } from '../../components/DropCap'
import { EmptyState } from '../../components/EmptyState'
import { SelectField, TextArea, TextField } from '../../components/Field'
import { ICONS } from '../../components/icons'
import { Menu } from '../../components/Menu'
import { Modal } from '../../components/Modal'
import { Page } from '../../components/Page'
import { Popover } from '../../components/Popover'
import { Portrait, type PortraitTone } from '../../components/Portrait'
import { RunningHead } from '../../components/RunningHead'
import { Stamp, type StampTone } from '../../components/Stamp'
import { ThreadLine } from '../../components/ThreadLine'
import { contrastRatio } from '../../lib/contrast'
import { boardBackground, PAPERS, PATTERNS, THREADS } from '../../lib/paper'
import type { Certainty, PatternId } from '../../store/types'
import s from './Styleguide.module.css'

const COLOURS = [
  ['ink/black', '--ink-black', '#1c1a17'],
  ['ink/charcoal', '--ink-charcoal', '#3b3732'],
  ['ink/brown', '--ink-brown', '#75654f'],
  ['ink/faint', '--ink-faint', '#a39580'],
  ['ink/inverse', '--ink-inverse', '#f6f0e2'],
  ['paper/ivory', '--paper-ivory', '#f3ecdd'],
  ['paper/aged', '--paper-aged', '#eae0ca'],
  ['paper/sheet', '--paper-sheet', '#faf6ec'],
  ['rule/light', '--rule-light', '#c9bb9f'],
  ['rule/strong', '--rule-strong', '#1c1a17'],
  ['accent/red', '--accent-red', '#a3392b'],
  ['accent/burgundy', '--accent-burgundy', '#6e1e22'],
  ['accent/forest', '--accent-forest', '#2f4733'],
] as const

const TYPEFACES = [
  {
    name: 'Playfair Display',
    role: 'Headlines, names, numerals',
    family: 'var(--font-display)',
    styles: [
      { label: 'Bold 700', weight: 700, italic: false },
      { label: 'Bold Italic 700', weight: 700, italic: true },
      { label: 'Black 900', weight: 900, italic: false },
      { label: 'Black Italic 900', weight: 900, italic: true },
    ],
  },
  {
    name: 'Newsreader',
    role: 'Body, captions, quotes, small caps',
    family: 'var(--font-body)',
    styles: [
      { label: 'Regular 400', weight: 400, italic: false },
      { label: 'Italic 400', weight: 400, italic: true },
      { label: 'Medium 500', weight: 500, italic: false },
      { label: 'Medium Italic 500', weight: 500, italic: true },
      { label: 'SemiBold 600', weight: 600, italic: false },
      { label: 'SemiBold Italic 600', weight: 600, italic: true },
    ],
  },
  {
    name: 'Courier Prime',
    role: 'Stamps, labels, chapter marks',
    family: 'var(--font-mono)',
    styles: [
      { label: 'Regular 400', weight: 400, italic: false },
      { label: 'Bold 700', weight: 700, italic: false },
    ],
  },
]

const TEXT_STYLES = [
  {
    name: 'Ed/Headline Italic',
    css: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontStyle: 'italic',
      fontSize: 22,
      lineHeight: '27px',
    },
  },
  {
    name: 'Ed/Headline S',
    css: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, lineHeight: '21px' },
  },
  {
    name: 'Ed/Quote',
    css: { fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 17, lineHeight: '24px' },
  },
  {
    name: 'Ed/Body Italic',
    css: { fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, lineHeight: '21px' },
  },
  {
    name: 'Ed/Caption',
    css: { fontFamily: 'var(--font-body)', fontSize: 12.5, lineHeight: '17px' },
  },
  {
    name: 'Ed/Caption Italic',
    css: {
      fontFamily: 'var(--font-body)',
      fontStyle: 'italic',
      fontSize: 12.5,
      lineHeight: '17px',
    },
  },
  {
    name: 'Ed/Small Caps L',
    css: {
      fontFamily: 'var(--font-body)',
      fontWeight: 600,
      fontSize: 12.5,
      lineHeight: '18px',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'Ed/Mono',
    css: {
      fontFamily: 'var(--font-mono)',
      fontSize: 11.5,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'Ed/Mono Bold',
    css: {
      fontFamily: 'var(--font-mono)',
      fontWeight: 700,
      fontSize: 11.5,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
    },
  },
] as const

const CLIPPINGS: { variant: ClippingVariant; label: string; body: string; caption: string }[] = [
  {
    variant: 'fact',
    label: 'Fact · Ch. IV',
    body: 'A scrap of a burnt will in the bedroom grate.',
    caption: 'From your note',
  },
  {
    variant: 'testimony',
    label: 'Testimony · Ch. IV',
    body: 'Dorcas heard a quarrel in the boudoir at about four.',
    caption: 'Dorcas, unverified',
  },
  {
    variant: 'conjecture',
    label: 'Conjecture · Ch. VI',
    body: 'Was the poison in the cocoa, not the coffee?',
    caption: 'Your hunch',
  },
  {
    variant: 'unfiled',
    label: 'Unfiled · Ch. VI',
    body: 'Verdict: wilful murder by persons unknown.',
    caption: 'Tap to add a caption',
  },
]

const CERTAINTIES: { id: Certainty; label: string }[] = [
  { id: 'confirmed', label: 'Confirmed: solid' },
  { id: 'suspected', label: 'Suspected: dashed' },
  { id: 'testimony', label: 'Testimony: dotted' },
]

const STAMPS: StampTone[] = ['red', 'forest', 'ink', 'burgundy', 'brown']
const PORTRAITS: PortraitTone[] = ['ink', 'burgundy', 'forest', 'faint']
const DEMO_TABS = [
  { to: '/styleguide#book', numeral: 'I', label: 'The Book' },
  { to: '/styleguide#board', numeral: 'II', label: 'Board' },
  { to: '/styleguide#cast', numeral: 'III', label: 'Cast' },
  { to: '/styleguide#sort', numeral: 'IV', label: 'Sort' },
  { to: '/styleguide#timeline', numeral: 'V', label: 'Timeline' },
  { to: '/styleguide#theories', numeral: 'VI', label: 'Theories' },
]

function Section({
  id,
  title,
  children,
  note,
}: {
  id: string
  title: string
  children: ReactNode
  note?: string
}) {
  return (
    <section id={id} className={s.section} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className={s.sectionTitle}>
        {title}
      </h2>
      {note && <p className={s.note}>{note}</p>}
      {children}
    </section>
  )
}

export function StyleguidePage() {
  const [selected, setSelected] = useState(true)
  const [tone, setTone] = useState<'all' | 'fact' | 'testimony'>('all')
  const [checks, setChecks] = useState({ a: false, b: true })
  const [radio, setRadio] = useState<Certainty>('testimony')
  const [pop, setPop] = useState(false)
  const [modal, setModal] = useState(false)
  const [menuPick, setMenuPick] = useState('nothing yet')
  const [pattern, setPattern] = useState<PatternId>('plain')
  const popAnchor = useRef<HTMLButtonElement>(null)

  return (
    <Page>
      <header className={s.mast}>
        <Link to="/" className={`${s.back} tap-target`}>
          ← Return to the front page
        </Link>
        <h1 className={s.h1}>The Casebook</h1>
        <p className={s.sub}>
          Editorial system · type, paper, rules and the pieces of an investigation
        </p>
      </header>

      <Section
        id="type"
        title="Typefaces"
        note="Three typefaces in total (critique feedback), each at every weight the app uses."
      >
        <div className={s.faces}>
          {TYPEFACES.map((f) => (
            <div key={f.name} className={s.face}>
              <p className={s.faceName} style={{ fontFamily: f.family }}>
                {f.name}
              </p>
              <p className={s.note}>{f.role}</p>
              {f.styles.map((st) => (
                <p
                  key={st.label}
                  style={{
                    fontFamily: f.family,
                    fontWeight: st.weight,
                    fontStyle: st.italic ? 'italic' : 'normal',
                    fontSize: 18,
                  }}
                >
                  The nosy cook saw a car at 9:15 <span className={s.weight}>{st.label}</span>
                </p>
              ))}
            </div>
          ))}
        </div>
        <div className={s.textStyles}>
          {TEXT_STYLES.map((t) => (
            <div key={t.name} className={s.textStyle}>
              <span className={s.tokenName}>{t.name}</span>
              <span style={t.css as CSSProperties}>Victor Hale found dead in his study</span>
            </div>
          ))}
        </div>
        <DropCap className={s.dropDemo}>
          Drop caps open the lead paragraph on the front page and in the recap, set in Playfair
          Display Black and burgundy.
        </DropCap>
      </Section>

      <Section
        id="colour"
        title="Colour"
        note="Every colour token. Ink on paper; red and burgundy mark claims and hunches; forest marks the confirmed."
      >
        <div className={s.swatches}>
          {COLOURS.map(([name, v, hex]) => (
            <div key={name} className={s.swatch}>
              <span className={s.chip} style={{ background: `var(${v})` }} />
              <span className={s.tokenName}>{name}</span>
              <span className={s.hex}>{hex}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="icons" title="Icons" note="Lucide icons, 1.5px stroke. The frames use very few.">
        <div className={s.icons}>
          {Object.entries(ICONS).map(([name, Icon]) => (
            <span key={name} className={s.icon}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              <span className={s.tokenName}>{name}</span>
            </span>
          ))}
        </div>
      </Section>

      <Section id="texture" title="Paper and textures">
        <div className={s.textures}>
          <div
            className={s.texture}
            style={{ backgroundColor: 'var(--paper-ivory)', backgroundImage: 'var(--grain)' }}
          >
            Paper grain on ivory
          </div>
          <div
            className={s.texture}
            style={{ background: 'var(--paper-sheet)', boxShadow: 'var(--shadow-lift)' }}
          >
            Sheet · paper lift
          </div>
          <div
            className={s.texture}
            style={{ background: 'var(--paper-sheet)', boxShadow: 'var(--shadow-raised)' }}
          >
            Sheet · paper raised
          </div>
          <div
            className={s.texture}
            style={{
              backgroundColor: 'var(--paper-aged)',
              backgroundImage:
                'repeating-linear-gradient(135deg, rgba(117,101,79,0.18) 0 1px, transparent 1px 5px)',
            }}
          >
            Hatching (portraits)
          </div>
          <div
            className={s.texture}
            style={{
              backgroundColor: 'var(--paper-ivory)',
              backgroundImage:
                'repeating-linear-gradient(135deg, rgba(163,57,43,0.16) 0 1px, transparent 1px 7px)',
            }}
          >
            Overlap shading (timeline)
          </div>
        </div>
      </Section>

      <Section id="buttons" title="Buttons, stamps and portraits">
        <div className={s.row}>
          <Button>Resume</Button>
          <Button variant="outline">Resume</Button>
          <Button variant="link">Resume</Button>
          <Button disabled>Disabled</Button>
          <Button size="s" variant="outline">
            Small
          </Button>
        </div>
        <div className={s.row}>
          {STAMPS.map((t) => (
            <Stamp key={t} tone={t}>
              Unverified
            </Stamp>
          ))}
          <Stamp tone="red" tilt={3}>
            Suspect no. 1
          </Stamp>
          <Stamp tone="forest" tilt={0}>
            Witness
          </Stamp>
          <ChapterStamp chapter={10} />
        </div>
        <div className={s.row}>
          {PORTRAITS.map((t) => (
            <Portrait key={t} name="Victor Hale" tone={t} />
          ))}
          <Portrait name="Ellie Park" size="s" />
          <Portrait name="Daniel Macy" size="l" tone="burgundy" />
        </div>
      </Section>

      <Section
        id="clippings"
        title="Clippings"
        note="Fact, testimony, conjecture and unfiled, each default and selected. They differ by label and border style, not colour alone."
      >
        <Checkbox
          label="Show selected state"
          checked={selected}
          onChange={(e) => setSelected(e.target.checked)}
        />
        <div className={s.clips}>
          {CLIPPINGS.map((c) => (
            <div key={c.variant} className={s.clipPair}>
              <Clipping variant={c.variant} label={c.label} caption={c.caption}>
                {c.body}
              </Clipping>
              <Clipping variant={c.variant} label={c.label} caption={c.caption} selected={selected}>
                {c.body}
              </Clipping>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="threads"
        title="Connection styles"
        note="Each certainty has its own line style; thread colour is the reader's choice."
      >
        <div className={s.threads}>
          {CERTAINTIES.map((c) => (
            <div key={c.id} className={s.thread}>
              <ThreadLine certainty={c.id} width={90} />
              <span>{c.label}</span>
            </div>
          ))}
          <div className={s.thread}>
            <span className={s.threadLabel}>Owed money to</span>
            <span className={s.threadLabelSuspect}>Wrote?</span>
            <span className={s.note}>Thread labels: plain, and a suspected label</span>
          </div>
        </div>
        <div className={s.threads}>
          {THREADS.map((t) => (
            <div key={t.id} className={s.thread}>
              <ThreadLine certainty="confirmed" colour={t.colour} width={60} />
              <span>{t.name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="head" title="Running head">
        <div className={s.headDemo}>
          <RunningHead
            title="The Mysterious Affair at Styles"
            activeIndex={1}
            tabs={DEMO_TABS}
            right={
              <>
                <span className={s.note}>
                  Read to <strong>CHAPTER VI</strong> of XIII
                </span>
                <Button variant="link">Recap</Button>
                <Button>+ Capture</Button>
              </>
            }
          />
        </div>
      </Section>

      <Section id="controls" title="Controls and pop-ups">
        <div className={s.controls}>
          <TextField label="Title" placeholder="The Lantern Room" />
          <TextField label="Title, large" big defaultValue="Hollow Creek" />
          <SelectField label="Said by" defaultValue="dorcas">
            <option value="dorcas">Dorcas, the devoted parlourmaid</option>
            <option value="mary">Mary Cavendish, John&apos;s guarded wife</option>
          </SelectField>
          <TextField label="With an error" defaultValue="" error="Give the case a title." />
          <TextArea label="What the story actually says" placeholder="Add what the book says…" />
          <div className={s.stack}>
            <Checkbox
              label="Fact"
              checked={checks.a}
              onChange={(e) => setChecks({ ...checks, a: e.target.checked })}
            />
            <Checkbox
              label="Testimony"
              checked={checks.b}
              onChange={(e) => setChecks({ ...checks, b: e.target.checked })}
            />
            <Checkbox label="Disabled" disabled checked={false} onChange={() => undefined} />
          </div>
          <div className={s.stack}>
            {CERTAINTIES.map((c) => (
              <Checkbox
                key={c.id}
                type="radio"
                name="sg-certainty"
                label={c.id}
                checked={radio === c.id}
                onChange={() => setRadio(c.id)}
              />
            ))}
          </div>
          <Choice
            label="Filter"
            dots
            value={tone}
            onChange={setTone}
            options={[
              { value: 'all', label: 'All' },
              { value: 'fact', label: 'Facts', count: 3 },
              { value: 'testimony', label: 'Testimony', count: 2 },
            ]}
          />
        </div>
        <div className={s.row}>
          <span className={s.popWrap}>
            <Button
              ref={popAnchor}
              variant="outline"
              onClick={() => setPop((p) => !p)}
              aria-expanded={pop}
            >
              Open a pop-up
            </Button>
            <Popover
              open={pop}
              onClose={() => setPop(false)}
              label="Sample pop-up"
              heading="The thread"
              anchorRef={popAnchor}
              style={{ top: 48, left: 0 }}
            >
              <p>Pop-ups sit next to what they edit. Escape or a tap outside closes them.</p>
              <div className={s.row}>
                <Button size="s" onClick={() => setPop(false)}>
                  Done
                </Button>
              </div>
            </Popover>
          </span>
          <Button variant="outline" onClick={() => setModal(true)}>
            Open a modal
          </Button>
          <Menu
            label={<span className={s.menuLabel}>File as… ▾</span>}
            items={[
              { label: 'Fact', onSelect: () => setMenuPick('Fact') },
              { label: 'Testimony', onSelect: () => setMenuPick('Testimony') },
              { label: 'Conjecture', onSelect: () => setMenuPick('Conjecture') },
              { label: 'Delete', danger: true, onSelect: () => setMenuPick('Delete') },
            ]}
          />
          <span className={s.note}>Menu picked: {menuPick}</span>
        </div>
        <Modal
          open={modal}
          onClose={() => setModal(false)}
          title="A modal"
          footer={<Button onClick={() => setModal(false)}>Done</Button>}
        >
          <p>
            Modals trap focus, close on Escape, and hand focus back to the button that opened them.
          </p>
        </Modal>
        <EmptyState
          title="Nothing in the in-tray"
          action={<Button variant="link">Write a new clipping</Button>}
        >
          Every list has a designed empty state, because a new case starts with nothing.
        </EmptyState>
      </Section>

      <Section
        id="papers"
        title="Board papers"
        note="Each paper keeps card text and on-board text at 4.5:1 or better. Cards are always sheet paper."
      >
        <Choice
          label="Pattern"
          value={pattern}
          onChange={setPattern}
          options={PATTERNS.map((p) => ({ value: p.id, label: p.name }))}
        />
        <div className={s.papers}>
          {PAPERS.map((p) => (
            <figure key={p.id} className={s.paper} style={boardBackground(p.id, pattern)}>
              <Clipping variant="fact" label="Fact · Ch. II" compact>
                Card on {p.name}
              </Clipping>
              <figcaption style={{ color: p.text }} className={s.paperCaption}>
                {p.name} · board text {contrastRatio(p.text, p.colour).toFixed(1)}:1 · card text{' '}
                {contrastRatio('#1c1a17', '#faf6ec').toFixed(1)}:1
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </Page>
  )
}
