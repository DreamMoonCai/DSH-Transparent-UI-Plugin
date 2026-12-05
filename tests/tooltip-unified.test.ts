// @vitest-environment jsdom
/**
 * One tooltip language: the platform `title` is taken over and drawn as the
 * host's own chip.
 *
 * The app draws hover tips two ways and they look nothing alike:
 *
 *  - `Tooltip`, the host primitive. A portal bubble on `--dsw-alias-tooltip-bg`
 *    (bluish-850 = `#2c2c2e`), white text, 13px/20px, `3px 7px` padding. The stop
 *    button uses it, and it carries the `Esc Esc` hint the button has no room for.
 *  - the platform `title` attribute. A white rounded rectangle in the system
 *    font, drawn by the OS OUTSIDE the page's paint, so no selector reaches it.
 *
 * Deleting the second one left tips missing, so the module takes the string off
 * the attribute and draws it with the primitive's own tokens. Both chip colours
 * are read from the same variables, which is the whole point: matching values is
 * what makes the two read as one control language.
 *
 * The first attempt at this was reverted because the chip raced the platform —
 * the attribute was still on the element for a frame, so the OS drew its
 * rectangle too, and a tip that flickers reads as a glitch. The tests below pin
 * the two things that remove the race.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const tips = readFileSync(resolve(process.cwd(), 'src/client/title-tips.ts'), 'utf8')
const css = readFileSync(resolve(process.cwd(), 'src/client/aqua.module.css'), 'utf8')
const layer = readFileSync(resolve(process.cwd(), 'src/client/theme-layer.ts'), 'utf8')

/** Strip comments: they quote selectors and shapes and trip naive scans. */
const code = tips.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
const sheet = css.replace(/\/\*[\s\S]*?\*\//g, '')

describe('the chip is the host primitive, value for value', () => {
  function chipBody(): string {
    const at = sheet.indexOf('[data-dsh-tip] {')
    expect(at).toBeGreaterThan(-1)
    return sheet.slice(sheet.indexOf('{', at) + 1, sheet.indexOf('}', at))
  }

  it('reads both colours from the same variables as the host', () => {
    // Not "a dark grey that looks close": the variables themselves, so a theme
    // switch moves the plugin chip and the shell chip together.
    const body = chipBody()
    expect(body).toContain('--dsw-alias-tooltip-bg')
    expect(body).toContain('--dsw-alias-tooltip-label')
  })

  it('copies the primitive geometry', () => {
    // `.hxWHXa_bubble`: 13px/20px, padding 3px 7px, --dsw-radius-sm, 50vw cap.
    const body = chipBody()
    expect(body).toMatch(/font-size:\s*13px/)
    expect(body).toMatch(/line-height:\s*20px/)
    expect(body).toMatch(/padding:\s*3px 7px/)
    expect(body).toContain('--dsw-radius-sm')
    expect(body).toContain('50vw')
  })

  it('never steals the pointer that holds it open', () => {
    expect(chipBody()).toContain('pointer-events: none')
  })

  it('keeps a multi-line label readable', () => {
    // The primitive uses `pre-line`; a label written with a newline must not
    // collapse into one run-on line.
    expect(chipBody()).toContain('white-space: pre-line')
  })
})

describe('the takeover does not race the platform', () => {
  it('removes the attribute in the same pass that reads it', () => {
    // The revert cause: the attribute stayed for a frame and the OS drew its own
    // rectangle alongside the chip.
    expect(code).toMatch(/setAttribute\(TIP_LABEL_ATTR, text\)[\s\S]{0,120}removeAttribute\('title'\)/)
  })

  it('watches `title` as an attribute, not just new nodes', () => {
    // React rewrites `title` on every render of the owning component; a
    // childList-only watch would let the platform rectangle return.
    expect(code).toContain('attributeFilter')
    expect(code).toContain("'title'")
  })

  it('shows the chip only from a real hover or focus', () => {
    // No speculative show: there is no window in which both are visible.
    expect(code).toContain("addEventListener('pointerover', onEnter, true)")
    expect(code).toContain("addEventListener('focusin', onEnter, true)")
  })

  it('puts the text back when the theme turns off', () => {
    // "Off" has to mean the stock browser tip again, not no tip.
    expect(code).toContain("setAttribute('title', text)")
    expect(code).toContain('moved.clear()')
  })
})

describe('a tip that is a content fallback stays with the platform', () => {
  it('skips links, images and media', () => {
    // A `title` on an `<a>` or an `<img>` is a fallback for something the author
    // could not render; a chip there would lose information.
    expect(code).toContain("new Set(['A', 'IMG', 'SVG'")
  })

  it('skips long text and prose containers', () => {
    expect(code).toContain('MAX_TIP_LENGTH')
    expect(code).toContain('CONTENT_TAGS')
  })

  it('skips its own chip', () => {
    // The chip carries `role='tooltip'` and lives on `<body>`; without this the
    // observer would keep re-reading it.
    expect(code).toContain('TIP_HOST_ATTR')
    expect(code).toMatch(/hasAttribute\(TIP_HOST_ATTR\)\) continue/)
  })
})

describe('it is part of the theme lifecycle', () => {
  it('mounts and disposes with the layer', () => {
    expect(layer).toContain('startTitleTips')
    expect(layer).toMatch(/this\.titleTipDisposer\?\.\(\)/)
  })
})
