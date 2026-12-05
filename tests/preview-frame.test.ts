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

function matching(fragment: string): Rule[] {
  return all.filter((rule) => rule.selector.includes(fragment))
}

const FRAME = ":has([data-changes-hover-preview])"

describe('the hover card that frames a diff preview', () => {
  it('draws no plate of its own', () => {
    // The host nests two surfaces: `div.VPSRGW_card.VPSRGW_preview` (the hover
    // primitive) wraps `div.HOHHba_preview[data-changes-hover-preview]` (the diff
    // plate). The compact hover card is dense on purpose — it is a card in its own
    // right — but the preview variant is a positioned frame, and painting it laid
    // an opaque plate over the glass the inner element already wore.
    const rule = matching(FRAME).find((entry) => !entry.selector.includes('data-ds-dark-theme'))
    expect(rule).toBeDefined()
    expect(rule!.body).toContain('background: transparent')
    expect(rule!.body).toContain('box-shadow: none')
    expect(rule!.body).toContain('backdrop-filter: none')
  })

  it('identifies the frame by what it contains, not by a hashed class', () => {
    // `VPSRGW_preview` is a build hash; `:has()` survives every rename.
    expect(flat).toContain("[style*='--dsh-hover-preview-fade']:has([data-changes-hover-preview])")
    expect(flat).not.toContain('VPSRGW_preview {')
  })

  it('keeps a dark counterpart, since the dark card rule outweighs the frame', () => {
    // `[data-dsh-float] body[data-ds-dark-theme] [style*=...]` measures (0,3,1)
    // and a frame rule without the `body[...]` compound measures (0,3,0), so the
    // plate came back on a dark theme until this rule existed.
    const dark = matching(FRAME).find((entry) => entry.selector.includes('data-ds-dark-theme'))
    expect(dark).toBeDefined()
    expect(dark!.body).toContain('background: transparent')
  })

  it('leaves the compact variant alone', () => {
    // The plain rule keeps its dense fill: a session or timestamp tooltip is its
    // own surface and must stay opaque enough to hide what is behind it.
    const plain = matching("[style*='--dsh-hover-preview-fade']")
      .find((entry) => !entry.selector.includes(FRAME) && !entry.selector.includes('data-ds-dark-theme'))
    expect(plain).toBeDefined()
    expect(plain!.body).toMatch(/background: color-mix\(in srgb, rgb\(248 251 255\)/)
  })
})
