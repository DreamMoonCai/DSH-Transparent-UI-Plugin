// @vitest-environment jsdom
/**
 * The hover press writes its transform inline (spotlight.ts), so the glide is
 * a CSS transition the controller has to outlive: `easeBack` first writes a
 * neutral transform, then drops the inline one after SETTLE_MS. If the
 * stylesheet ran longer than that window the cleanup would cut the flight
 * short and the pane would snap home.
 *
 * A 300ms symmetric ease replaces the original 100ms poke: the press-in and
 * the eased return both settle instead of flashing.
 *
 * The press also scales its pane by 1.01, and the composer slab is as wide as
 * the content column — its right edge paints ~5px past the transcript
 * scrollport. A transform counts toward the scrollable overflow region, so the
 * stock `overflow-y: auto` grew a horizontal scrollbar, the bar took ~5px off
 * clientHeight, and the whole column jumped up 5px in one frame. That is a
 * layout change, which no transition can interpolate. The scrollport now
 * clips the x axis outright.
 *
 * These assertions pin the timing contract and the scrollbar guard.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const aquaCss = readFileSync(resolve(process.cwd(), 'src/client/aqua.module.css'), 'utf8')
const controller = readFileSync(resolve(process.cwd(), 'src/client/spotlight.ts'), 'utf8')

/** Milliseconds of the `transition` on the press rule. */
function pressTransitionMs(): number {
  const start = aquaCss.indexOf('[data-dsh-float][data-dsh-aqua-press] [data-dsh-aqua-spot] {')
  if (start < 0) throw new Error('missing press transition rule')
  const open = aquaCss.indexOf('{', start)
  const close = aquaCss.indexOf('}', open)
  const declarations = aquaCss.slice(open + 1, close)
  const match = /transition:\s*transform\s+([\d.]+)s/.exec(declarations)
  if (match === null) throw new Error('missing transform transition duration')
  return Math.round(Number(match[1]) * 1000)
}

function settleMs(): number {
  const match = /const SETTLE_MS = (\d+)/.exec(controller)
  if (match === null) throw new Error('missing SETTLE_MS')
  return Number(match[1])
}

afterEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  for (const attribute of ['data-dsh-aqua', 'data-dsh-float']) {
    document.documentElement.removeAttribute(attribute)
  }
})

describe('hover press settles instead of poking', () => {
  it('runs the press over 300ms', () => {
    expect(pressTransitionMs()).toBe(300)
  })

  it('eases in and out rather than front-loading the motion', () => {
    expect(aquaCss).toContain('transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);')
  })

  it('drops the inline transform after the transition finishes', () => {
    expect(settleMs()).toBeGreaterThan(pressTransitionMs())
  })
})

describe('a release in flight survives a fast hand', () => {
  // The release is two steps: a neutral transform (which the CSS transition
  // glides), then a timer that drops the inline transform with the transition
  // disabled. Two ways a fast hand used to break it, both fixed by one helper:
  //
  //  a) leaving the glass for the wrapper's gutter and coming back raises no
  //     `pointerover` (the event target is the same wrapper), so nothing
  //     cancelled the armed timer and it wiped the fresh press in one frame;
  //  b) two releases inside one flight armed two timers, and the first one
  //     firing cut the glide short.
  function cancelSettleBody(): string {
    const at = controller.indexOf('const cancelSettle = (spot: HTMLElement): void => {')
    if (at < 0) throw new Error('missing cancelSettle')
    return controller.slice(at, controller.indexOf('\n  }', at))
  }

  it('cancels the timer from the paint that re-applies the press', () => {
    // This is the only place that can cancel case (a): the re-entry path is the
    // transform write, not an event. Scoped to `paint` — `easeBack` writes a
    // transform of its own earlier in the file, so a whole-file indexOf would
    // find that one and pass for the wrong reason.
    const paint = controller.slice(controller.indexOf('const paint = (s: SpotSession'))
    const body = paint.slice(0, paint.indexOf('const currentPopup'))
    const layout = body.indexOf('spot.style.transform =')
    expect(layout).toBeGreaterThan(-1)
    expect(body.slice(Math.max(0, layout - 700), layout)).toContain('cancelSettle(spot)')
  })

  it('cancels a previous timer when a release arms a new one', () => {
    // Case (b). `easeBack` sits after the guard, so a second release of the same
    // pane reaches the cancel before arming its own timer.
    const ease = controller.slice(controller.indexOf('const easeBack = (spot: HTMLElement): void => {'))
    const body = ease.slice(0, ease.indexOf('const id = window.setTimeout'))
    expect(body).toContain('cancelSettle(spot)')
  })

  it('cancels and forgets, rather than only clearing the timeout', () => {
    // A cleared timer left in the map makes a later `settle.has` / `settle.get`
    // read as "still gliding" — the pane would then never be released.
    const body = cancelSettleBody()
    expect(body).toMatch(/clearTimeout\(id\)/)
    expect(body).toMatch(/settle\.delete\(spot\)/)
  })

  it('keeps the cancel helper ahead of its first use', () => {
    // `const` + the module's no-`var` style: using it above the declaration is a
    // temporal-dead-zone hit at runtime, not a type error.
    expect(controller.indexOf('const cancelSettle')).toBeLessThan(
      controller.indexOf('cancelSettle(spot)')
    )
  })
})

