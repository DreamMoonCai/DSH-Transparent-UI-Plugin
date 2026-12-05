/**
 * Aqua client plugin body: the toggleable glassmorphism skin. Owns the durable
 * enable flag (localStorage), applies/retracts the theme layer through
 * {@link AquaLayer}, and registers the master switch and glass controls in
 * the General section's Appearance area (`settings.general.item`).
 * One click on the master switch returns the stock UI (every layer is an
 * effect, disposed on flip).
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { BoundActions } from '@deepseek-ai/dsh-client-ui-slots'
// Type-only: pulls the `settings.general.item` SlotMap merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { AquaAppearanceRow, type AquaAppearanceRowInjected } from './AquaAppearanceRow.tsx'
import { AquaPanelIcon, AquaPanelPage } from './panel-page.tsx'
import { createAquaRowStore, type AquaSettingsPayload } from './settings-store.ts'
import { en, NS, zh } from './locales.ts'
import { AquaLayer } from './theme-layer.ts'
// Side-effect imports: the theme-layer stylesheet (unloaded with the plugin)
// and the self-hosted Space Grotesk @font-face (no shell dependency).
import './aqua.module.css'
import './fonts.module.css'

/** Required services: theme override stack plus the settings-card surfaces. */
export const inject = ['theme', 'slots', 'locale']

/**
 * Client plugin body.
 * @param ctx - client cordis context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => {
    const disposers = [ctx.locale.register(NS, { zh, en }), ctx.locale.register(NS, 'zh-CN', zh)]
    return () => { for (const dispose of disposers) dispose() }
  }, 'ui-aqua: settings dictionaries')

  // The layer owns its lifecycle: enable flag, token stack, and CSS attribute
  // are all effects released on disable/dispose.
  const layer = new AquaLayer(ctx)

  // The switch and controls share one mirror of the layer state.
  const appearanceStore = createAquaRowStore()
  let appearanceBound: BoundActions<typeof appearanceStore> | undefined
  let revision = 0
  const payload = (): AquaSettingsPayload => {
    const s = layer.getSettings()
    return {
      enabled: layer.getEnabled(),
      mode: s.mode,
      blur: s.blur,
      frost: s.frost,
      fluidHue: s.fluidHue,
      fluidDepth: s.fluidDepth,
      bgBrightness: s.bgBrightness,
      dark: layer.getDark(),
      background: s.background,
      wallpapers: s.wallpapers,
      whale: s.whale,
      critters: s.critters,
      mesh: s.mesh,
      spotlight: s.spotlight,
      press: s.press,
      edgeFade: s.edgeFade,
    }
  }
  const sync = (): void => {
    const next = payload()
    appearanceBound?.sync(next, revision)
    revision += 1
  }
  ctx.effect(() => layer.subscribe(sync), 'ui-aqua: shared settings sync')
  // The Appearance switch flips the brightness knob's half-range; re-sync
  // the row so it re-renders with the new range.
  ctx.effect(() => ctx.on('theme/change', () => { sync() }), 'ui-aqua: appearance scheme sync')

  const appearanceInjected = (actions: BoundActions<typeof appearanceStore>): AquaAppearanceRowInjected => {
    appearanceBound = actions
    sync()
    return {
      setEnabled: (enabled) => {
        layer.setEnabled(enabled)
        sync()
      },
      setMode: (mode) => {
        layer.setMode(mode)
        sync()
      },
      setBlur: (blur) => {
        layer.setBlur(blur)
        sync()
      },
      setFrost: (frost) => {
        layer.setFrost(frost)
        sync()
      },
      setFluidHue: (fluidHue) => {
        layer.setFluidHue(fluidHue)
        sync()
      },
      setFluidDepth: (fluidDepth) => {
        layer.setFluidDepth(fluidDepth)
        sync()
      },
      setBgBrightness: (bgBrightness) => {
        layer.setBgBrightness(bgBrightness)
        sync()
      },
      setBackground: (background) => {
        layer.setBackground(background)
        sync()
      },
      setWallpaper: (wallpaper, scheme) => {
        layer.setWallpaper(wallpaper, scheme)
        sync()
      },
      setWhale: (whale) => {
        layer.setWhale(whale)
        sync()
      },
      setCritters: (critters) => {
        layer.setCritters(critters)
        sync()
      },
      setMesh: (mesh) => {
        layer.setMesh(mesh)
        sync()
      },
      setSpotlight: (spotlight) => {
        layer.setSpotlight(spotlight)
        sync()
      },
      setPress: (press) => {
        layer.setPress(press)
        sync()
      },
      setEdgeFade: (edgeFade) => {
        layer.setEdgeFade(edgeFade)
        sync()
      },
      setWallpaperBlur: (wallpaperBlur, scheme) => {
        layer.setWallpaperBlur(wallpaperBlur, scheme)
        sync()
      },
      setWallpaperFrost: (wallpaperFrost, scheme) => {
        layer.setWallpaperFrost(wallpaperFrost, scheme)
        sync()
      },
      setVideoBlur: (videoBlur, scheme) => {
        layer.setVideoBlur(videoBlur, scheme)
        sync()
      },
      setVideoBrightness: (videoBrightness, scheme) => {
        layer.setVideoBrightness(videoBrightness, scheme)
        sync()
      },
    }
  }

  // The theme's own page: an icon in the left rail, and the main column under
  // the same key. The host does the navigation, so no `selectPanel` call is
  // needed; the settings themselves stay in ONE component, mounted here and in
  // the General section.
  const PANEL_ID = 'aqua'
  // The rail reads `label` for the tooltip; binding the namespace keeps it in
  // step with the rest of the copy instead of pinning a literal here.
  const panelLabel = ctx.locale.bind(NS)
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: PANEL_ID,
    order: 20,
    label: () => panelLabel('aqua.title'),
  }, AquaPanelIcon))

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: PANEL_ID,
    store: appearanceStore,
    locale: NS,
    inject: appearanceInjected,
  }, AquaPanelPage))


}
