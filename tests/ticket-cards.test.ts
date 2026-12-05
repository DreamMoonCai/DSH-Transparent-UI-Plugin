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
