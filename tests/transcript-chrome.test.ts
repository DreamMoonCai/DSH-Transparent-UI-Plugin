// @vitest-environment jsdom
/**
 * Three surfaces the transcript draws directly on the page.
 *
 * None of them sits inside a card, so nothing above it supplied the material, and
 * each one painted a host token straight onto the glass:
 *
 *   the details card a tool result expands into   `--dsw-alias-markdown-code-block`
 *   the load-earlier pill                          the host's bare `button` reset
 *   the attachment tiles on a user message         `--dsw-specific-input-major`
 *
 * All three tokens resolve opaque (bluish-50 / bluish-00), which is why the
 * screenshot that raised this showed a white `调用结果 / 等待结果` plate, a grey
 * floating capsule above the transcript, and white file tiles.
 *
 * What is pinned here is the SEAM, because that is what decides whether the rule
 * keeps matching: the details card is reached through the tool row's
 * `detailsBodyWrap` (its own class stem `_root` is shared with a 24px bash line),
 * the pill through the `data-chat-history` wrapper (the button itself carries no
 * class), and the tiles through `data-message-attachments`.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const aquaCss = readFileSync(resolve(process.cwd(), 'src/client/aqua.module.css'), 'utf8')
const flat = aquaCss.replace(/\s+/g, ' ')
/** Comments quote the old selectors, so every scan starts from the bare rules. */
const code = aquaCss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')

function blockOf(needle: string): string {
  const at = code.indexOf(needle)
  if (at < 0) throw new Error(`missing rule: ${needle}`)
  const open = code.indexOf('{', at)
  const close = code.indexOf('}', open)
  return code.slice(open + 1, close)
}

afterEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  for (const attribute of ['data-dsh-aqua', 'data-dsh-float']) {
    document.documentElement.removeAttribute(attribute)
  }
})

