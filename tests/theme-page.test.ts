// @vitest-environment jsdom
/**
 * The theme's own page, and the edge-fade switch.
 *
 * The knobs used to live only in Settings → General, which meant the theme had no
 * surface of its own in the app. They now sit on a page reached from the left
 * rail's panel list.
 *
 * The mechanics are the host's: `sidebar.panellist` is a root-scoped LIST (one
 * icon row per entry, carrying `id` / `order` / `label`), and `main` is a
 * root-scoped KEYED slot whose key is the panel id the rail selects. Two
 * registrations under ONE key are what makes the icon open the page, and neither
 * half navigates on its own — there is no `selectPanel` call in this plugin.
 *
 * The edge bands are two 13px frosted strips pinned to the viewport. They are DOM
 * nodes, not CSS, so the switch has to mount and drop them at runtime rather than
 * rely on a selector.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const entry = readFileSync(resolve(process.cwd(), 'src/client/index.ts'), 'utf8')
const layer = readFileSync(resolve(process.cwd(), 'src/client/theme-layer.ts'), 'utf8')
const store = readFileSync(resolve(process.cwd(), 'src/client/settings-store.ts'), 'utf8')
const row = readFileSync(resolve(process.cwd(), 'src/client/AquaAppearanceRow.tsx'), 'utf8')
const page = readFileSync(resolve(process.cwd(), 'src/client/panel-page.tsx'), 'utf8')
const contract = readFileSync(resolve(process.cwd(), 'src/slot-contract.d.ts'), 'utf8')
const locales = readFileSync(resolve(process.cwd(), 'src/client/locales.ts'), 'utf8')

/** Strip comments: they quote selectors and API shapes and trip naive scans. */
function bare(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

describe('the theme has its own page', () => {
  const code = bare(entry)

  it('puts an icon in the rail panel list', () => {
    expect(code).toContain("ctx.slots.inject('sidebar.panellist'")
    expect(code).toContain("name: 'sidebar.panellist'")
  })

  it('registers the page under the same key, so the icon opens it', () => {
    // Two registrations, one key. Different keys would give an icon that swaps in
    // a page that was never registered.
    expect(code).toContain("name: 'main'")
    expect(code).toMatch(/const PANEL_ID = 'aqua'/)
    const ids = [...code.matchAll(/id: PANEL_ID|key: PANEL_ID/g)].map(m => m[0])
    expect(ids.length).toBeGreaterThanOrEqual(2)
  })

  it('never navigates itself', () => {
    // The host owns panel selection; a `selectPanel` call here would fight the
    // rail's own state and could not be undone by pressing Back.
    expect(code).not.toContain('selectPanel')
  })

  it('leaves the knobs in one component', () => {
    // The page mounts the row rather than copying it: one implementation, so the
    // two cannot drift.
    const body = bare(page)
    expect(body).toContain('AquaAppearanceRow')
    expect(body).not.toMatch(/setBlur|setFrost|setFluidHue/)
  })

  it('takes the rail label from the dictionary', () => {
    // A pinned literal would stay Chinese in English.
    expect(code).toContain("panelLabel('aqua.title')")
    expect(code).toContain('ctx.locale.bind(NS)')
  })

  it('draws its own glyph instead of importing the host primitives', () => {
    // `@deepseek-ai/dsh-client-ui-primitives` is the host's package and is not a
    // dependency here, so importing it resolves in the monorepo and breaks in a
    // bare `npm i` of the tarball.
    const body = bare(page)
    expect(body).toContain('<svg')
    expect(body).not.toContain('dsh-client-ui-primitives')
  })

  it('declares the host slots the published bundle does not type', () => {
    // `dsh-client-ui-layout` ships runtime JS only, so `SlotMap` knows `root`
    // alone and a `main` registration would not type-check.
    expect(contract).toContain("'sidebar.panellist'")
    expect(contract).toMatch(/main: \{ kind: 'keyed'; scope: 'root' \}/)
  })

  it('augments the slots module rather than shadowing it', () => {
    // A shadowing re-declaration drops the whole real module surface; the bare
    // `import type` is the only thing that makes this merge.
    expect(contract).toContain("import type {} from '@deepseek-ai/dsh-client-ui-slots'")
    expect(contract).toContain('export {}')
  })

  it('no longer registers into the General section', () => {
    // The knobs moved to the page; keeping both would give two live copies of the
    // same state, and the row writes on every pointer move of a slider.
    expect(code).not.toContain('settings.general.item')
  })
})

describe('the edge-fade switch', () => {
  const code = bare(layer)

  it('defaults to on, so an upgrade keeps the shipped look', () => {
    expect(code).toContain('edgeFade: true')
  })

  it('persists under its own key', () => {
    expect(code).toContain("const EDGE_FADE_KEY = 'dsh.ui-aqua.edgeFade'")
    expect(code).toContain('function readEdgeFade')
    expect(code).toContain('function writeEdgeFade')
  })

  it('mounts and drops the bands from one helper', () => {
    // DOM nodes rather than CSS: a flip has to add or remove them, and both the
    // mount path and a live flip go through the same call.
    expect(code).toMatch(/private syncEdgeFade\(\): void \{[\s\S]{0,200}ensurePageFades\(\)[\s\S]{0,120}removePageFades\(\)/)
  })

  it('is reachable from a live flip, not only from a remount', () => {
    const apply = code.slice(code.indexOf('private applySettings'))
    expect(apply.slice(0, 4000)).toContain('this.syncEdgeFade()')
  })

  it('follows the master switch and the storage event', () => {
    expect(code).toContain('key === EDGE_FADE_KEY')
    // Both flags gate the mount: an off master must not leave the bands behind.
    expect(code).toMatch(/this\.enabled && this\.settings\.edgeFade/)
  })

  it('is mirrored into the row store and written back through the layer', () => {
    expect(bare(store)).toContain('edgeFade: boolean')
    expect(bare(entry)).toContain('edgeFade: s.edgeFade')
    expect(bare(entry)).toContain('layer.setEdgeFade(edgeFade)')
  })

  it('has a toggle in the row and copy for it', () => {
    expect(bare(row)).toContain("setEdgeFade(!edgeFade)")
    expect(locales).toContain("'aqua.edgeFade'")
  })
})
