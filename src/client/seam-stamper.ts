/**
 * Runtime seam stamper.
 *
 * The Aqua stylesheet keys off stable data-* hooks (`data-dsh-frame`,
 * `data-dsh-sidebar-root`, `data-hero-headline`, …). In the monorepo those
 * hooks are authored into the base packages' source; for a self-contained
 * distribution (installed against a stock DSH) this module stamps them onto
 * the matching elements at runtime, so the stylesheet works with zero base
 * edits. Each selector uses only stable attributes already present in the
 * stock UI (`data-composer-card`, `data-conversation-composer-overlay`,
 * ARIA roles) or lightningcss-preserved class-name substrings.
 *
 * Stamps are idempotent and inert without the `data-dsh-aqua` root attribute
 * (the whole stylesheet is gated on it), so they are simply left in place when
 * the layer flips off — "off" still renders the exact stock UI.
 */

interface Seam {
  /** Attribute to stamp (bare name; value is always ''). */
  readonly attribute: string
  /** CSS selector for the element(s) to stamp. */
  readonly selector: string
  /** Stamp only the first (topmost) match, not every descendant match. */
  readonly first?: boolean
}

const SEAMS: readonly Seam[] = [
  // The layout frame: the sidebar column's direct parent.
  { attribute: 'data-dsh-frame', selector: ':has(> [class*="sidebarCol"])' },
  // The sidebar content root (topmost `root` under the column — settings
  // internals also carry a `root` class but sit deeper, so first match wins).
  { attribute: 'data-dsh-sidebar-root', selector: '[class*="sidebarCol"] [class*="root"]', first: true },
  // New-session button (the raised-surface seam).
  { attribute: 'data-dsh-surface', selector: 'button[class*="newSession"]' },
  // Trajectory view (the only composer-overlay view today).
  { attribute: 'data-dsh-trajectory', selector: '[data-conversation-composer-overlay]' },
  // Right workbench column (0.2.2 renders it as layout's `[data-rightbar-col]`;
  // the 0.2.1-era `detailsCol` class never existed in stock DSH, so the old
  // selector silently matched nothing).
  { attribute: 'data-dsh-details', selector: '[data-rightbar-col]', first: true },
  // Composer bar root: the composer card's direct parent.
  { attribute: 'data-dsh-inputbar', selector: ':has(> [data-composer-card])' },
  // Composer attach "+" button.
  { attribute: 'data-dsh-add', selector: '[data-composer-card] [class*="add"]' },
  // Session stats line under the composer. It used to be a `[class*="root"]`
  // inside the composer.dock slot; 0.2.3 replaced that component with a row of
  // pills (`span[data-composer-stat]`), and `StatsPills.module.css` has no `root`
  // class at all — so the old selector matched nothing and the fused composer
  // slab never switched on.
  //
  // The stable hook is the layout's own dock band (`data-composer-dock`). The
  // `> *` on the slot anchor is what makes it mean "the slot has a
  // registration": the anchor div is always rendered, so without it the band
  // would count as docked even on an empty slot.
  {
    attribute: 'data-dsh-stats',
    selector: '[data-composer-dock]:has(> [data-slot="conversation.composer.dock"] > *)',
  },
  // Spotlight / hover-tilt panes: the floating-glass surfaces the cursor
  // glow and the geometric press target. The inputbar (composer + its
  // docked stats band) is ONE spot so the fused piece tilts and glows
  // together; the small + bead and chat bubbles stay out so the effect
  // reads as "the glass panes", not every surface.
  //
  // The header rule picks the conversation header, and ONLY that one. A main
  // panel replaces the whole main column, and several of them draw their own
  // `<header>` — the plugin manager's toolbar row is one — so an unqualified
  // `header` matched the toolbar instead and put the glow and the press on a
  // strip of buttons. The panel itself is stamped below, so the whole card
  // answers the pointer and the toolbar inside it stays still.
  { attribute: 'data-dsh-aqua-spot', selector: 'header:not([data-plugin-panel] *):not([data-global-panel] *)', first: true },
  // A main-area panel page (plugin manager, scheduled tasks): it is one big
  // glass card, so it takes the same glow and press as the floating panes.
  { attribute: 'data-dsh-aqua-spot', selector: 'section[data-plugin-panel]', first: true },
  { attribute: 'data-dsh-aqua-spot', selector: '[class*="sidebarCol"]', first: true },
  { attribute: 'data-dsh-aqua-spot', selector: '[data-dsh-inputbar]' },
  { attribute: 'data-dsh-aqua-spot', selector: '[data-dsh-trajectory]' },
  // The right workbench card: the third floating pane, so it takes the same
  // cursor glow and press as the other two. Stamped after the details seam.
  { attribute: 'data-dsh-aqua-spot', selector: '[data-dsh-details]', first: true },
  // The session panel (the floating "环境" card over the transcript): the
  // fifth glass pane, so it answers the pointer exactly like the others.
  { attribute: 'data-dsh-aqua-spot', selector: 'aside[data-session-panel]', first: true },
  // The settings sheet and the confirm panels: `role='dialog'` portals on
  // <body> that this skin paints as glass, so they take the same glow and
  // press as the cards.
  //
  // The image viewer is excluded here. Its `role='dialog'` is a full-viewport
  // backdrop (`XwvSfW_backdrop`, `position: fixed; inset: 0`) that owns nothing
  // but the dim; washing it with the sheet fill painted the whole window. The
  // pane the pointer should answer is the picture inside it, stamped below.
  { attribute: 'data-dsh-aqua-spot', selector: 'body > [role="dialog"]:not([class*="backdrop"]), body > [role="presentation"] > [role="dialog"]:not([class*="backdrop"])' },
  // The image viewer's picture: the surface the pointer should answer in that
  // layer. Scoped through the backdrop's own class so a settings dialog that
  // happens to contain an image is never picked up.
  { attribute: 'data-dsh-aqua-spot', selector: '[class*="backdrop"] img', first: true },
  { attribute: 'data-dsh-aqua-spot', selector: '[data-dsh-surface]' },
  // The "edited N files" card the transcript prints after a turn writes to
  // disk. It is a self-contained glass card sitting in the conversation, so it
  // takes the same glow and press as the floating panes. `data-changed-files`
  // is the host's own attribute on its root div; the module class is hashed.
  { attribute: 'data-dsh-aqua-spot', selector: '[data-changed-files]', first: true },
  // The sidebar wordmark button (its badge plate gets the official pill).
  { attribute: 'data-dsh-wordmark', selector: '[class*="sidebarCol"] [class*="brand"]', first: true },
  // Floating popups: they take the press but never the glow. A menu or a picker is
  // its own glass, so the cursor-driven press measures it fine; the glow overlay
  // cannot go inside one, both because these boxes scroll (`overflow-y: auto`, so
  // an absolutely positioned child grows a scrollbar) and because the pane rule
  // keyed off `data-dsh-aqua-spot` sets `position: relative`, which would tear a
  // `fixed` popup out of the trigger it is anchored to.
  //
  // The composer card's own "/" and "@" lists are excluded: they live inside the
  // card, which is already a spot, and pressing the list separately would fight
  // the card's own press mid-gesture.
  { attribute: 'data-dsh-aqua-pressable', selector: '[role="menu"]:not([data-composer-card] *), [role="listbox"]:not([data-composer-card] *)' },
  { attribute: 'data-dsh-aqua-pressable', selector: 'body > [role="dialog"][style*="position-anchor"], body > [role="dialog"][style*="positionAnchor"]' },
]

