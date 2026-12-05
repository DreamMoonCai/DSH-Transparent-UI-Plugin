/**
 * The theme's own page in the left sidebar's panel list.
 *
 * The host owns the click behaviour: a `sidebar.panellist` registration puts an
 * icon in the rail, and a `main` registration under the SAME key is what the
 * main column swaps to when that icon is pressed. Neither half navigates on its
 * own, so there is no `layout.selectPanel` call anywhere in this plugin.
 *
 * The body is {@link AquaAppearanceRow} unchanged — it already renders the
 * master switch and every knob — so the settings have one implementation and the
 * page is only the chrome around it.
 */
import type { ReactElement } from 'react'
import css from './AquaAppearanceRow.module.css'
import { AquaAppearanceRow, type AquaAppearanceRowComponentProps } from './AquaAppearanceRow.tsx'

/**
 * Sidebar icon for the panel list.
 *
 * Drawn inline rather than imported from `@deepseek-ai/dsh-client-ui-primitives`:
 * that package is the host's own and is not a dependency of this one, so an
 * import would resolve in the monorepo and break in a bare `npm i` of the
 * published tarball.
 * @param props - the panel icon props (the rail passes the size it wants).
 * @returns the glyph.
 */
export function AquaPanelIcon({ size }: { size?: number }): ReactElement {
  const px = size ?? 16
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* A pane of glass with a highlight across its upper third. */}
      <rect
        x="1.9"
        y="2.4"
        width="12.2"
        height="11.2"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M2.6 6.1c2.2-1.15 4.3-1.7 6.4-1.7 1.9 0 3.3.42 4.3 1.26"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="10.9" cy="10.6" r="1.15" fill="currentColor" opacity="0.75" />
    </svg>
  )
}

/** Injected face the page needs from the plugin body. */
export type AquaPanelPageInjected = AquaAppearanceRowComponentProps

/**
 * Render the theme page.
 * @param props - composed slot props (injected setters + locale + store).
 * @returns the panel page.
 */
export function AquaPanelPage(props: AquaPanelPageInjected): ReactElement {
  return (
    <div className={css.panelPage}>
      <AquaAppearanceRow {...props} />
    </div>
  )
}
