/**
 * One tooltip language: take the platform `title` over and draw it as the
 * host's own chip.
 *
 * The app has two tooltip mechanisms and they look nothing alike:
 *
 *  - `Tooltip`, the host primitive. A portal bubble on
 *    `--dsw-alias-tooltip-bg` (bluish-850 = `#2c2c2e`), white text, 13px/20px,
 *    3px 7px padding, `--dsw-radius-sm`. The stop button uses it, and it carries
 *    the `Esc Esc` hint the button has no room to show.
 *  - the platform `title` attribute. A white rounded rectangle in the system
 *    font, drawn by the OS OUTSIDE the page's paint, so no selector reaches it.
 *
 * The only way to make the second read like the first is to take the string off
 * the attribute and draw it here with the same tokens. That is what this module
 * does. The attribute moves to {@link TIP_LABEL_ATTR} rather than being dropped,
 * so the text survives a re-scan and comes back on dispose — "theme off" means
 * the stock browser tip again.
 *
 * The previous attempt at this was reverted because the chip raced the platform:
 * the attribute was still on the element for a frame, so the OS drew its
 * rectangle on top of (or instead of) the chip and the flicker read as a glitch.
 * Two changes remove that race for good:
 *
 *  1. the attribute is removed on the SAME frame it appears — the seam stamper's
 *     observer watches `title` as an attribute, not just new nodes, so a React
 *     re-render that rewrites it is caught immediately;
 *  2. the chip is only ever shown from `pointerover`/`focusin`, never
 *     speculatively, so there is no window in which both can be visible.
 *
 * Scope is deliberate, carried over from the first attempt: a `title` on a link,
 * an image or an SVG is a content fallback for something the author could not
 * render, and a `title` longer than {@link MAX_TIP_LENGTH} reads as prose. Those
 * keep the platform behaviour — replacing them with a chip would lose
 * information, which is worse than an inconsistent colour.
 */

/** Attribute holding the tip text while the element is under this module. */
export const TIP_LABEL_ATTR = 'data-dsh-tip-label'
/** Marker on the single chip element this module owns. */
export const TIP_HOST_ATTR = 'data-dsh-tip'

/** Longest tip taken over; longer ones read as prose, not as a label. */
const MAX_TIP_LENGTH = 120
/** Elements whose `title` is a content fallback rather than a control label. */
const SKIP_TAGS = new Set(['A', 'IMG', 'SVG', 'PICTURE', 'VIDEO', 'CANVAS', 'IFRAME', 'AREA'])
/** A container holding any of these is prose; its `title` is a fallback. */
const CONTENT_TAGS = 'p, article, section, table, pre, h1, h2, h3, h4, h5, h6'
/** Gap between the control and the chip, matching the primitive's default. */
const GAP = 8
/** Keep the chip inside the viewport by this much. */
const MARGIN = 8

/**
 * Is this element's `title` a control label rather than a content fallback?
 * @param element - candidate.
 * @returns true when the module should take it over.
 */
function eligible(element: HTMLElement): boolean
{
  if (SKIP_TAGS.has(element.tagName)) return false
  const text = element.getAttribute('title')
  if (text === null || text.trim() === '') return false
  if (text.length > MAX_TIP_LENGTH) return false
  // A prose container carries `title` as a fallback for text it could not
  // shorten. "Has children" is the wrong test — the glyph inside a button is a
  // child too — so the test is what KIND of children it has.
  if (element.querySelector(CONTENT_TAGS) !== null) return false
  // Long visible text means the element is showing content, not a glyph.
  return (element.textContent ?? '').trim().length <= MAX_TIP_LENGTH
}

/**
 * Take the platform tips over and draw them as the host's chip.
 * @returns a disposer that restores every moved attribute.
 */