describe('a tool result card takes the glass', () => {
  it('scopes through the row wrapper, not the shared `_root` stem', () => {
    // `_root` is shared: `cr4P6W_root` is a 24px line of bash text, so a bare
    // `[class*='_root']` rule would draw a box around a sentence.
    expect(code).toContain("[data-dsh-float] [data-tool] [class*='detailsBodyWrap'] [class*='_root']")
    expect(code).not.toMatch(/\[data-dsh-float\] \[data-tool\] \[class\$='_root'\]/)
  })

  it('clears the token that fills it', () => {
    const body = blockOf("[data-dsh-float] [data-tool] [class*='detailsBodyWrap'] [class*='_root'] {")
    expect(body).toContain('--dsw-alias-markdown-code-block: transparent')
  })

  it('gives it the frost, the highline and the blur', () => {
    const body = blockOf("[data-dsh-float] [data-tool] [class*='detailsBodyWrap'] [class*='_root'] {")
    expect(body).toMatch(/color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toContain('inset 0 1px 0')
    expect(body).toContain('backdrop-filter')
  })

  it('has a dark counterpart', () => {
    const body = blockOf(
      "[data-dsh-float] body[data-ds-dark-theme] [data-tool] [class*='detailsBodyWrap'] [class*='_root'] {"
    )
    expect(body).toContain('rgb(226 236 250)')
  })
})

describe('the load-earlier pill takes the glass', () => {
  it('keys off the state wrapper, since the button has no class', () => {
    // `data-chat-history` is set on the wrapper with the load state as its value.
    expect(code).toContain('[data-dsh-float] [data-chat-history] > button')
  })

  it('paints it rather than leaving the host reset', () => {
    const body = blockOf('[data-dsh-float] [data-chat-history] > button {')
    expect(body).toMatch(/color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toContain('backdrop-filter')
  })

  it('leaves the disabled opacity to the host', () => {
    // The host dims it with `opacity: .6` over the same fill; a second dimmed
    // fill would say "not now" twice and read muddy on the glass.
    expect(code).not.toContain('[data-dsh-float] [data-chat-history] > button:disabled')
  })

  it('keeps the hover readable on both schemes', () => {
    expect(code).toContain('[data-dsh-float] [data-chat-history] > button:not(:disabled):hover')
    expect(code).toContain(
      '[data-dsh-float] body[data-ds-dark-theme] [data-chat-history] > button:not(:disabled):hover'
    )
  })
})

describe('the attachment tiles take the glass', () => {
  it('scopes to the attachment row', () => {
    // `fileCard` is a bare stem; the row attribute is what says "this is an
    // upload", so the rule cannot reach a same-named card elsewhere.
    expect(code).toContain("[data-dsh-float] [data-message-attachments] [class*='fileCard']")
    expect(code).not.toMatch(/\[data-dsh-float\] \[class\*='fileCard'\]/)
  })

  it('replaces the opaque input token', () => {
    const body = blockOf("[data-dsh-float] [data-message-attachments] [class*='fileCard'] {")
    expect(body).toMatch(/color-mix\(in srgb, rgb\(255 255 255\)/)
    expect(body).toContain('backdrop-filter')
  })

  it('leaves the tile geometry to the host', () => {
    // 240px wide, 64px min-height, a grid of icon and two text lines: reshaping
    // it would be a layout change wearing a material change's clothes.
    const body = blockOf("[data-dsh-float] [data-message-attachments] [class*='fileCard'] {")
    expect(body).not.toMatch(/(^|[\s;])width\s*:/)
    expect(body).not.toMatch(/(^|[\s;])padding\s*:/)
    expect(body).not.toMatch(/(^|[\s;])border-radius\s*:/)
  })
})

describe('the surfaces leave the stock reset alone where they should', () => {
  it('does not paint every bare button in the app', () => {
    // Three bodies, one wrapper each. A global `[data-dsh-float] button` rule
    // would restyle the titlebar chrome and every icon control with it.
    expect(code).not.toMatch(/\[data-dsh-float\] button \{/)
    expect(flat).not.toMatch(/\[data-dsh-float\] button\s*\{/)
  })
})

describe('a deliverable file card takes the glass', () => {
  it('keys off the host marker, not the hashed class', () => {
    // `K5rwea_file` is build-hashed; `data-presented-file` is on the same div
    // and is the host's own contract with its storefront.
    expect(code).toContain('[data-dsh-float] [data-presented-file] {')
  })

  it('re-points both deliverable tokens', () => {
    // The card reads `--deliverable-fill` / `-hover`, which the host aliases to
    // `--dsw-alias-card-fill` (neutral-50) — opaque, so re-pointing the alias in
    // scope is not enough.
    const body = blockOf('[data-dsh-float] [data-presented-file] {')
    expect(body).toMatch(/--deliverable-fill:/)
    expect(body).toMatch(/--deliverable-hover:/)
  })

  it('lifts on hover through the hover token', () => {
    expect(code).toContain('[data-dsh-float] [data-presented-file]:hover')
  })
})

describe('a question tool\'s card keeps its own frame', () => {
  it('clears the canvas token the host fills it with', () => {
    // `.card` paints `--dsw-alias-bg-base`; the host also draws a hairline
    // around it, so only the fill is taken away.
    const body = blockOf("[data-dsh-float] [data-tool] [class*='bodyWrap'] {")
    expect(body).toContain('--dsw-alias-bg-base: transparent')
    expect(body).not.toMatch(/(^|[\s;])background\s*:/)
  })
})

describe('the turn trigger card takes the glass', () => {
  it('keys off the host marker on the section', () => {
    // `hSzSIW_root` is build-hashed and the file carries two more variants of
    // the same stem across releases; `data-turn-trigger` is written by the host
    // on the `<section>` itself.
    expect(code).toContain('[data-dsh-float] [data-turn-trigger] {')
  })

  it('re-points the trigger token the host aliases', () => {
    // The host fills it with `--dsw-alias-turn-trigger-bg`, which the theme
    // aliases to `--dsw-alias-markdown-code-block` (bluish-50) — re-pointing the
    // alias alone would be inherited by every code block as well.
    const body = blockOf('[data-dsh-float] [data-turn-trigger] {')
    expect(body).toMatch(/--dsw-alias-turn-trigger-bg:/)
    expect(body).toMatch(/--dsw-alias-turn-trigger-bg-hover:/)
  })

  it('keeps hover and the open state on the host clock', () => {
    // Both states repaint through the same token, so they follow the re-pointed
    // value without a rule of their own.
    expect(code).toContain('[data-dsh-float] [data-turn-trigger]:hover')
    expect(code).toContain('[data-dsh-float] body[data-ds-dark-theme] [data-turn-trigger]')
  })

  it('leaves the body\'s scroll container alone', () => {
    // The body caps at 240px and scrolls; a plate on it would be a second slab
    // on top of the card's own.
    const body = blockOf('[data-dsh-float] [data-turn-trigger] {')
    expect(body).not.toMatch(/(^|[\s;])max-height\s*:/)
    expect(body).not.toMatch(/(^|[\s;])overflow\s*:/)
  })
})