function stamp(seam: Seam): void {
  if (seam.first) {
    const el = document.querySelector(seam.selector)
    if (el !== null && !el.hasAttribute(seam.attribute)) el.setAttribute(seam.attribute, '')
    return
  }
  for (const el of document.querySelectorAll(seam.selector)) {
    if (!el.hasAttribute(seam.attribute)) el.setAttribute(seam.attribute, '')
  }
}


/**
 * Drop a `title` that only repeats the element's own visible text.
 *
 * The app has two tooltip mechanisms and they look nothing alike: the host's
 * `Tooltip` primitive paints a near-black chip with white text (and can carry a
 * shortcut hint), while the platform `title` attribute is a white box drawn
 * outside the page's paint that no stylesheet here can reach. Where the `title`
 * says exactly what the element already says — the model selector writes
 * `title: triggerLabel`, and `triggerLabel` IS the label span plus the effort
 * span it renders as children — it carries no information at all, and reading
 * the same words again in a second visual language is what made the pair feel
 * inconsistent. Those are removed here.
 *
 * A `title` that says something the element does not is kept: it is the only
 * tooltip a plugin can produce without importing the host's primitive, and
 * dropping it would trade an inconsistency for a missing hint.
 */
function stripRedundantTitles(): void {
  for (const el of document.querySelectorAll<HTMLElement>('[title]')) {
    const raw = el.getAttribute('title')
    if (raw === null) continue
    // `white-space: pre-line` collapses differently from `textContent`, so both
    // sides are normalised before the comparison.
    const tip = raw.replace(/\s+/g, ' ').trim()
    if (tip === '') { el.removeAttribute('title'); continue }
        const own = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (own === tip) { el.removeAttribute('title'); continue }
    // A joined label and its parts differ only in the punctuation between them:
    // `A · B` against two sibling spans reading `AB`. Compare the alphanumerics
    // and the two are the same string, which is the test that matters — the tip
    // says nothing the control does not already say.
    const letters = (text: string): string => text.replace(/[^\p{L}\p{N}]/gu, '')
    if (letters(own) !== '' && letters(own) === letters(tip)) el.removeAttribute('title')
  }
}

function stampAll(): void {
  for (const seam of SEAMS) stamp(seam)
  stripRedundantTitles()
}

/**
 * Stamp the seams once, then keep them stamped as React remounts nodes.
 * @returns a disposer that disconnects the observer.
 */
export function startSeamStamper(): () => void {
  stampAll()
  const observer = new MutationObserver(() => { stampAll() })
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    // The title sweep rides this observer rather than starting a second one:
    // React rewrites `title` on every render of the owning component, so a
    // childList-only watch would let the platform box return on the first
    // re-render after the initial sweep.
    attributes: true,
    attributeFilter: ['title'],
  })
  return () => { observer.disconnect() }
}
