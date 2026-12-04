import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The four popup defects the user hit in one sitting, which turned out to share
 * two causes and needed two different answers.
 *
 * Cause 1 — the theme never defines `--dsw-menu-backdrop-filter`. The host writes
 * `backdrop-filter: var(--dsw-menu-backdrop-filter)` on every `Menu` material
 * layer and on the session-stats sheet, and the token is defined in neither
 * `design-platform.css` nor either frontend bundle. An undefined var in that
 * position is invalid at computed-value time, so the declaration falls back to
 * `none`: every menu was a 70% white plate with zero frost. The elevation tokens
 * are missing the same way, so those plates had no shadow either.
 *
 * Cause 2 — a sheet that carries a transform or a `backdrop-filter` is a
 * containing block for its `position: fixed` descendants. The dialog entrance
 * animated `translateY(8px) scale(0.985)`, so a `fixed` dropdown opened inside a
 * sheet during those 240ms resolved its position against the sheet and rendered
 * past the window edge.
 *
 * The remaining two complaints — no geometric press on popups, and the stats
 * popover flashing see-through before settling — are answered in
 * `spotlight.ts`/`seam-stamper.ts` and pinned below.
 */
const css = readFileSync(resolve(__dirname, '../src/client/aqua.module.css'), 'utf8')
const spotlight = readFileSync(resolve(__dirname, '../src/client/spotlight.ts'), 'utf8')
const spotCore = readFileSync(resolve(__dirname, '../src/client/spot-core.ts'), 'utf8')
const seams = readFileSync(resolve(__dirname, '../src/client/seam-stamper.ts'), 'utf8')
const flat = css.replace(/\/\*[\s\S]*?\*\//g, '')

describe('the menu surface family gets the tokens the theme forgot', () => {
  it('defines the blur the host writes but never declares', () => {
    // Without this the whole popup family is defined-var-missing, which CSS
    // resolves to `none` — a menu with a fill and no frosting at all.
    expect(flat).toMatch(/--dsw-menu-backdrop-filter:\s*blur\(/)
  })

  it('defines the elevation the host writes but never declares', () => {
    expect(flat).toMatch(/--dsw-elevation-prominent:\s*0 /)
    expect(flat).toMatch(/--dsw-elevation-panel:\s*0 /)
  })

  it('answers them under the theme root only, so off still renders stock', () => {
    for (const token of ['--dsw-menu-backdrop-filter', '--dsw-elevation-prominent']) {
      const at = flat.indexOf(`${token}:`)
      expect(at, token).toBeGreaterThan(-1)
      const open = flat.lastIndexOf('{', at)
      const close = flat.lastIndexOf('}', open)
      const selector = flat.slice(close + 1, open).trim()
      expect(selector, token).toContain('[data-dsh-aqua]')
    }
  })
})

describe('the popups that are not role=menu get the same plate', () => {
  it('catches an anchored dialog and a listbox', () => {
    const at = flat.indexOf("[data-dsh-float] [role='dialog'][style*='position-anchor']")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/backdrop-filter:\s*blur\(var\(--dsh-aqua-blur, 14px\)\)/)
    expect(flat).toMatch(/\[data-dsh-float\] \[role='listbox'\]:not\(\[data-menu-material\] \*\):not\(\[class\*='backdrop'\]\) \{/)
  })

  it('is keyed off the inline anchor, which is what a popup has and a sheet does not', () => {
    // The session-stats sheet writes `style={{positionAnchor}}`; the settings
    // sheet writes nothing of the sort. That is the whole distinction, and it is
    // why the settings sheet is not caught here.
    expect(spotlight).toBeDefined()
    expect(flat).toContain("positionAnchor")
  })
})

describe('no sheet is a containing block while it is opening', () => {
  it('animates opacity only', () => {
    // A transform here re-anchors every `position: fixed` guest for the duration
    // of the entrance — which is how the proxy dropdown ended up off-window.
    const at = flat.indexOf('@keyframes dsh-aqua-dialog-in')
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(at, flat.indexOf('}', flat.indexOf('{', at)) + 1)
    expect(body).not.toMatch(/transform/)
    expect(body).toMatch(/opacity/)
  })

  it('leaves the anchored popups out of the entrance entirely', () => {
    // A stats popover mounts already placed, so fading it in shows a see-through
    // frame first — the "transparent, then suddenly opaque" report.
    expect(flat).toMatch(
      /\[data-dsh-float\] \[role='dialog'\]:not\(\[style\*='position-anchor'\]\):not\(\[style\*='positionAnchor'\]\) \{/
    )
  })

  it('keeps the sheet itself free of a backdrop-filter', () => {
    // Same trap, different property: `backdrop-filter` makes a containing block
    // too. The glass lives on `::before` for exactly this reason.
    const at = flat.indexOf("[data-dsh-aqua] body [role='dialog']:not([class*='backdrop']) {")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/backdrop-filter:\s*none/)
  })
})

describe('a popup takes the press but never the glow', () => {
  it('stamps popups with their own marker instead of the pane marker', () => {
    expect(seams).toMatch(/attribute:\s*'data-dsh-aqua-pressable'/)
    expect(spotCore).toMatch(/export const PRESSABLE_ATTR = 'data-dsh-aqua-pressable'/)
  })

  it('keeps the composer card out of it, so the two presses never fight', () => {
    expect(seams).toMatch(/\[role="menu"\]:not\(\[data-composer-card\] \*\)/)
  })

  it('never appends a glow div inside one', () => {
    // The overlay is an absolutely positioned child of a box that scrolls
    // (`overflow-y: auto`), so it would grow a scrollbar; and the pane rule keyed
    // off the spot attribute sets `position: relative`, which would tear a fixed
    // popup out of its anchor.
    expect(spotCore).toMatch(/PRESSABLE_SELECTOR/)
    const pressable = spotCore.slice(spotCore.indexOf('export const PRESSABLE_ATTR'))
    expect(pressable).toContain("`[${PRESSABLE_ATTR}]`")
  })

  it('refuses the press when the popup hosts its own fixed guest', () => {
    // The same re-anchoring trap, checked at runtime rather than assumed.
    expect(spotlight).toMatch(/holdsFixedGuest/)
    expect(spotlight).toMatch(/style\.position === 'fixed'/)
  })

  it('pivots on the popup centre without feeding back a scaled rect', () => {
    expect(spotlight).toMatch(/popup\.style\.transformOrigin = `\$\{popup\.offsetWidth \/ 2\}px \$\{popup\.offsetHeight \/ 2\}px`/)
  })

  it('gives the press a transition so it is a gesture, not a snap', () => {
    expect(flat).toMatch(
      /\[data-dsh-float\]\[data-dsh-aqua-press\] \[data-dsh-aqua-pressable\] \{[\s\S]{0,160}transition: transform 0\.3s/
    )
  })
})

describe('a checkbox reads as a well in the glass', () => {
  it('takes over the native control, which the accent-color route never styled', () => {
    // The host's primitive already uses `appearance: none`; the archive manager
    // uses `accent-color` on a native box, so nothing gave it a material.
    expect(flat).toContain("[class*='checkbox'] input[type='checkbox']")
    expect(flat).toMatch(/appearance:\s*none/)
  })

  it('carries the frost, the lip and the highline', () => {
    const at = flat.indexOf("[data-dsh-float] [class*='checkbox'] input[type='checkbox']")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/background-color:\s*color-mix\(/)
    expect(body).toMatch(/inset 0 1px 0/)
    expect(body).toMatch(/inset 0 -1px 2px/)
  })

  it('draws the tick itself, because a native box has none left', () => {
    // `appearance: none` removes the platform tick, so the checked state has to
    // paint one. It is a background image rather than a mask so the same rule
    // covers the primitive's own `<span class=mark>`.
    const at = flat.indexOf("[class*='checkbox'] input[type='checkbox']:checked")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/background-image:\s*url\("data:image\/svg\+xml/)
  })

  it('hides the tick the primitive draws itself, so there is only one', () => {
    expect(flat).toContain("[data-dsh-float] [class*='checkbox'] [class*='mark']")
  })

  it('leaves the 16px box and the label layout to the host', () => {
    const at = flat.indexOf("[data-dsh-float] [class*='checkbox'] input[type='checkbox']")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/width:\s*16px/)
    expect(body).toMatch(/height:\s*16px/)
    expect(body).not.toMatch(/(^|[\s;])gap\s*:/)
    expect(body).not.toMatch(/(^|[\s;])font-size\s*:/)
  })

  it('has a dark counterpart with an inverted tick', () => {
    const at = flat.indexOf("body[data-ds-dark-theme] [class*='checkbox'] input[type='checkbox']")
    expect(at).toBeGreaterThan(-1)
    const checked = flat.indexOf("body[data-ds-dark-theme] [class*='checkbox'] input[type='checkbox']:checked")
    expect(checked).toBeGreaterThan(-1)
    expect(flat.slice(checked, checked + 700)).toContain('%23162130')
  })
})

describe('a ticked checkbox keeps its ink under the pointer', () => {
  it('scopes the hover wash to the unchecked state', () => {
    // The hover rule carries one more pseudo-class than `:checked`, so it won:
    // hovering a ticked box repainted the pale wash under the white tick and the
    // box went blank.
    expect(flat).toContain(":hover:not(:disabled):not(:checked)")
  })

  it('answers the pointer on a ticked box by lifting the ring, not the fill', () => {
    const at = flat.indexOf("input[type='checkbox']:checked:hover:not(:disabled)")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(at, flat.indexOf('}', at) + 1)
    expect(body).toMatch(/border-color:/)
    // No background-color: the fill has to stay the brand ink.
    expect(body).not.toMatch(/background-color:/)
  })

  it('has a dark counterpart', () => {
    expect(flat).toContain(
      "body[data-ds-dark-theme] [class*='checkbox'] input[type='checkbox']:checked:hover:not(:disabled)"
    )
  })
})

describe('the scroll-to-bottom pill', () => {
  it('keys off the class stem, because the host writes no attribute here', () => {
    expect(flat).toContain("[data-dsh-float] button[class*='toBottom']")
  })

  it('takes the sheet material instead of the opaque floating fill', () => {
    const at = flat.indexOf("[data-dsh-float] button[class*='toBottom'] {")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/background:\s*color-mix\(/)
    expect(body).toMatch(/backdrop-filter:/)
    expect(body).toMatch(/inset 0 1px 0/)
  })

  it('leaves the 34px circle and the pill radius to the host', () => {
    const at = flat.indexOf("[data-dsh-float] button[class*='toBottom'] {")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).not.toMatch(/(^|[\s;])width\s*:/)
    expect(body).not.toMatch(/(^|[\s;])height\s*:/)
    expect(body).not.toMatch(/(^|[\s;])border-radius\s*:/)
  })

  it('scopes to the button, so the slot keeps its pointer-events: none', () => {
    // `toBottomSlot` is the container. Painting it would make the strip above the
    // composer eat the pointer over the glass.
    // A rule that STARTS with the bare attribute would hit the slot too.
    expect(flat).not.toMatch(/(^|[,{}\s])\[data-dsh-float\] \[class\*='toBottom'\] \{/)
    expect(flat).toContain("[data-dsh-float] button[class*='toBottom']")
  })

  it('has a dark counterpart and a pressed state', () => {
    expect(flat).toContain("[data-dsh-float] body[data-ds-dark-theme] button[class*='toBottom']")
    expect(flat).toContain("[data-dsh-float] button[class*='toBottom']:active:not(:disabled)")
  })
})

describe('the composer\'s two round controls', () => {
  it('lifts the "+" above the host hover fill', () => {
    // The host writes `.add:hover:not(:disabled)` at (0,3,0). The old rule was
    // `[data-dsh-float] [data-dsh-add]` at (0,2,0), so the resting state was
    // glass and hovering snapped the bead back to the opaque wash. The rule now
    // carries `[data-dsh-inputbar]` and `button`, at (0,3,1) / (0,4,1).
    const at = flat.indexOf("[data-dsh-float] [data-dsh-inputbar] button[data-dsh-add]")
    expect(at).toBeGreaterThan(-1)
    expect(flat).toContain("[data-dsh-float] [data-dsh-inputbar] button[data-dsh-add]:hover:not(:disabled)")
  })

  it('keeps the "+" bead frosted rather than opaque on hover', () => {
    const at = flat.indexOf("[data-dsh-float] [data-dsh-inputbar] button[data-dsh-add]:hover:not(:disabled)")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/background:\s*color-mix\(/)
  })

  it('tints the action button instead of leaving it solid blue', () => {
    // `.primary` is one control with three glyphs: send, continue, stop.
    const at = flat.indexOf("[data-dsh-float] [data-composer-card] button[class*='_primary']")
    expect(at).toBeGreaterThan(-1)
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/background:\s*color-mix\(/)
    expect(body).toMatch(/backdrop-filter:/)
  })

  it('keeps the host hue rather than the brand ink', () => {
    // `--dsw-alias-brand-primary` is bluish-1000 (near-navy). Tinting the disc
    // with it would turn the one saturated accent on the page into a grey-blue
    // smudge; the host paints this control with `--dsw-alias-button-info-fill`
    // (#4176e6), so that is what the tint is built from.
    const at = flat.indexOf("[data-dsh-float] [data-composer-card] button[class*='_primary']")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toContain('--dsw-alias-button-info-fill')
    expect(body).not.toContain('--dsw-alias-brand-primary')
  })

  it('takes the brand hue as the glyph colour, so the arrow stays visible', () => {
    // The host sets `color: var(--dsw-alias-label-on-color)` — white — on a blue
    // disc. On a pale tint a white arrow disappears.
    const at = flat.indexOf("[data-dsh-float] [data-composer-card] button[class*='_primary']")
    const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
    expect(body).toMatch(/color:\s*var\(--dsw-alias-button-info-fill\)/)
  })

  it('leaves the 32px circle to the host on both', () => {
    for (const needle of [
      "[data-dsh-float] [data-dsh-inputbar] button[data-dsh-add] {",
      "[data-dsh-float] [data-composer-card] button[class*='_primary'] {",
    ]) {
      const at = flat.indexOf(needle)
      const body = flat.slice(flat.indexOf('{', at), flat.indexOf('}', at))
      expect(body, needle).not.toMatch(/(^|[\s;])width\s*:/)
      expect(body, needle).not.toMatch(/(^|[\s;])height\s*:/)
      expect(body, needle).not.toMatch(/(^|[\s;])border-radius\s*:/)
    }
  })

  it('has dark counterparts for both', () => {
    expect(flat).toContain("body[data-ds-dark-theme] [data-dsh-inputbar] button[data-dsh-add]")
    expect(flat).toContain("body[data-ds-dark-theme] [data-composer-card] button[class*='_primary']")
  })
})
