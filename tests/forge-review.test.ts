import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, '../src/client/aqua.module.css'), 'utf8')

/** Strip comments so quoted selectors inside prose never reach an assertion. */
const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')

interface Rule {
  selector: string
  body: string
}

function rules(): Rule[] {
  const found: Rule[] = []
  let depth = 0
  let start = -1
  for (let index = 0; index < flat.length; index += 1) {
    const char = flat[index]
    if (char === '{') {
      if (depth === 0) start = index
      depth += 1
    } else if (char === '}') {
      depth -= 1
      if (depth === 0 && start >= 0) {
        const head = flat.slice(0, start)
        const open = head.lastIndexOf('}')
        found.push({
          selector: head.slice(open + 1).trim(),
          body: flat.slice(start + 1, index).trim(),
        })
        start = -1
      }
    }
  }
  return found
}

const all = rules()

/** Every rule whose selector list contains a given fragment. */
function matching(fragment: string): Rule[] {
  return all.filter((rule) => rule.selector.includes(fragment))
}

describe('the forge review panel', () => {
  it('takes over the bare checkbox its file cards carry', () => {
    // The forge drops an `<input type="checkbox">` with NO class into a
    // `<label>`. The shared rules key off the string `checkbox` in a class name,
    // which the host primitive carries and this one does not, so the box stayed
    // a native Windows square. `[data-forge-diff-file]` is the section's own
    // attribute, so it reaches every review box and nothing outside the panel.
    const rule = matching("[data-forge-diff-file] input[type='checkbox']")
      .find((entry) => !entry.selector.includes(':'))
    expect(rule).toBeDefined()
    expect(rule!.body).toContain('appearance: none')
    expect(rule!.body).toContain('border-radius: 5px')
  })

  it('draws its own tick, since accent-color is gone', () => {
    // A native control with `accent-color` is a system-drawn square; taking the
    // appearance away leaves nothing to render the check mark, so the tick has to
    // arrive as a mask-shaped background.
    const checked = matching("[data-forge-diff-file] input[type='checkbox']:checked")
      .find((entry) => !entry.selector.includes('data-ds-dark-theme'))
    expect(checked).toBeDefined()
    expect(checked!.body).toContain('url("data:image/svg+xml')
    expect(checked!.body).toContain('var(--dsw-alias-brand-primary)')
  })

  it('keeps a dark variant of every state', () => {
    const dark = matching('[data-forge-diff-file] input')
      .filter((entry) => entry.selector.includes('data-ds-dark-theme'))
    const states = dark.map((entry) => entry.selector)
    expect(states.some((s) => s.endsWith(":checked"))).toBe(true)
    expect(states.some((s) => s.includes(':hover'))).toBe(true)
  })

  it('puts the file card on the secondary glass', () => {
    // `.file` paints `var(--forge-changes-bg)` = `--dsw-alias-bg-base`, an opaque
    // #FFFFFF in float mode, so each changed file was a white plate on the card.
    const rule = matching('[data-forge-diff-file]')
      .find((entry) => entry.body.includes('--forge-changes-bg'))
    expect(rule).toBeDefined()
    expect(rule!.body).toContain('--forge-changes-bg: transparent')
    expect(rule!.body).toMatch(/--forge-fill: color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(rule!.body).toContain('inset 0 1px 0 rgba(255, 255, 255, 0.44)')
  })

  it('re-points the diff tints so a row is not a strip of paint', () => {
    // The added/deleted tokens are pastel solids (#e6f4e7 / #fce6e2). On a glass
    // card they read as opaque bands; at a quarter density they still tell the
    // two sides apart.
    const rule = matching('[data-forge-diff-file]')
      .find((entry) => entry.body.includes('--dsw-alias-file-diff-added-bg'))
    expect(rule).toBeDefined()
    expect(rule!.body).toMatch(/--dsw-alias-file-diff-added-bg: color-mix\(in srgb, rgb\(1, 162, 65\)/)
    expect(rule!.body).toMatch(/--dsw-alias-file-diff-deleted-bg: color-mix\(in srgb, rgb\(186, 39, 35\)/)
  })
})
