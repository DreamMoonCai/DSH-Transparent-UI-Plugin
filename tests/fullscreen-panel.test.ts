import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(__dirname, '../src/client/aqua.module.css'), 'utf8')

/** Strip comments so quoted selectors inside prose never reach an assertion. */
const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')

/**
 * Body of the rule that turns the fullscreen panel into a card.
 *
 * Anchored on `width: calc(100vw - 24px)`: the panel selector appears several
 * times (rank, card, fill) and only this one carries the card geometry.
 */
function cardBody(): string {
  const at = flat.indexOf('width: calc(100vw - 24px)')
  expect(at).toBeGreaterThan(-1)
  const open = flat.lastIndexOf('{', at)
  return flat.slice(open + 1, flat.indexOf('}', open))
}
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
          body: flat.slice(start + 1, index),
        })
        start = -1
      }
    }
  }
  return found
}

const all = rules()

/** Rules that step the card itself out of the way. */
const CARD = (selector: string) =>
  selector.includes(':has([data-sidebar-right-panel=\'fullscreen\'') &&
  !selector.includes(':before') &&
  !selector.includes('::before')

/** Rules on the fullscreen panel element. */
const PANEL = (selector: string) =>
  selector.includes("[data-sidebar-right-panel='fullscreen']") &&
  !selector.includes(':has(') &&
  !selector.includes('::before')

/** Rules on the fill the fullscreen panel paints behind its content. */
const FILL = (selector: string) =>
  selector.includes("[data-sidebar-right-panel='fullscreen']") &&
  selector.includes('::before') &&
  !selector.includes(':has(')