describe('a popup glides home like a card', () => {
  it('writes the neutral transform instead of a snap', () => {
    // Leaving a menu is the same gesture as leaving a card; the old hard
    // `transition: none` release was the one motion in the set with no easing.
    const end = controller.slice(controller.indexOf('const endPress = (popup: HTMLElement): void => {'))
    const body = end.slice(0, end.indexOf('const onMove'))
    expect(body).toContain('rotateX(0rad) rotateY(0rad) scale(1)')
    expect(body.indexOf("setProperty('transition', 'none')")).toBeGreaterThan(
      body.indexOf('const id = window.setTimeout')
    )
  })

  it('drops a detached popup without touching it', () => {
    // Whatever opened the popup dismisses it on the same click, so the node is
    // usually gone by the time the glide ends.
    const end = controller.slice(controller.indexOf('const endPress = (popup: HTMLElement): void => {'))
    expect(end.slice(0, end.indexOf('const onMove'))).toMatch(/if \(!popup\.isConnected\) return/)
  })

  it('keeps its own timer map, cleared on teardown', () => {
    // A timer left armed would write into a node the theme no longer owns.
    expect(controller).toMatch(/const popupSettle = new Map<HTMLElement, number>\(\)/)
    const teardown = controller.slice(controller.lastIndexOf('return () => {'))
    expect(teardown).toContain('popupSettle.clear()')
  })
})

describe('the press cannot summon a horizontal scrollbar', () => {
  it('clips the transcript scrollport on the x axis', () => {
    document.documentElement.setAttribute('data-dsh-aqua', '')
    document.documentElement.setAttribute('data-dsh-float', '')
    document.head.innerHTML = `<style>${aquaCss}</style>`
    document.body.innerHTML = '<div data-phase="active"><div data-conversation-scroll></div></div>'
    const port = document.querySelector('[data-conversation-scroll]') as HTMLElement
    // `clip`, not `hidden`: hidden still allows programmatic scrolling, so
    // focusing the textarea could shift the column sideways.
    expect(getComputedStyle(port).overflowX).toBe('clip')
  })

  it('leaves the vertical axis scrollable', () => {
    document.documentElement.setAttribute('data-dsh-aqua', '')
    document.documentElement.setAttribute('data-dsh-float', '')
    document.head.innerHTML = `<style>${aquaCss}</style>`
    document.body.innerHTML = '<div data-phase="active"><div data-conversation-scroll></div></div>'
    const port = document.querySelector('[data-conversation-scroll]') as HTMLElement
    expect(getComputedStyle(port).overflowY).not.toBe('clip')
  })

  it('also clips the nested scroller 0.2.3 introduced', () => {
    // 0.2.2 put the hook on the scroller itself; 0.2.3 wraps it and scrolls a
    // nested element whose CSS-module class ends in `_scroll`. Names differ
    // per release, so the class SUFFIX is the seam — a module hash prefix can
    // change, the suffix the author wrote cannot.
    expect(aquaCss).toContain("[class$='_scroll']")
  })
})
