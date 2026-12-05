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

describe('the composer slab in a narrow window', () => {
  it('lets the slab shrink instead of holding a pinned width', () => {
    // `--dsh-chat-content-width` is `clamp(680px, <viewport> * .64, 880px)`. Its
    // floor is a FIXED 680px, so a narrow window cannot shrink the token. A pinned
    // `width` plus `max-width: none` therefore held the slab at 712px however small
    // the window got, and the overflow was clipped by the frame.
    const rule = matching('[data-dsh-inputbar]:has([data-dsh-stats])')
      .find((entry) => entry.body.includes('max-width'))
    expect(rule).toBeDefined()
    expect(rule!.body).toMatch(/width:\s*100%/)
    expect(rule!.body).not.toMatch(/width:\s*calc\(var\(--dsh-chat-content-width\)/)
  })

  it('caps itself at the content width, and at the window minus a margin', () => {
    // `min()` of the two: on a wide window the cap is the host's own content
    // width plus the slab's gutters; on a narrow one it is the window, with the
    // 12px a side the other panes use. The slab carries `padding: 0` — the glass
    // is its own box — so the host's 16px side clearance is gone and something has
    // to take its place.
    const rule = matching('[data-dsh-inputbar]:has([data-dsh-stats])')
      .find((entry) => entry.body.includes('max-width'))
    expect(rule!.body).toContain(
      'max-width: min(calc(var(--dsh-chat-content-width) + 32px), calc(100% - 24px))',
    )
  })

  it('counts its own border in the box, since the width is now 100%', () => {
    // With a pinned width the border was already inside the number and
    // `border-box` did not matter. `width: 100%` plus a 1px border would overflow
    // its parent by 2px without it.
    const rule = matching('[data-dsh-inputbar]:has([data-dsh-stats])')
      .find((entry) => entry.body.includes('max-width'))
    expect(rule!.body).toContain('box-sizing: border-box')
  })

  it('keeps the docked stats band pinned to the slab', () => {
    // The band is a child of the slab, so it only has to match it; `100%` follows
    // whatever the slab resolved to.
    const band = matching('[data-dsh-stats]')
      .find((entry) => entry.body.includes('max-width: none'))
    expect(band).toBeDefined()
    expect(band!.body).toMatch(/width:\s*100%/)
  })
})