describe('the workbench panel in fullscreen', () => {
  it('only applies while the panel is actually presented', () => {
    // A fullscreen panel that has been collapsed stays mounted — the host hides
    // its docked cells and slides them out, but the panel box itself remains at
    // `100vw`. So the surface rules must not depend on the panel's mere presence.
    // The one exception is the fill's resting state: `::before` carries its own
    // `opacity: 0` so the fade has somewhere to come from and somewhere to go.
    const touched = all
      .filter(rule => rule.selector.includes("[data-sidebar-right-panel='fullscreen']"))
      .filter(rule => rule.selector.includes('[data-dsh-float]'))
      .filter(rule => !FILL(rule.selector))
      .map(rule => rule.selector)
    expect(touched.length).toBeGreaterThan(0)
    for (const selector of touched) {
      expect(selector, selector).toContain('[data-sidebar-right-open]')
    }
  })

  it('fades the fill on the clock the host slides its content', () => {
    // The host slides the docked cells over `--ds-transition-duration-slow`
    // (0.3s, `--ds-ease-in-out`), but `data-sidebar-right-open` flips in a single
    // frame. A fill keyed straight off that attribute appeared before the content
    // and vanished before it left — the mask and the page ran on different clocks.
    const resting = all.filter(rule => FILL(rule.selector) && !rule.selector.includes('[data-sidebar-right-open]')).map(rule => rule.body).join(' ')
    const shown = all.filter(rule => FILL(rule.selector) && rule.selector.includes('[data-sidebar-right-open]')).map(rule => rule.body).join(' ')
    expect(resting).toMatch(/opacity:\s*0/)
    expect(shown).toMatch(/opacity:\s*1/)
    expect(resting).toMatch(/transition:[\s\S]*opacity[\s\S]*var\(--ds-transition-duration-slow/)
    expect(resting).toMatch(/var\(--ds-ease-in-out/)
    // `display` cannot be interpolated; the fill has to stay in the paint.
    expect(resting).not.toMatch(/display:\s*none/)
  })
  it('lets the panel out of the card', () => {
    // The host grows the panel to `calc(100vw + 1px)` and relies on its own
    // `.rightbarCol { overflow: visible }`. This card clips, so the widened
    // panel was cut back to the card and only the strip nearest the right edge
    // stayed on screen — the content had switched, the surface had not.
    const bodies = all.filter(rule => CARD(rule.selector)).map(rule => rule.body).join(' ')
    expect(bodies).toMatch(/overflow:\s*visible/)
    expect(bodies).toMatch(/margin:\s*0/)
    expect(bodies).toMatch(/border:\s*0/)
    expect(bodies).toMatch(/border-radius:\s*0/)
    expect(bodies).toMatch(/background:\s*(transparent|0 0)/)
  })

  it('ranks itself above the conversation, since the panel cannot', () => {
    // The card keeps `isolation: isolate` (its glow is a z-index -1 child), so
    // the panel's dock rank of 40 never reaches the frame. The card is what has
    // to outrank the header and composer cards, which sit at 8.
    const bodies = all.filter(rule => CARD(rule.selector)).map(rule => rule.body).join(' ')
    const rank = /z-index:\s*(\d+)/.exec(bodies)
    expect(rank).not.toBeNull()
    expect(Number(rank![1])).toBeGreaterThan(40)
    expect(bodies).toMatch(/isolation:\s*isolate/)
  })

  it('follows the corner the host rounds on Windows', () => {
    // On Windows the host keeps the page clear of the caption controls with
    // `max-width: calc(100vw - var(--dsh-windows-sidebar-width))` and rounds
    // only the first docked PANE inside the panel. The panel itself is a plain
    // rectangle, so the glass painted on it squared that corner off and left a
    // wedge outside the pane's curve — the notch in the screenshots. The panel
    // takes the same corner, from the host's own token.
    const bodies = all
      .filter(rule => rule.selector.includes("[data-sidebar-right-panel='fullscreen']"))
      .filter(rule => rule.selector.includes('[data-windows-titlebar]'))
      .map(rule => rule.body)
      .join(' ')
    expect(bodies).toMatch(/border-top-left-radius:\s*var\(--dsh-windows-content-radius/)
    expect(bodies).toMatch(/corner-shape:\s*round/)
  })

  it('takes the card glass away on the same clock', () => {
    // The card's own pane used to go away with `display: none`, which blinked it
    // out a frame after the attribute flipped while the panel was still sliding.
    // It fades instead, on the host's clock.
    const bodies = all
      .filter(rule => rule.selector.includes(':has([data-sidebar-right-panel=\'fullscreen\'') && rule.selector.includes('::before'))
      .map(rule => rule.body)
      .join(' ')
    expect(bodies).toMatch(/opacity:\s*0/)
    expect(bodies).toMatch(/transition:[\s\S]*opacity/)
    expect(bodies).not.toMatch(/display:\s*none/)
  })

  it('sorts above the conversation instead of hiding behind it', () => {
    // The host ranks this presentation with `--dsh-dockkit-dock-layer: 40` on
    // the docked cell inside the panel. `isolation: isolate` on the panel trapped
    // that number inside it and left the panel at z-index auto, under the
    // composer's 8 — the conversation painted straight over the page. The panel
    // takes the rank itself, and must not open a stacking context of its own.
    const bodies = all.filter(rule => PANEL(rule.selector)).map(rule => rule.body).join(' ')
    expect(bodies).toMatch(/z-index:\s*40/)
    expect(bodies).not.toMatch(/isolation:\s*isolate/)
  })

  it('keeps the glass on the panel rather than an opaque plate', () => {
    // Hiding the overlap with an opaque fill was the wrong layer: with the order
    // right, the conversation sits behind a blur, not legible through it. The
    // fill lives on `::before` so it can fade, but it is still the panel's glass.
    const bodies = all.filter(rule => FILL(rule.selector)).map(rule => rule.body).join(' ')
    expect(bodies).toMatch(/var\(--dsh-aqua-glass-card-light\)/)
    expect(bodies).toMatch(/backdrop-filter:\s*blur\(/)
    expect(bodies).not.toMatch(/background:\s*#[0-9a-f]{6}/i)
  })

  it('does not take over the host’s geometry', () => {
    // The host owns `absolute; top: 0; right: 0; bottom: 0`; a `position` from
    // this sheet would drop the panel into the column's flow.
    const bodies = all.filter(rule => PANEL(rule.selector)).map(rule => rule.body).join(' ')
    expect(bodies).not.toMatch(/position:\s*(relative|absolute|fixed)/)
  })

  it('cuts the page contents from that ground', () => {
    // Rows and fields inside the page reach for the canvas or a surface layer;
    // left opaque they stack as plates on the page.
    const bodies = all
      .filter(rule =>
        rule.selector.includes("[data-sidebar-right-panel='fullscreen']") &&
        (rule.selector.includes('[data-dockkit-pane-body]') || rule.selector.includes("[data-dockkit-host='dock']")))
      .map(rule => rule.body)
      .join(' ')
    expect(bodies).toMatch(/--dsw-alias-bg-base:\s*transparent/)
    expect(bodies).toMatch(/--dsw-alias-bg-layer-1:\s*color-mix\(/)
  })

  it('leaves the docked panel untouched', () => {
    // Every rule above is guarded by the fullscreen attribute; the pushed-in
    // card is what the theme is for and must keep its inset and its glass.
    for (const rule of all) {
      if (!rule.selector.includes(":has([data-sidebar-right-panel='fullscreen'])")) continue
      expect(rule.selector).toContain('data-sidebar-right-panel')
    }
    const docked = all
      .filter(rule => rule.selector === "[data-dsh-float] [data-dsh-details]")
      .map(rule => rule.body)
      .join(' ')
    expect(docked).toMatch(/margin:\s*12px/)
    expect(docked).toMatch(/overflow:\s*hidden/)
    expect(docked).toMatch(/isolation:\s*isolate/)
  })
})

/**
 * The root scrollbar, and the page's bottom-right corner.
 *
 * The host sizes the fullscreen panel `calc(100vw + 1px)` on purpose: the extra
 * pixel stops a fractional DPR from leaving a hairline of the column showing at
 * the right edge. The app's own sheet sets `html, body, #root { height: 100%;
 * margin: 0 }` and NO `overflow`, so the root computes `visible` — which the
 * browser turns into `auto` at the viewport. One pixel of overflow therefore
 * summoned a root scrollbar, and its lane is exactly what the screenshot showed:
 * a flat band at the far right that the glass never covered, plus a square
 * bottom-right corner because the panel was laid against `100vw` while the
 * visible box had lost the lane.
 */
describe('the root scrollbar a fullscreen page summons', () => {
  // The panel's own attribute, which the host writes for the presentation. The
  // frame's `data-rightbar-fullscreen` is NOT reliable: DevTools on the reported
  // window showed the panel open while the frame carried only -collapsed /
  // -instant.
  const GATE = "[data-dsh-details] [data-sidebar-right-panel='fullscreen'][data-sidebar-right-open]"

  it('clips the root, because "overflow: visible" means "auto" there', () => {
    const at = flat.indexOf(':has(' + GATE + ')')
    expect(at).toBeGreaterThan(-1)
    const open = flat.indexOf('{', at)
    const body = flat.slice(open + 1, flat.indexOf('}', open))
    expect(body).toMatch(/overflow:\s*clip/)
  })

  it('gates on the PANEL attribute, not the frame one', () => {
    // `data-rightbar-fullscreen` is written from `layoutInfo.rightbarFullscreen`,
    // and the host can present a fullscreen panel while that flag is still
    // false. The DevTools tree for the reported window shows
    // `data-sidebar-right-panel="fullscreen"` on the panel with only
    // `data-rightbar-collapsed` / `-instant` on the frame, so a frame gate left
    // the root unclipped and the scrollbar in place.
    expect(flat).toContain(':has(' + GATE + ')')
    expect(flat).not.toContain(':has([data-rightbar-fullscreen])')
  })

  it('hangs :has() off html itself, not off a descendant', () => {
    // `html` is the element carrying this plugin's attributes, so a descendant
    // combinator from it can never reach `html`. The first draft wrote
    // `[data-dsh-float]:has(...) html`, which matches nothing at all.
    expect(flat).toContain(':global(html)[data-dsh-aqua][data-dsh-float]:has(' + GATE + ')')
    expect(flat).not.toContain(':has(' + GATE + ') :global(html)')
  })

  it('uses clip rather than hidden', () => {
    // `hidden` still allows programmatic scrolling, so a focus() anywhere could
    // shift the page sideways and re-open the lane. `clip` forbids it.
    const at = flat.indexOf(':has(' + GATE + ')')
    const open = flat.indexOf('{', at)
    const body = flat.slice(open + 1, flat.indexOf('}', open))
    expect(body).not.toMatch(/overflow:\s*hidden/)
  })

  it('also clips the frame and the bottom shell row', () => {
    // Those two are the other boxes that can grow a horizontal bar when a track
    // comes out a pixel wide or a pane paints past its column.
    expect(flat).toContain('[data-dsh-aqua][data-dsh-float] [data-dsh-frame]')
    expect(flat).toContain('[data-dsh-aqua][data-dsh-float] [data-shell-bottom]')
    expect(flat).toMatch(/\[data-dsh-frame\],[\s\S]{0,120}overflow-x:\s*clip/)
  })

  it('only applies while a fullscreen panel is presented', () => {
    // The docked panel keeps its ordinary behaviour; there is no reason to lock
    // the root for a card that fits inside the column.
    const matches = flat.match(/:has\(\[data-dsh-details\] \[data-sidebar-right-panel='fullscreen'\]\[data-sidebar-right-open\]\)/g) ?? []
    expect(matches.length).toBeGreaterThan(0)
  })
  it('rounds all four corners, since the page is a card now', () => {
    // The host rounds only the TOP-left. A floating card needs the other three,
    // and on Windows 11 the window itself is rounded there, so a square inner
    // corner poked into the desktop.
    const body = cardBody()
    expect(body).toMatch(/border-radius:\s*var\(--dsh-windows-content-radius/)
    expect(body).toContain('corner-shape: round')
    // The fill inherits the panel's computed corners; naming it again is what
    // keeps the curve and the plate from disagreeing.
    const fill = flat.indexOf("[data-sidebar-right-panel='fullscreen']::before {")
    expect(flat.slice(fill, flat.indexOf('}', fill))).toContain('border-radius: inherit')
  })

  it('sits inset from the window like the other panes', () => {
    const body = cardBody()
    expect(body).toMatch(/top:\s*12px/)
    expect(body).toMatch(/right:\s*12px/)
    expect(body).toMatch(/bottom:\s*12px/)
    // Not `inset`: the containing block is the rightbar track, not the frame.
    expect(body).not.toMatch(/(^|[\s;])inset\s*:/)
  })

  it('sizes itself 24px short of the window, not 1px over it', () => {
    // `calc(100vw + 1px)` is the host's hairline guard and is what overflowed.
    // The card takes the margin out of that same expression, so it cannot
    // overflow: the width is 24px less than the window, never more.
    expect(cardBody()).toMatch(/width:\s*calc\(100vw - 24px\)/)
  })
})
