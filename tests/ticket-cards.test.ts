import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, '../src/client/aqua.module.css'), 'utf8')

/** Strip comments so quoted selectors inside prose never reach an assertion. */
const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')

/** Every selector list in the sheet, as written. */
const selectors = [...flat.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim())

describe("the ticket assistant's session cards", () => {
  it('addresses the plugin classes through :global()', () => {
    // `tk-*` is not hashed — it is a literal string in the plugin's source — but it
    // is also not OURS. lightningcss rewrites every bare class selector in this
    // file to `.<hash>_<name>`, and a rewritten `.tk-change` matches nothing at
    // all. This is the trap that already cost a round with `.xterm` and
    // `.cm-stat`.
    const tk = selectors.filter((s) => /\btk-[a-z]/.test(s) && !s.includes(':global('))
    expect(tk).toEqual([])
  })

  it('puts the card on the secondary glass', () => {
    const rule = flat.slice(flat.indexOf(':global(.tk-change) {'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toMatch(/background: color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toContain('border-radius: 14px')
    expect(body).toMatch(/inset 0 1px 0 rgba\(255, 255, 255, 0\.44\)/)
    // A `border` would eat into the 36px header row the host sized for content.
    expect(body).not.toMatch(/(^|[\s;])border\s*:/)
  })

  it('rounds the head row to the card, and rules a line under it', () => {
    const head = flat.slice(flat.indexOf(':global(.tk-change) > :global(.tk-head) {'))
    expect(head.slice(head.indexOf('{') + 1, head.indexOf('}'))).toContain('border-radius: 14px 14px 0 0')
    const ruled = flat.slice(flat.indexOf(':global(.tk-change:has(> .tk-rows)) > :global(.tk-head) {'))
    expect(ruled.slice(ruled.indexOf('{') + 1, ruled.indexOf('}'))).toContain('inset 0 -1px 0')
  })

  it('keeps the diff inks the rest of the sheet uses', () => {
    // A count should read the same here as it does in the forge panel.
    expect(flat).toContain('color: var(--dsw-alias-state-success-primary)')
    expect(flat).toContain('color: var(--dsw-alias-state-error-primary)')
  })

  it('has a dark variant', () => {
    expect(flat).toContain(
      '[data-dsh-float] body[data-ds-dark-theme] :global(.tk-change) {',
    )
  })
})


describe('the row and head hover on those cards', () => {
  it('washes with ink, not with white', () => {
    // A white wash on a card that is already white glass is a no-op: 26% white
    // over the fill changed nothing the eye could see. The host's own hover is an
    // INK wash — `--dsw-alias-interactive-bg-hover` is rgba(63,118,216,.08) — and
    // that is what every other row in that panel uses.
    const rule = flat.slice(flat.indexOf('button:global(.tk-row):hover'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toContain('rgb(63 118 216)')
    expect(body).not.toContain('rgb(255 255 255)')
  })

  it('raises the density above the host 8% ink, which read as nothing here', () => {
    const rule = flat.slice(flat.indexOf('button:global(.tk-row):hover'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toContain('calc(14% * var(--dsh-aqua-frost, 1))')
  })

  it('reacts only on the rows that DO something', () => {
    // `CardRow` renders a `div.tk-row` when it has no `onOpen` and a
    // `button.tk-row` when it has one — the branch and component rows are plain
    // facts. A wash there promises an interaction that is not there, and it
    // disagreed with the host's own change-request card, whose status lines do not
    // react while its `+N -M` row does.
    expect(flat).toContain('button:global(.tk-row):hover')
    expect(flat).not.toMatch(/:global\(\.tk-rows\) > :global\(\.tk-row\):hover/)
  })

  it('keeps the head row round on both ends while it is hovered', () => {
    // The head is the card's top band: rounded at the top always, and at the
    // bottom only when no rows are expanded under it. Both rules are gated on the
    // head actually carrying an enabled body button, which is what makes it
    // clickable in the first place.
    const outer = flat.slice(flat.indexOf(':global(.tk-change) > :global(.tk-head):has(> button:not(:disabled)):hover'))
    expect(outer.slice(outer.indexOf('{') + 1, outer.indexOf('}'))).toContain('border-radius: 14px 14px 0 0')
    const solo = flat.slice(
      flat.indexOf(':global(.tk-change:not(:has(> .tk-rows))) > :global(.tk-head):has(> button:not(:disabled)):hover'),
    )
    expect(solo.slice(solo.indexOf('{') + 1, solo.indexOf('}'))).toContain('border-radius: 14px')
  })

  it('keeps a dark hover, in the dark ink', () => {
    // The dark counterpart is gated on the button too, so the two schemes stay in
    // step: a row that does not react in light mode must not react in dark either.
    const rule = flat.slice(flat.indexOf('body[data-ds-dark-theme] button:global(.tk-row):hover'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toContain('rgb(126 164 223)')
  })
})

describe("the ticket assistant's diff viewer", () => {
  it('addresses its classes through :global() too', () => {
    // Same trap as the cards: `tk-dv-*` is the plugin's literal class string, so a
    // bare selector would be rewritten to `.<hash>_tk-dv` and match nothing.
    const dv = selectors.filter((s) => /\btk-dv\b|\bdv-/.test(s) && !s.includes(':global('))
    expect(dv).toEqual([])
  })

  it('takes the page fill off, so the card behind it shows', () => {
    // `.tk-dv { background: var(--dsw-alias-bg-base) }` is an opaque #FFFFFF in
    // float mode: the viewer was a white page holding white file cards.
    const rule = flat.slice(flat.indexOf(':global(.tk-dv) {'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toContain('background: transparent')
  })

  it('puts each file card on the same glass as the forge panel next door', () => {
    const rule = flat.slice(flat.indexOf(':global(.tk-dv-file) {'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toMatch(/background: color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toMatch(/inset 0 1px 0 rgba\(255, 255, 255, 0\.44\)/)
  })

  it('drops the diff tints to the quarter density the forge cards use', () => {
    const rule = flat.slice(flat.indexOf(':global(.tk-dv) {'))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toContain('--dsw-alias-file-diff-added-bg')
    expect(body).toContain('calc(13% * var(--dsh-aqua-frost, 1))')
    expect(body).toContain('calc(12% * var(--dsh-aqua-frost, 1))')
  })

  it('has a dark variant for the page and for the cards', () => {
    expect(flat).toContain('[data-dsh-float] body[data-ds-dark-theme] :global(.tk-dv) {')
    expect(flat).toContain('[data-dsh-float] body[data-ds-dark-theme] :global(.tk-dv-file) {')
  })
})

describe('the filter field in both file trees', () => {
  it('reaches the wrap the Input primitive paints', () => {
    // Both callers hand a class to the host's `Input`, and that class lands on the
    // WRAP — `span.Vy5Lya_wrap` — which is the element carrying
    // `background: var(--dsw-alias-bg-layer-1)`, an opaque #FFFFFF. Addressing the
    // inner `input` would have done nothing: it is already `background: 0 0`.
    expect(flat).toContain("[data-forge-file-tree] [class*='searchInput']")
    expect(flat).toContain(':global(.tk-dv-tree-input)')
  })

  it('turns the opaque fill into a well of the glass', () => {
    const rule = flat.slice(flat.indexOf("[data-forge-file-tree] [class*='searchInput'],"))
    const body = rule.slice(rule.indexOf('{') + 1, rule.indexOf('}'))
    expect(body).toMatch(/background: color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toMatch(/inset 0 1px 0 rgba\(255, 255, 255, 0\.48\)/)
  })

  it('answers focus with the brand ring, and hover with a firmer edge', () => {
    expect(flat).toContain("[data-forge-file-tree] [class*='searchInput']:focus-within")
    expect(flat).toContain(':global(.tk-dv-tree-input):focus-within')
    expect(flat).toContain("[data-forge-file-tree] [class*='searchInput']:hover")
  })

  it('has a dark variant for both', () => {
    expect(flat).toContain(
      "[data-dsh-float] body[data-ds-dark-theme] [data-forge-file-tree] [class*='searchInput'],",
    )
    expect(flat).toContain(
      '[data-dsh-float] body[data-ds-dark-theme] :global(.tk-dv-tree-input) {',
    )
  })
})
