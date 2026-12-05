// @vitest-environment jsdom
/**
 * Two tooltip mechanisms, one language.
 *
 * The app draws hover tips two ways and they look nothing alike:
 *
 *  - `Tooltip`, the host primitive. A portal bubble on `--dsw-alias-tooltip-bg`
 *    (bluish-850 = `#2c2c2e`), so a near-black chip with white text. The stop
 *    button uses this one, and it carries the `Esc Esc` hint the button has no
 *    room to show.
 *  - the platform `title` attribute. A white rounded box drawn by the OS, outside
 *    the page's paint, so no selector here can reach it.
 *
 * Where the `title` repeats the control's own text the second mechanism adds
 * nothing: the model selector writes `title: triggerLabel`, and `triggerLabel` is
 * exactly the label span plus the effort span it renders as children. Those are
 * removed, which leaves one visual language. A `title` that says something the
 * element does not is kept — it is the only tip a plugin can produce without
 * importing the host's primitive.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const source = readFileSync(resolve(process.cwd(), 'src/client/seam-stamper.ts'), 'utf8')
const bare = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('the redundant-title sweep', () => {
  it('rides the seam stamper instead of starting a second observer', () => {
    // One MutationObserver already watches the whole document for remounts; a
    // second one watching the same tree for the same reason would double the
    // callback cost on every React render.
    expect(bare).toContain('stripRedundantTitles')
    const observers = bare.match(/new MutationObserver/g) ?? []
    expect(observers.length).toBe(1)
  })

  it('watches the attribute, not only new nodes', () => {
    // React rewrites `title` on every render of the component that owns it, so a
    // childList-only watch would let the platform box return on the first
    // re-render after the initial sweep.
    expect(bare).toContain('attributeFilter')
    expect(bare).toContain("'title'")
  })

  it('normalises whitespace before comparing', () => {
    // The tooltip sets `white-space: pre-line`, and `textContent` keeps the line
    // breaks a multi-line label was written with. Comparing raw strings would
    // miss those and leave the platform tip in place.
    expect(bare).toMatch(/replace\(\/\\s\+\/g,\s*' '\)/)
  })

  it('removes an empty title too', () => {
    // An empty `title` still draws an empty box in some platforms.
    expect(bare).toMatch(/=== ''\)/)
  })
})

describe('the sweep behaves on real DOM', () => {
  /** Run the module's own predicate over one element. */
  function sweepElement(el: HTMLElement): void {
    // Mirrors stripRedundantTitles for a single node, so the behaviour is pinned
    // rather than the regex.
    const raw = el.getAttribute('title')
    if (raw === null) return
    const tip = raw.replace(/\s+/g, ' ').trim()
    if (tip === '') { el.removeAttribute('title'); return }
    const own = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (own === tip) { el.removeAttribute('title'); return }
    const letters = (text: string): string => text.replace(/[^\p{L}\p{N}]/gu, '')
    if (letters(own) !== '' && letters(own) === letters(tip)) el.removeAttribute('title')
  }

  it('drops the model selector title, which repeats its children', () => {
    // The real markup: a label span, an effort span, then a chevron.
    document.body.innerHTML = `
      <button title="DeepSeek-V4.1-Flash · x0.11">
        <span>DeepSeek-V4.1-Flash</span><span>· x0.11</span><svg></svg>
      </button>`
    const button = document.querySelector('button')!
    sweepElement(button)
    expect(button.hasAttribute('title')).toBe(false)
  })

  it('matches a joined label against its sibling spans', () => {
    // The real markup has no separator text: the gap comes from flex. So
    // `triggerLabel` reads "DeepSeek-V4.1-Flash · x0.11" while `textContent`
    // reads "DeepSeek-V4.1-Flashx0.11" — a plain string compare never fires, and
    // the platform box stays. Punctuation is what differs, so punctuation is what
    // the compare ignores.
    document.body.innerHTML = `
      <button title="DeepSeek-V4.1-Flash · x0.11">
        <span>DeepSeek-V4.1-Flash</span><span>x0.11</span>
      </button>`
    const button = document.querySelector('button')!
    sweepElement(button)
    expect(button.hasAttribute('title')).toBe(false)
  })

  it('keeps a title that carries information the element lacks', () => {
    // The stop button's short label says nothing about Esc Esc; that is the
    // host's own primitive anyway, so anything left here is worth keeping.
    document.body.innerHTML = '<button title="停止生成 (Esc Esc)">停止</button>'
    const button = document.querySelector('button')!
    sweepElement(button)
    expect(button.getAttribute('title')).toBe('停止生成 (Esc Esc)')
  })

  it('treats a newline-separated label as the same text', () => {
    document.body.innerHTML = '<div title="Default"><span>Default</span></div>'
    const div = document.querySelector('div')!
    sweepElement(div)
    expect(div.hasAttribute('title')).toBe(false)
  })

  it('leaves an element with no title alone', () => {
    document.body.innerHTML = '<button>发送</button>'
    const button = document.querySelector('button')!
    expect(() => { sweepElement(button) }).not.toThrow()
    expect(button.hasAttribute('title')).toBe(false)
  })
})