export function startTitleTips(): () => void
{
  const moved = new Map<HTMLElement, string>()
  let host: HTMLElement | null = null
  let disposed = false

  const ensureHost = (): HTMLElement => {
    if (host !== null && host.isConnected) return host
    host = document.createElement('div')
    host.setAttribute(TIP_HOST_ATTR, '')
    host.setAttribute('role', 'tooltip')
    host.hidden = true
    document.body.appendChild(host)
    return host
  }

  const hide = (): void => {
    if (host !== null) host.hidden = true
  }

  const show = (element: HTMLElement, text: string): void => {
    if (disposed) return
    const tip = ensureHost()
    tip.textContent = text
    tip.hidden = false
    // Measure with the text in, then clamp: a control near an edge flips side
    // instead of running off it, which is what the primitive does too.
    const rect = element.getBoundingClientRect()
    const box = tip.getBoundingClientRect()
    const left = Math.min(
      Math.max(MARGIN, rect.left + rect.width / 2 - box.width / 2),
      Math.max(MARGIN, window.innerWidth - box.width - MARGIN),
    )
    const above = rect.top - box.height - GAP
    const top = above >= MARGIN ? above : rect.bottom + GAP
    tip.style.left = `${String(Math.round(left))}px`
    tip.style.top = `${String(Math.round(top))}px`
  }

  /** Move every eligible title off the attribute and remember the text. */
  const scan = (): void => {
    for (const element of document.querySelectorAll<HTMLElement>('[title]')) {
      if (element.hasAttribute(TIP_HOST_ATTR)) continue
      const text = element.getAttribute('title')
      if (text === null || text.trim() === '') continue
      // A node already under this module can come back with the attribute when
      // React re-renders the component that owns it. Take the new string and
      // move it again: keeping the old one would show a stale tip, and leaving
      // the attribute in place would put the platform's rectangle back.
      if (element.hasAttribute(TIP_LABEL_ATTR)) {
        element.removeAttribute('title')
        if (text.length > MAX_TIP_LENGTH) continue
        element.setAttribute(TIP_LABEL_ATTR, text)
        moved.set(element, text)
        continue
      }
      if (!eligible(element)) continue
      element.setAttribute(TIP_LABEL_ATTR, text)
      element.removeAttribute('title')
      moved.set(element, text)
    }
  }

  const onEnter = (event: Event): void => {
    const target = event.target
    if (!(target instanceof Element)) return
    const element = target.closest<HTMLElement>(`[${TIP_LABEL_ATTR}]`)
    if (element === null) return
    const text = element.getAttribute(TIP_LABEL_ATTR)
    if (text === null || text === '') return
    show(element, text)
  }

  const onLeave = (event: Event): void => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest(`[${TIP_LABEL_ATTR}]`) === null) return
    hide()
  }

  scan()
  // Child-list covers remounts; the `title` filter covers React rewriting the
  // attribute on a node it already owns. Our own removals land here too and cost
  // one no-op pass, which is cheaper than a tip that stops working after a
  // re-render.
  const observer = new MutationObserver(() => { if (!disposed) scan() })
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['title'],
  })

  // A press or a scroll invalidates the anchor; a fixed chip left behind would
  // float over unrelated content.
  const dismiss = (): void => { hide() }

  document.addEventListener('pointerover', onEnter, true)
  document.addEventListener('pointerout', onLeave, true)
  document.addEventListener('focusin', onEnter, true)
  document.addEventListener('focusout', onLeave, true)
  document.addEventListener('pointerdown', dismiss, true)
  window.addEventListener('scroll', dismiss, true)

  return () => {
    disposed = true
    observer.disconnect()
    document.removeEventListener('pointerover', onEnter, true)
    document.removeEventListener('pointerout', onLeave, true)
    document.removeEventListener('focusin', onEnter, true)
    document.removeEventListener('focusout', onLeave, true)
    document.removeEventListener('pointerdown', dismiss, true)
    window.removeEventListener('scroll', dismiss, true)
    for (const [element, text] of moved) {
      // Only restore when the node still carries this module's marker: a node
      // React reused for another purpose must not inherit a stale label.
      if (element.getAttribute(TIP_LABEL_ATTR) === text) element.setAttribute('title', text)
      element.removeAttribute(TIP_LABEL_ATTR)
    }
    moved.clear()
    host?.remove()
    host = null
  }
}
