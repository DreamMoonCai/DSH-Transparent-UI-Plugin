/**
 * SlotMap contribution for the two shell seats this plugin occupies.
 *
 * The shell's own declarations live in the host bundle (`dsh-client-ui-layout`),
 * whose published artifact ships runtime JS only — no `.d.ts`. Without a local
 * declaration the `SlotMap` interface in `@deepseek-ai/dsh-client-ui-slots`
 * contains `root` and the settings seats only, so `ctx.slots.register({ name:
 * 'main', … })` fails to type-check even though the registry accepts the name at
 * runtime.
 *
 * Shapes come from the host's own registration sites, not from guesswork:
 * - `sidebar.panellist` — root-scoped **list**. `dsh-client-ui-plugin-manager`
 *   registers into it with `{ id, order, label }`, so an entry contributes `id`,
 *   optional `order`, and a `label`, and the rail renders one icon per entry.
 * - `main` — root-scoped **keyed** slot. The same package registers
 *   `{ name: 'main', key: PANEL_ID, store, locale, inject }`, and `AppFrame`
 *   renders `renderSlot('main', {}, { entryKey: activePanelId ?? 'conversation' })`,
 *   so the key IS the panel id the rail selects.
 *
 * Keep the bare `import type` below: it is what makes `declare module` an
 * AUGMENTATION rather than a shadowing re-declaration. A shadow would drop the
 * whole real module surface and every other import in this plugin would break.
 */
import type {} from '@deepseek-ai/dsh-client-ui-slots'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface SlotMap {
    /** Sidebar panel entry list: one icon row per registered panel. */
    'sidebar.panellist': { kind: 'list'; scope: 'root' }
    /** Main column: keyed by panel id, renders the panel page for that id. */
    main: { kind: 'keyed'; scope: 'root' }
  }
}

export {}
