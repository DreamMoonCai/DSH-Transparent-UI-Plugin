# Changelog

## Unreleased
- Animate the release of a popup. Cards glide home on a 300ms bezier and the
  popups did not: `endPress` disabled the transition and dropped the inline
  transform in one frame. Leaving a menu is the same gesture as leaving a card,
  so it now writes the neutral transform and drops the inline one after
  `SETTLE_MS`, with `isConnected` guarding a node the opener already removed.
- Stop a fast hand from cutting the release short. The release is a neutral
  transform plus a timer that removes the inline one, and two paths never
  cancelled that timer: coming back over the same pane, which raises no
  `pointerover` because the event target is the pane's own wrapper, and a second
  release inside one flight, which armed a second timer that the first one then
  gutted. Both now go through one `cancelSettle`, called from the paint that
  re-applies the press and from `easeBack` itself.
- Put the transcript's own chrome on the glass. A tool result card, the
  load-earlier pill, the attachment tiles, a deliverable's file cards and a
  question tool's answer card all sit directly on the page, so nothing above
  them supplied the material and each painted a host token as-is:
  `--dsw-alias-markdown-code-block` (bluish-50) for the details card,
  `--dsw-specific-input-major` (bluish-00) for the tiles,
  `--dsw-alias-card-fill` (neutral-50) for the deliverable, and the canvas
  colour for the answer card. The load-earlier pill had the opposite problem —
  the host fills it with `--dsw-alias-interactive-bg-hover-solid`, so it read as
  a grey capsule rather than as a plate. Each takes the frost, the highline and
  the blur; the shapes, the padding and the host's own geometry stay put.
- Put the turn trigger card on the glass. Every turn opened by a subagent report,
  a schedule or a webhook prints a card at its head, and `TurnTriggerNodeView`
  fills it with `--dsw-alias-turn-trigger-bg` (bluish-50), so 「子智能体执行失败」
  arrived as a white slab under the failed-request row. Keyed on the host's
  `data-turn-trigger`; hover and the open state follow the same re-pointed token.
- Fuse the stats band into the composer slab. The seam that switches the fused
  state on (`data-dsh-stats`) had silently stopped matching: it looked for a
  `[class*="root"]` inside the composer.dock slot, but 0.2.3 replaced that
  single-text component with a row of pills (`span[data-composer-stat]`) whose
  stylesheet has no `root` class, so the card stayed a standalone box and the
  band stayed a second plate. It now keys off the layout's own
  `data-composer-dock`, and the fused rule no longer forces `display: block` on
  the band — that was right for the single text row and stacks the pills.
- Stop painting a square plate inside the rounded menu. The slash-command list
  is a `MenuSurface` that paints itself on its own layer at `--dsw-radius-lg`,
  and its inner scroll container is the `role='listbox'` — a square box. The
  listbox rule put a 62% square fill over the rounded surface, so the fill was
  square while the shadow, which belongs to the surface, stayed round. The
  listbox rule now skips anything inside `[data-menu-material]`.
- Skin the checkbox. The host draws one with `appearance: none` on a flat white
  `--dsw-alias-bg-layer-1` square; third-party plugins use a native box with
  `accent-color`, which nothing styled at all. Both get a frosted well, a top
  highline, an inset lip, the brand ink on check and a masked tick — the tick
  is a background image because `appearance: none` removes the platform one.
  The primitive's own `<span class=mark>` is hidden so there is only one.
- Keep a ticked checkbox ticked under the pointer. The hover rule carries one
  more pseudo-class than `:checked`, so it won: hovering a ticked box repainted
  the pale wash underneath the white tick and the box went blank. The hover fill
  is scoped to `:not(:checked)` now, and a ticked box answers the pointer by
  brightening its own ring so the ink — and the tick — stay.
- Put the scroll-to-bottom pill on the glass. It floats at the composer's top
  right when the transcript stops following the tail, painted
  `--dsw-alias-button-floating-fill` (bluish-00) over
  `--dsw-elevation-panel`, so it read as a paper disc over the water. Keyed on
  the `toBottom` class stem, because the host writes no attribute here; the 34px
  circle, the pill radius and the hover transition stay the host's.
- Stop the "+" bead snapping solid under the pointer. The host writes
  `.add:not(:disabled)` at (0,1,0) and `.add:hover:not(:disabled)` at (0,3,0),
  while the skin's rule sat at (0,2,0): the resting state was frosted and the
  hover state fell back to the opaque `--dsw-alias-interactive-bg-hover-solid`
  wash. Adding `[data-dsh-inputbar]` and `button` lifts it to (0,3,1) / (0,4,1).
- Bring the send / continue / stop button into the glass. It was the one
  saturated disc on the page — `background: var(--dsw-alias-button-info-fill)`
  (#4176e6) with a white glyph. It keeps the hue as a frost-scaled tint over the
  card rather than a solid fill, takes the hue as its glyph colour so the arrow
  stays visible on a pale disc, and rides the same rules for all three glyphs.
- Give the theme a page of its own. The knobs lived only in Settings → General,
  so the skin had no surface in the app itself. There is now a `玻璃主题` entry in
  the left rail: `sidebar.panellist` for the icon and `main` under the same key
  for the page, which is the pair the host navigates between. The page mounts the
  same row component, so the settings have one implementation; the General row is
  gone rather than duplicated. `src/slot-contract.d.ts` declares those two seats
  locally because `dsh-client-ui-layout` ships runtime JS only — without it a
  `main` registration does not type-check.
- Make the page edge fade switchable. The two 13px frosted strips at the top and
  bottom read as an extra wash over the content to some eyes, so they get their
  own toggle in the 悬停效果 group instead of riding the master flag. They are DOM
  nodes, not CSS, so the flag mounts and drops them at runtime — from the mount
  path and from a live flip alike.
- Draw a platform `title` as the host's own tooltip chip. The app has two
  tooltip mechanisms and they look nothing alike: the host `Tooltip` primitive
  is a near-black chip on `--dsw-alias-tooltip-bg` with white text, while the
  platform `title` attribute is a white rectangle drawn by the OS outside the
  page's paint. `title-tips.ts` takes the string off the attribute and draws the
  chip with the primitive's own tokens and geometry, so a tip on a model picker
  and a tip on the stop button read as one control language. The attribute moves
  to `data-dsh-tip-label` rather than being dropped, so "theme off" restores the
  stock browser tip. An earlier attempt at this was reverted because the chip
  raced the platform; the attribute is now removed in the same pass that reads it
  and the observer watches `title` as an attribute.
- Stop a fullscreen page summoning the root scrollbar. The host sizes the panel
  `calc(100vw + 1px)` so a fractional device pixel ratio cannot leave a hairline
  of the column at the right edge, but the app sets `html, body, #root { height:
  100%; margin: 0 }` with no `overflow` — the root computes `visible`, which the
  browser turns into `auto`. One pixel of overflow opened a scrollbar on `<html>`
  and its lane is the flat band the screenshots showed at the far right, where the
  glass stops short. `overflow: clip` on the root while `[data-rightbar-fullscreen]`
  is set absorbs it (`clip` over `hidden`, which still permits programmatic
  scrolling); the docked panel is untouched.
- Make the fullscreen page a floating card. It reached every window edge, so it
  read as a different material from the sidebar and the workbench, which are
  inset plates. It now stands 12px in from the right and bottom edges with a
  radius on all four corners — the host rounds only the top-left, because its
  page is meant to sit flush, and on Windows 11 the window itself is rounded, so
  a square inner corner poked into the desktop. The three other corners and the
  inset are the visible half of what changed.
- Remove the horizontal scrollbar the shell could grow. The frame, the bottom
  shell row and the root are the boxes that can overflow sideways when a grid
  track comes out a pixel wide or a pane paints past its column; `overflow-x:
  clip` on the frame and the shell row removes the bar without touching the
  vertical scrolling the transcript still needs.
- Stop the document from scrolling sideways, for good. The bar belongs to the
  VIEWPORT, not to `#root`: the viewport takes `html`'s `overflow`, and while
  `html` says `visible` the browser takes `body`'s value instead — and `body` has
  children besides `#root` (the wallpaper layer, the ambient scene, the two
  edge-fade strips, the icon sprite). Any one of them a pixel wider than the
  window opened a bar there, which is why clipping `#root` and gating on a
  fullscreen attribute never helped: the reported window had no
  `data-rightbar-fullscreen` on the frame at all, and the bar appeared with the
  sidebar collapsed and no page open. `overflow-x: clip` on `html` and `body` is
  unconditional now; every real scroller keeps its own `overflow`.
  Both axes, not just the horizontal one: `overflow-x: clip` with `overflow-y`
  left at `visible` does not stay half-clipped — CSS computes the `visible` axis
  to `auto`, so the viewport keeps a vertical scroller and a pressed pane can
  still summon it, because a rotation pushes the far edge past the box by more
  than the fullscreen card's 12px margin.
- Keep the fullscreen glow inside the page. The panel hangs far to the LEFT of the
  card that hosts it — the host sizes it `calc(100vw + 1px)` inside a column a few
  hundred pixels wide — so a glow positioned against the card was handed
  `left: -434.382px` and painted its disc out in the transcript, past the plate the
  pointer was over. The overlay is appended inside the panel now, which makes
  `inset: 0` the page's own box and lets the panel's `overflow: hidden` clip the fill
  to its rounded corners.
- Take over the forge review panel's own controls. It drops a bare
  `<input type="checkbox">` with no class into a `<label>` for 「已审阅」, and the
  shared rules key off the string `checkbox` in a class name — which the host
  primitive carries and this one does not — so the box stayed a native Windows
  square. `[data-forge-diff-file]` is the section's own attribute, so it reaches
  every review box in the panel and nothing outside it.
- Put the forge file cards on the glass. Each changed file is a card painting
  `var(--forge-changes-bg)` = `--dsw-alias-bg-base`, an opaque #FFFFFF, with its
  sticky header a doubled `--dsw-alias-interactive-bg-hover` gradient on top; the
  `+12 -3` counts and the 「新文件」 badge ride on `--forge-fill`. Both tokens are
  re-pointed in the card's scope, so the plate and its badges become one
  material, and the added/deleted row tints drop to a quarter density so a diff
  row reads as a tint rather than a strip of paint.
- Fix the two hover-preview bands. The changed-files card declares
  `--changes-fill` / `--changes-hover` on itself, so re-pointing
  `--dsw-alias-card-fill` alone left its header on the resolved value; and the
  diff preview's header was addressed as a `header` element when it is a `div`,
  so that rule matched nothing.
- Stop the hover card that frames a diff preview from painting over it. The host
  nests two surfaces — `div.VPSRGW_card.VPSRGW_preview` wraps
  `div.HOHHba_preview[data-changes-hover-preview]` — and the compact hover card
  rule (94% white, dense on purpose, because that variant is a card in its own
  right) matched the outer frame too. The frame variant draws nothing now: the
  inner card is the surface. `:has([data-changes-hover-preview])` picks it out by
  what it contains rather than by the hashed class, and a dark counterpart carries
  one more compound so the dark card rule cannot repaint it.
- Let the composer shrink in a narrow window. `--dsh-chat-content-width` is
  `clamp(680px, <viewport> * .64, 880px)` — its floor is a FIXED 680px, so the
  token cannot follow a window narrower than that. The slab had a pinned `width`
  and `max-width: none`, which held it at 712px however small the window got, and
  the frame clipped the overflow. It now follows the host's own pattern —
  `width: 100%` with `max-width: min(<content width> + 32px, 100% - 24px)` — so a
  wide window caps it where it always was and a narrow one keeps the 12px a side
  the other panes use. `border-box` comes with it, since a 1px border on a `100%`
  width would otherwise overflow its parent by 2px.
- Put the ticket assistant's session cards on the same glass as the rest of
  that panel. 补丁方案 and 变更请求 are drawn by the plugin's own stylesheet
  (`.tk-cards` / `.tk-change` / `.tk-rows` / `.tk-row`), and the card carried only
  `background: var(--dsw-alias-bg-module-platform)` with an 8px radius — once the
  plate behind it was glass it read as a flat pale rectangle with no edge, no
  highline and no shadow. It now takes the secondary-glass recipe at the panel's
  14px scale, with the hairline drawn as an inset shadow so it does not eat into
  the 36px header row.

  Every one of those classes has to go through `:global()`. `tk-*` is not hashed
  — it is a literal string in the plugin's source — but it is not ours either, and
  lightningcss rewrites every bare class selector in this sheet to
  `.<hash>_<name>`. A rewritten `.tk-change` matches nothing at all.
- Give those cards back their hover. The row wash was 26% white, which on a card
  that is already white glass is a no-op — it changed nothing the eye could see.
  The host's own hover is an INK wash (`--dsw-alias-interactive-bg-hover` =
  `rgba(63, 118, 216, .08)`), and every other row in that panel uses it; these
  rows now take the same ink at 14%, which is above the threshold of noticing on
  the brighter fill. The head row had lost its hover for a different reason: the
  card's new fill sat over the host's `:where([data-session-panel-row]...)` wash
  at (0,1,0), so the head gets its own rule at the card radius.
- Stop the ticket cards hovering on rows that do nothing. `CardRow` renders a
  `div.tk-row` when it has no `onOpen` and a `button.tk-row` when it has one, and
  the wash matched both — so the branch and component rows, which are plain facts,
  lit up under the pointer. The host's own change-request card answers the
  pointer only on the row that opens something, and now so does this one.
- Glass the ticket assistant's diff viewer. It is the plugin's own markup, and
  its sheet paints the page and every file card straight from
  `--dsw-alias-bg-base` — an opaque #FFFFFF in float mode — so that panel was the
  one surface still made of paper. The page goes transparent (the glass card
  behind it is the plate), each file card takes the recipe the forge panel's
  cards use next door, and the diff tints drop to the same quarter density so a
  changed line reads as a tint rather than a strip of paint.
- Glass the filter field in both file trees. The forge panel and the ticket
  panel each draw it with the host's `Input` primitive, whose wrap is
  `background: var(--dsw-alias-bg-layer-1)` — an opaque #FFFFFF in float mode —
  so the one control in each tree was a white slab on the glass, and the
  「全部 N 个文件」 dropdown mounts a second one inside its menu. The class each
  caller passes lands on that wrap, so `searchInput` and `tk-dv-tree-input` are
  the seams; the field is a recessed well now, with the brand ring on focus.
- Declare the repository topics and package keywords. The storefront and npm
  both read them, and only `theme` was set.
- Point the package metadata at this fork. The manifest's `repository`, the lockfile's root entry and both install snippets still named `realhenrylan/DSH-Transparent-UI-Plugin`, so `dsh plugin add` from this repo followed the upstream sources instead of the tree that carries these changes. A `screenshots.json` is declared next to the manifest as well, which is what this repository's own storefront reads.

## v1.6.4
- Bring the task dock onto the glass. The section carrying `data-testid=todo-panel` sits on the same seat as the queued-message dock, directly above the composer, and the host paints its root with `var(--dsw-specific-menu)` - the menu family's 70% white, tuned to sit over arbitrary page content - plus `var(--dsw-menu-backdrop-filter)`. Over the composer's own glass that read as another pale slab stacked on the card. It takes the card material, the same lift and the same shoulders as the fused slab under it, keyed on the host's `data-testid` because the module class is build-hashed.
- Press a pane by rotation only. The press used to grow a pane by 1% on top of the rotation, and that scale is the one term that expands it in all four directions at once: independent of where the pointer is, and unclampable by the room a pane has. Growing past the pane's own box is what made an `overflow: auto` ancestor grow a scrollbar beside the card, so the growth is gone and `TILT_LIFT_BUDGET` still holds the rotation inside the frame. Custom scrollbar parts are also drawn WITH the up and down arrow buttons, which the native overlay bar never shows, so those are suppressed.
- Give the inverted labels their ink back. `--dsw-alias-bg-layer-3` is a surface token by name but five host rules read it as INK; with every layer token translucent here, the in-use tag and the broken-plugin badge read as near-black chips. Those carriers take `--dsw-alias-label-primary-inverted`, and the `body` in that selector is load-bearing against the host's own rule at (0,2,0).

- Skin the cost plugin's own buttons and fields. They read three host tokens this skin never touched — `--dsw-alias-button-elevated-fill` on every `.cm-btn` (which resolves to `#fff`), `--dsw-alias-bg-base` on `.cm-input` and the active pricing nav row — so once the sheet's layer family was clear, those were the only plates left. The trigger is the interesting one: it mounts in the conversation header's action slot, outside every dialog, so a dialog-scoped rule could not reach it; it carries the plugin's own `data-cm-display` marker. `--dsw-alias-bg-base` deliberately stays opaque in these scopes, because the plugin paints the platform's select dropdown from it through `rgb(from … / 1)` and a translucent value renders that list on black — the two rows that read it are named instead.
- Clear the statistics wrapper inside the cost sheet. Every section of that sheet was already glass and the sheet still read as white, because the plate is one level up: `.cm-stat` is the root the dialog body renders, it fills the whole interior — 945×963 in the reported screenshot — and it paints from the same alpha-flattened `rgb(from … / 1)` pair as the sections. It is cleared rather than given the card material, since the dialog already carries the glass and a second card inside it would rebuild the slab. `--cm-surface` chips are re-pointed one step down; `--cm-bg` is left alone, because the treemap draws its label fills and strokes from it.
- Bring the market's task popover onto the glass. `.nUhMVa_opPanel` is a 460px `position: absolute` card over the tab strip, filled from layer-1 with a flat 12px radius. Layer-1 is 48% white inside the market scope — which is why it read as translucent but not as glass, with the plugin cards underneath still legible as text: a wash needs a blur behind it to turn what it covers into tone. It hangs over the page, so it takes the sticky recipe at twice the blur, and the running aggregate inside stays one step denser than the panel. `opPanelTitle` shares the class stem and is excluded, or the head's span would grow a second frame.
- Bring a context injection's expanded body onto the glass. It is not a fenced code block: `ContextInjectionRow.module.css` gives its own `.body` a `background: var(--dsw-alias-markdown-code-block)`, so every `.md-code-block` rule walked past it and the plate stayed the code-block colour. The row stamps `data-context-injection-body` on exactly that div, which survives the build hash; the token is cleared inside it and the body takes the fenced block's recipe one step down, because it sits inside a disclosure and caps at 141px rather than being a card.
- Release the sheet the moment a picker opens inside it. The press guard only runs on `pointermove`, and opening a dropdown is a click — no pointer moves — so a sheet kept the transform written a moment earlier and its `position: fixed` list re-anchored to the sheet: the proxy page's mode picker landed offset from its trigger, outside the panel, after shoving the layout. The overlay keeper watches the DOM, so the transform is dropped on the insertion that mounts the list.
- Out-rank the session cost sheet's own plate. `.cm-stat-dialog` declares its fill twice, the second time as `background: rgb(from var(--dsw-alias-bg-layer-2, ...) r g b / 1)` — a relative colour whose alpha is resolved to a literal `1`, so the token re-point underneath it changed nothing and the sheet stayed a white slab. The dialog rule now carries `!important` and its own selector instead of sharing the grouped cost rule; it is portalled into the top layer, so anything of equal weight loses.
- Answer the market portal and the card alias. The market moves its dialogs and lightbox into `div[data-dsh-market-portal]`, appended to `<body>` — outside `data-dsh-market-root`, so the token re-point never reached them. Both scopes are covered now, and the card fill is declared as a literal `color-mix` instead of inheriting `--dsw-alias-settings-card-fill: var(--dsw-alias-bg-layer-2)`, which expands to an opaque pixel where it is declared.
- Give a popover the sticky recipe wherever it hangs. The archive manager's date picker was gated behind `[role='dialog']`, and its panel is not one, so the list kept the near-solid layer-1 plate it starts with — still too opaque to read as glass, and still letting the text behind it through. The recipe is keyed to the popover class stem alone.
- Bring a page that mounts in the MAIN slot onto the glass, and the modal it opens from there. `dsh-github-flow` registers the `main` slot and renders `.dsh-github-panel`, a div painting `background: var(--dsw-alias-bg-base, #fff)` over the full column; only the plugin manager and the scheduled-tasks page render `section[data-plugin-panel]`, so the floating-card rule never matched it and the tab stayed an opaque plate 鈥?in the main area and in the right-hand pane alike. The hook is the host's `data-global-panel` on `[class*='mainPanel']`, which the layout sets only while a plugin page replaces the conversation. Clearing the canvas colour there and re-pointing the layer family turns 30-odd of that plugin's surfaces into glass at once, and the page root takes the same card box the plugin manager gets. Its own `role='dialog'` modal renders inside the page rather than portalled to `body`, so none of the sheet rules reached it either; the dialog now takes the sheet material and the theme's elevation, while the scrim keeps its dim and gives up its 2px blur 鈥?a filtered ancestor re-anchors that plugin's `position: fixed` dropdowns.
- Write the popup token family on `body`, where the theme writes it, instead of on `<html>`. The theme declares `--dsw-menu-surface-fill: #fcfdfeb3`, `--dsw-menu-backdrop-filter: blur(40px) saturate(150%)`, `--dsw-specific-menu` and `--dsw-elevation-*` inside a `body{...}` block, and an inherited value never beats a declaration on the element itself, so the copies added last round on `[data-dsh-aqua]` (which is `<html>`) were shadowed by the host's own numbers on every single element. The menus therefore kept a 70% white plate over a blur that its own fill hid, which is why four rounds of selector work changed nothing about them. `[data-dsh-aqua] body` is an attribute plus a type selector and out-ranks the bare `body`; the fill is re-pointed to 62% as well, one step denser than a card, because a menu hangs over content rather than over the page.
- Re-declare the settings-card alias with a literal fill. `--dsw-alias-settings-card-fill: var(--dsw-alias-bg-layer-2)` is declared on `body`, and a `var()` in a custom property is substituted at the element that declares it 鈥?so the reference resolved against the body's own opaque layer-2 (`#fff`) and handed that flat white down to every card reading the alias, whatever the card's scope did with layer-2 afterwards. The plugin market's cards and installed rows ask for exactly this token. It now carries a literal `color-mix` on `body`.
- Stop painting a menu twice. The `Menu` primitive puts `data-menu-material="translucent"` on its surface and fills a `z-index: -1` child from the tokens above, so a wash on the surface element stacked 62% over 62% and produced an opaque plate 鈥?the opposite of the material it was supposed to add. The generic menu rule now skips any surface carrying that attribute; lists that paint themselves still take it.
- Take the blur off a card that is holding an open dropdown. `backdrop-filter` makes an element the containing block for its `position: fixed` descendants, and the proxy settings page renders `<div role='listbox' class='dshp-menu' style='position:fixed'>` inline in its own tree, placed from `getBoundingClientRect`. With the blur on the surrounding card, a viewport coordinate was resolved against the card: the list landed offset from its trigger and was then cut by the sheet's `overflow: hidden`. That is the "pushed the layout, then showed outside the window" report. `:has` is live, so the blur drops exactly while a list is open.
- Guard the press against a hand-rolled picker as well as a kit menu. `PANEL_MENU` now covers `role='listbox'`, because third-party pages write their dropdowns by hand rather than through the primitive. The sheet kept its transform while such a list was open, so the list was re-anchored to the sheet and clipped 鈥?the same trap already recorded for the sidebar's fixed guests.
- Out-rank the session cost sheet's alpha-flattened fills. Every plate in it declares its background twice, the second time as `background: rgb(from var(--dsw-alias-bg-layer-2, ...) r g b / 1)`; the `/ 1` pins the alpha inside the declaration, so re-pointing the token alone can never make those sections translucent. They are named by class stem inside `:global()` and given the card material with importance. The summary renders in both the settings sheet and a right-column pane, so both mounts are covered.
- Give a popover that hangs over rows the sticky recipe. The archive manager's date picker is `position: absolute` and fills from layer-1; making that token translucent left the preset list readable through the plate, so the calendar looked folded into the text behind it. A popover covers content rather than the page, so it takes the denser fill and a doubled blur.

- Stop blurring an inline code chip. The chip rule carried `backdrop-filter: blur(...)`, and a chip is an inline element that wraps: `code` spanning two lines is two fragments, and Chromium pulls its own painted text into the blurred region for the fragment after the break — half a line of the update notes came out smeared. The fill and the highline are the whole effect anyway, so the filter is gone rather than scoped.
- Bring the queued-message dock onto the glass. While the agent is running, the stack above the composer reads as a separate paper card: the host paints `.panel::before` with `var(--dsw-specific-menu)` — the menu family 70% white, tuned to sit over arbitrary page content, which over the composer glass reads almost solid — and rounds it at `--dsw-radius-lg` (16px) because the stock card is 16px, so the shoulders did not line up with this skin 24px slab. It takes the card material, the slab radius, and the queued file and image chips (which painted the canvas colour) join it. The hook is `data-queue-dock`, the host attribute on the dock root.

- Answer the two tokens the popup family asks for and the theme never defines. The host writes `backdrop-filter: var(--dsw-menu-backdrop-filter)` on every `Menu` material layer and on the session-stats sheet, and that token appears in neither design-platform.css nor either frontend bundle, so the declaration is invalid at computed-value time and falls back to `none`: each menu painted as a 70% white plate with no frosting at all. `--dsw-elevation-prominent` and `--dsw-elevation-panel` are missing the same way, which is why those plates had no shadow either. All three are answered once at the root, so the `Menu` primitive, the stats sheet, third-party dropdowns and anything added later inherit the fix.
- Give the popups that are not `role=menu` the same plate. The session-stats sheet is a `role=dialog` with an inline `positionAnchor` (it is a portal to body, fixed, placed by CSS anchor positioning), and third-party pickers use `role=listbox` — the proxy page mode list is one. Neither matched the menu rule, so both kept the host fill. The `position-anchor` inline style is the hook: it only appears on an anchored popup, which is what keeps the settings sheet on the sheet recipe instead of the menu one.
- Stop a sheet from being a containing block while it opens. The dialog entrance animated `translateY(8px) scale(0.985)`, and a transform makes its element a containing block for every `position: fixed` descendant for as long as it runs. The proxy page mode dropdown is fixed and lives inside the settings sheet, so opening it during those 240ms resolved its position against the sheet and rendered off the window edge. The entrance is opacity-only now, the rule the page transitions already followed, and the anchored popups are excluded from it entirely — they mount already placed, so fading them in showed a see-through frame first, which is the "transparent, then suddenly opaque" report.
- Let a popup take the geometric press without the glow. A menu or a picker is its own glass and `position: fixed`, so the cursor-driven press measures it like a card; but the glow overlay cannot go inside one. It is an absolutely positioned child of a box that scrolls (`overflow-y: auto`), so it would grow a scrollbar — the trap already recorded for the session panel — and the pane rule keyed off the spot attribute sets `position: relative`, which would tear a fixed popup out of its anchor. They carry their own marker, get the same angle and the same width budget as the cards, pivot on their own centre, and the controller still refuses the press outright when a popup hosts its own `position: fixed` guest.

- Bring the plugin market and the session cost sheet onto the glass. Both were reported as white, and neither one is hard-coded: the market paints from `--dsw-alias-bg-layer-1/2`, `--dsw-alias-bg-base` and its own `--dshm-sticky-bg`, and the cost meter fills a native `<dialog class="cm-stat-dialog">` from `--dsw-alias-bg-layer-2` with layer-1 cards inside. Those tokens resolve to flat `#fff` in float mode, so both read as paper stacked on the water while every official surface around them was glass. The fix is the workbench card one: re-point the three layer tokens in the scope each plugin mounts in, which is `data-dsh-market-root` (the market own marker on its outermost div) and `:global(dialog.cm-stat-dialog)` (a plain string class the cost meter hands to `createPortal`, not a module name). The market sticky band answers `--dshm-sticky-bg` and `--dshm-stuck-bg` too, because its first fallback is the canvas colour, and it gets a light blur so rows sliding under it stop being legible. The canvas colour itself stays untouched: `cm-input:is(select) :is(option, optgroup)` paints `rgb(from var(--dsw-alias-bg-base) r g b / 1)`, and a transparent value there turns that dropdown black.

## v1.6.3

- Answer `--dsh-surface` and `--dsh-accent` for third-party panes. DSH's theme defines neither, so a plugin writing `background: var(--dsh-surface, #1e1e24)` fell back to its own dark default — the Cursor pane came up as a near-black rectangle in light mode. The token layer now answers both: the card material for `--dsh-surface`, the brand ink for `--dsh-accent`. Nothing is forced transparent behind a plugin's back, so a pane that hard-codes a colour still looks the way its author drew it.
- Let the press paint outside its column. The press lifts one edge toward the viewer and `perspective(800px)` magnifies that side by `800 / (800 - z)`; on a card as wide as the centre column the lifted half is ~800px from the pivot, so it grows ~14px, plus ~8px from `scale(1.01)` — about 6px past the card's 16px margin. `.frame` and `.centerCol` clipped that sliver with `overflow: hidden`, so pressing from the far right lifted the left edge and the left edge vanished. The whole chain now uses `overflow: clip` with `overflow-clip-margin: 32px`, which moves the paint boundary without creating a scroll container — no scrollbar appears or disappears, nothing reflows.
- Lift the boundary one level further up. `#root` fills the window and clips at its own box, so a transformed pane that cleared the columns still met it and the same sliver was cut. It takes the margin too. `#root` is an id selector, and the build's CSS-module transform rewrites bare id selectors exactly like classes — `#root` compiled to `#_4y1oNG_root`, an id no document carries, so the rule matched nothing. It now goes through `:global()`, and a test walks every id selector in the file to keep it that way. `html`/`body` are deliberately left alone: a clip margin on the root viewport is ignored, so the margin there would be dead weight and the window edge stays the one boundary that cannot move.
- Turn the history rail's preview card into glass. Hovering a tick in `TurnNavigator` opens a `role='tooltip'` card that the tooltip rule used to claim, so it kept its own `--dsw-alias-bg-layer-1` fill — flat `#FFFFFF` in float mode — and landed as a solid white plate over the transcript. It now carries the card material at 1.4× blur. The hook is the inline `--turn-preview-center` the component writes to place it; the class is a module hash that moves every release, and `role='tooltip'` alone would also catch the chrome chips the rule above protects.
- Give the glow overlay its own box back. It is `position: absolute; inset: 0`, which should make it fill the pane — but main panels lay their children out with `.page > * { flex: none; width: 100%; max-width: 960px }`, and the overlay IS such a child. The pinned `width` beats the `right: 0` that `inset` writes, so the overlay stopped at 960px while the pane ran the full window: the radial ended on a straight line down the middle, and past that line the cursor's centre fell outside the element entirely, so the right half of a wide pane never lit at all. The overlay now takes `width: auto; max-width: none` and covers the pane. The radius stays 180px — enlarging it was the wrong lever and changed nothing past that edge.
- Keep the press inside the room a pane has. `rotate ±1°` pushes the far half of a pane out by `halfWidth * sin(angle)` and `scale(1.01)` adds `halfWidth * 0.01`, so the travel grows with the pane's own width: a card moves a few pixels, and a pane as wide as the window throws its edge tens of pixels outward, past its margin and into the frame's clip, which cut it as a straight edge — pressing from the far right lifted the left edge, and that was the edge that vanished. The angle and the scale now share one budget, so a card keeps its full gesture and a wide pane gets the same one at the magnitude its own geometry can hold. `#root` also takes the clip margin; `html`/`body` are left alone because a margin on the root viewport is ignored.
- Skin the inline code chip. Every `` `like this` `` in the transcript is `:not(pre) > code`, and the renderer paints it `--dsw-alias-markdown-inline-code` (`neutral-50`, an opaque warm grey) with a `.5px` hairline — a small grey ticket stuck to the glass. It keeps its shape and 5px rhythm and takes the frost family instead. The prefix carries both root attributes on purpose: the host's own `:not(pre) > code` lives under a class, so a single-attribute prefix would tie on specificity and lose, and the grey plate would stay.
- Give the tool call's 查看 pill the frost. Every tool call that can be opened in the trace renders one small capsule at its foot, and the host draws it as a real surface: `border: .5px solid var(--dsw-alias-border-l3)` on `background: var(--dsw-alias-bg-base)` — the canvas colour, opaque `#F4F8FD`. Inside a 999px pill at 11px that read as a chip of paper on the glass. It takes the secondary-glass fill, a top highline and a hairline in the page's ink, and lifts under the pointer; the shape, the padding, the hover-reveal opacity and the focus ring stay the host's. The seam is the class stem (`*_inspectButton`, one hashed variant per package) — the two sibling `*_inspect` classes are a 24px borderless icon button and a link-styled label, so a fill on either would change their shape rather than their material.
- Polish the Cursor child-agent panel past its own inline styles. Answering `--dsh-surface` stopped it being a black rectangle, but it still hard-coded a 12px radius, a grey hairline and a heavy black shadow, all inline, so only `!important` reaches them. It now takes the sheet's 20px corner, a top highline inside the frame, a hairline in the page's ink instead of grey, and a shadow in the page's ink instead of pure black. The hook is the inline `background: var(--dsh-surface, …)` that only this panel writes.
- Give the history timeline the same glass as the other three panels. `@deepseek-ai/dsh-timeline` paints its board from `--dsw-alias-bg-base`, the canvas colour this theme resolves to an opaque `#F4F8FD`, so the fourth main panel stayed a paper sheet. Its stylesheet keeps plain class names (it is a package stylesheet, not a CSS module), so the root is reachable through `:global(.dsh-timeline)`; the scope re-points the canvas colour and the two surface layers, and the board's blocks keep a fill one step up from the card because they are drawn as a `color-mix` against that canvas colour and would otherwise vanish.
- Size the glow overlay from the stylesheet when the pane is its own glass. The overlay's inline box was a second copy of a measurement the browser already holds; taken once at hover start it can go stale, and a stale box leaves the overlay too small so the radial fill ends on a straight edge partway across the pane. Panes whose glass is a union (the fused composer) or a child (a fullscreen workbench panel) still get the measured numbers; the rest let `inset: 0` follow every reflow.

- Clock the fullscreen surface to the slide it rides on, close it when the panel closes, and follow the corner Windows rounds. A collapsed fullscreen panel stays mounted: the host hides its docked cells and slides them out, but the panel box itself stays at `100vw`. Every rule added for that presentation was keyed off the attribute that never goes away, so the glass kept painting after the panel was put away and left a full-viewport frosted sheet over the page. All of them now also require `data-sidebar-right-open`, and a test walks every `[data-sidebar-right-panel='fullscreen']` rule in this sheet to keep it that way. The same rule set takes the top-left corner from `--dsh-windows-content-radius`: on Windows the host keeps the page clear of the caption controls with `max-width: calc(100vw - var(--dsh-windows-sidebar-width))` and rounds only the first docked pane inside the panel, while the panel itself is a plain rectangle — so the glass squared that corner off and left a wedge outside the pane's curve.

- Turn the block cards a tool call prints into glass. DiffBlock, ReadBlock and the terminal block share one card class that fills `--dsw-alias-markdown-code-block` (`#F0F5FB` light / `#0D141F` dark), and its header strip repeats that fill through `--dsl-code-block-background`; the diff rows add `#e6f4e7` / `#fce6e2`. A fenced code block had already been skinned, but that rule is keyed off `md-code-block`, which these cards never carry, so an expanded tool call stayed a pale slab. The markers are the primitive's own `data-diff`, `data-read` and `data-terminal` attributes on the card root. The fills are cleared in that scope and the two diff tints stay at a sixth of their density, because a green/red pair is what makes a comparison readable.
- Let the workbench panel out of the card when it goes fullscreen. The host widens it to `calc(100vw + 1px)` and grows it leftward, relying on its own `.rightbarCol { overflow: visible }`; this card clips, insets and isolates, so the widened panel was cut back to the card and its dock layer was trapped in the card's stacking context — the tab's content had switched while the surface had not. The card now steps aside while a fullscreen panel is mounted, and the panel paints its own ground.
- Sort the fullscreen page above the conversation, and give it the whole viewport to answer the pointer. The host ranks that presentation with `--dsh-dockkit-dock-layer: 40` on the docked cell inside the panel; the card has to keep `isolation: isolate` because its glow is a `z-index: -1` child, so the rank never reaches the frame and the card is what outranks the conversation — it takes `z-index: 41`, above the header and composer cards' 8. The panel keeps the glass: with the order right, the conversation is behind a blur rather than legible through it. The spotlight also measures the panel instead of the card while one is mounted: the card is only as wide as the column track, so the glow and the press reached the right-hand strip and stopped at the sidebar.
- Turn the diff preview that opens over the transcript into glass. Hovering a file row in the "edited N files" card opens the host's `HoverCard` in its preview variant: a one-file comparison, `position: fixed`, sized from the card. It painted itself with `--dsw-alias-bg-layer-1` — flat `#FFFFFF` in float mode — over rows tinted `#e6f4e7` / `#fce6e2`, so it landed as a solid white plate with pastel stripes. The plate now carries the secondary-glass recipe and clears that token, and the row tints stay at a quarter of their density: a green/red pair is what makes a comparison readable, so a neutral row would remove the information rather than the slab. Keyed off `data-changes-hover-preview`, the deliverables component's own attribute.
- Skin the generic hover card. The same primitive in its compact and media variants paints `--dsw-alias-hovercard-bg`, which the host points at a solid near-black in both schemes, so every timestamp, file-name and picture preview was an opaque dark plate. Its copy is written for that plate too — `--dsw-alias-hovercard-label-primary` is white — so the card re-points the three label tokens to the skin's ink, and the fill is dense enough that the row underneath stops reading through it. The hook is the inline `--dsh-hover-preview-fade` the primitive writes on every variant — its own class name is just `card`, which a substring would match half the page with. That rule is placed before the diff preview's, because both match the preview element at the same specificity.
- Turn a code block in the transcript into a pane of the glass. The renderer stacks three opaque fills on it: the block itself paints `--dsw-alias-markdown-code-block` (`#F0F5FB` light / `#0D141F` dark), its `<pre>` repeats that fill, and the shiki `<code>` carries the same token again as an inline `background`; the banner wrap on top adds `--dsw-alias-bg-base`, the canvas colour. Together that was a solid pale slab in the middle of the conversation. The block now clears both tokens in its own scope and carries the secondary-glass recipe — translucent fill, a top highline, a hairline, a 16px corner and a light blur — while the shiki layer gives up its inline paint with `!important`, which is the only thing that reaches an inline style. The banner stays one notch brighter than the body so the copy row still separates.
- Let a third-party pane inside the workbench card show the glass. `dsh-github-flow` paints its root with `background: var(--dsw-alias-bg-base)` — the canvas colour, which this skin resolves to an opaque `#F4F8FD` and `#0C121B` — so the whole tab landed as one plate filling the card, with its own white cards stacked on top of that. Nothing in that plugin is hard-coded; it consumes our tokens, and the token is simply opaque. The workbench pane scope now clears it and turns the four surface layers translucent, which fixes every pane mounted there and every future plugin that reaches for the canvas colour to mean "paint the page". Ink and hairlines keep their own tokens.
- Turn the terminal pane into an inset screen instead of a sheet of paper. Its screen is painted `background: var(--dsw-alias-bg-base)` — the canvas colour, which this theme resolves to an opaque `#F4F8FD` in light and `#0C121B` in dark. Full-bleed, that was the one surface in the column that never showed the water. The screen now takes an opaque tint one step deeper than the card, with a 14px corner, a top highline and a hairline, so it reads as a display set into the glass. It has to stay opaque: the pane feeds xterm its theme background from the screen's computed colour, and the host builds xterm with the default `allowTransparency: false` — under that option a translucent colour composites onto black, so a `color-mix` fill turned the whole terminal into a black rectangle. xterm also writes the resolved value onto `.xterm-viewport` as an inline style, so that layer gives up its paint with `!important`. Both `xterm` class names arrive through `:global()`, because the CSS-module transform rewrites every bare class selector in this file into `<hash>_<local>` and a rewritten `.xterm` matches nothing.
- Turn the guide tab — the start page inside the right column — into glass. Its capsules are painted `background: var(--dsw-alias-bg-layer-1)`, which in float mode is an opaque `#FFFFFF`, so six white cards were stacked on a glass pane; they now take the secondary-glass recipe (translucent fill, top highline, hairline, a lift under the pointer). Its compass reads `--dsw-specific-guide-hero`, which the host points at `--dsw-static-neutral-200` — a watermark tuned for a solid sheet, invisible on pale glass; it now draws on the pane's own ink at a watermark alpha.
- Make the pinned header inside an expanded "think" row a pane of the glass. The host keeps the collapse toggle reachable while the reasoning body scrolls, so it pins the disclosure header and paints it with `background: var(--dsw-alias-bg-base)` — the canvas colour, which this skin resolves to an opaque `#F4F8FD`. Over a pane that landed as a paper strip with the card's rounded edge cut across it. The band now takes the card material at twice the blur, so reasoning text sliding underneath stops being legible.

## v1.6.1

- Let the environment card's glass reach its own right edge. The host reserves a lane for its scrollbar with `border-right: 2px solid transparent` and `padding-right: calc(8px - 2px - scrollbar-width)` under `scrollbar-gutter: stable`; an `inset` ring is painted against the padding box, so that transparent border left a bare column down the right side. The border is gone and the same 2px sits in the padding now, so the ring lands where the eye expects and the scrollbar keeps its lane.
- Make the glow overlay fill the pane it belongs to. It is `position: absolute; inset: 0`, so it resolves against the padding box, but it was sized from `clientWidth`/`clientHeight` — which exclude both the border and a reserved scrollbar gutter. On the environment card that left the glow short down the right side. The overlay now measures the padding box (border box minus border widths), so it covers the lane as well.
- Keep a hover tooltip readable. The tooltip's own class is `hxWHXa_bubble`, so the chat-bubble rule matched it and gave the tip a 42% white fill, while its label keeps the host's `--dsw-alias-tooltip-label` — white in both schemes. White on white left every tooltip blank. The bubble recipe now excludes `[role='tooltip']`, and the tip keeps its own dark surface with the frost family's shadow.
- Give a checked switch a track its thumb can be seen against. The host paints the track with the brand colour, which this skin sets to the brand ink, so a white thumb on a near-white track vanished in dark mode. The track now uses the button fill.
- Release the pressed pane and its lifted titlebar buttons in the same frame, and key those buttons per pane rather than per session. The settle timer used to drop the inline transform while the transition was still running, which left a computed transform on the card for another 300ms; a button restored inside that window was re-anchored to the card's corner and flashed. A fast in-and-out could also leave a button behind a transform it never left.
- Stop the pane rule from re-positioning a dialog. The stats popover is `role='dialog'` with `position: fixed` and CSS anchor positioning, so the generic pane rule's `position: relative` dropped it out of its anchor and it laid out at the end of the document instead of under its pill.

## v1.6.0

- Let the sidebar card tilt with the others. Its two `position: fixed` titlebar buttons are lifted to `<body>` for the duration of a press, so they keep resolving against the viewport while the card rotates, and are put back at their original slot afterwards.
- Skin the shared segmented tabs. Both host implementations are covered — the plugin manager's installed / marketplace pair and the model page's provider switch — with one neutral track, a hairline and a light blur, plus a sliding indicator that reads as a raised pane. A plain `role='tablist'` row of buttons is excluded by requiring the sliding child.
- Soften the second-level surface in one place. `--dsw-alias-bg-module-platform` is the host's second-level glass across 85 rules in 46 files; it is translucent now, and `--dsw-specific-menu` follows, so popovers, the queue dock, the todo panel, the goal bar and the forge change rows stop being white slabs.
- Bring the edited-files card into the glass, including its header band and icon tile, both re-pointed in the card's own scope.
- Give a main-area panel the glow and the press instead of the toolbar inside it. The header seam no longer matches a panel's own `<header>`, and the panel page root is stamped in its own right.
- Make the scrollbars a pane of the glass: neutral ink instead of the brand blue, a specular sweep down the thumb, and a groove that only appears under the pointer. The lane width stays the host's 5px because other surfaces derive their padding from it.
- Give the panels inside a sheet their own layer of glass. Re-pointing the tokens made them translucent, but a translucent wash is not glass: they now carry a blur, a top highline and a hairline, and a card that answers the pointer lifts on hover.
- Cut the settings sheet's contents from its own material. The rows inside it paint solid surface tokens — a selected nav row uses `--dsw-alias-bg-layer-1`, a segmented control sits on `--dsw-alias-bg-module-platform`, an input on `--dsw-alias-bg-layer-3` — and in float mode those resolve to flat hex values, so every row landed as an opaque plate on top of the glass. The sheet now re-points those five tokens to `color-mix` values scaled by the frost knob in its own scope. Ink and hairlines keep their own tokens.
- Turn the workbench's active tab chip into glass. The tab strip sits inside the frosted card, but the active chip was a flat opaque slab — the kit paints it with `background: var(--dsw-alias-markdown-tag)`, which resolves to `rgb(241, 243, 245)` in light mode and the bluish-850 neutral in dark, so it read as a grey sticker on top of the glass. The chip now takes the card's own recipe through `color-mix` and the frost knob, draws its own hairline, and frosts what is behind it. Keyed off `role='tab'`, `aria-selected` and the stable `data-dockkit-strip` attribute, so a module rename cannot strand it.
- Give the settings sheet and the image viewer the same glow and press as the cards. Both are `role='dialog'` portals on `<body>` and were already glass, but neither was stamped as a spotlight pane, so the effects stopped at their edge. The dialog's glass moves onto `::before` so the z-index -1 glow can show through it. The viewer's backdrop is excluded from every fill and blur rule: it is the full-viewport dim, and painting the sheet fill on it washed the whole window. The picture inside it is stamped instead, and a replaced element is skipped by the glow overlay because an `<img>` renders no children.
- Two dialog shapes stay still: one that covers the viewport, and one that opens its own `position: fixed` menu (a live transform would re-anchor that menu).
- Skin native `<select>` dropdowns. The popup is drawn by the browser outside the page's own layers, so no rule could reach it and opening a route picker dropped a solid white sheet with square corners onto the glass. `appearance: base-select` now renders the picker in the page, which exposes `::picker(select)`, `option` and `::checkmark` to the same frosted recipe as the other floating surfaces. Guarded by `@supports`, so a browser without customizable selects keeps the stock control.
- Give the picker and every other plugin's popup the same press as the panes. The picker rises from 0.96 on open and its highlighted row sinks a hair; `role='menu'` command lists, `role='listbox'` model pickers and popper cards tighten their shadow under the pointer. All of it rides the panes' 300ms clock and the one press switch.

## v1.5.1

- Add the right workbench card to the spotlight panes: the cursor glow and the hover press now reach it, matching the sidebar, the header and the composer. The card had a glass surface but was never stamped with the `data-dsh-aqua-spot` seam the two effects key off, so it stayed inert while every other pane answered the pointer.
- The card stands still while a dockkit pane is torn out of it: that pane is `position: fixed` and lives inside the card, so a live transform would re-anchor it, the same reason the sidebar never tilts.
- Move the workbench glass onto `::before`, like the sidebar and the composer. A `backdrop-filter` on the card made it the backdrop root of its own contents and the containing block of the floated pane.
- Inset the workbench card 12px on all four sides (it had 8px top and no left margin), and inset the docked pane 10/12px inside it. The pane is an absolutely positioned canvas pinned to the column track with an inline pixel width, so its tab strip and scroll body sat flush against the glass edge while the sidebar and header kept their padding.
- Drop the kit's `border-left` on the first docked column. It separates columns in the stock layout; inside the inset card there is nothing to its left but the card border, so the hairline landed inside the glass and read as an extra column.
- Stop the composer hover press from shoving the transcript column upward. The press scales its pane by 1.01, and the composer slab is as wide as the content column, so its right edge painted ~5px past the transcript scrollport. A transform counts toward the scrollable overflow region, so the stock `overflow-y: auto` grew a horizontal scrollbar; the bar took ~5px off `clientHeight`, and since the slab is laid against the container's bottom edge the whole column jumped up 5px in a single frame. That is a layout change, which no CSS transition can interpolate. The scrollport now sets `overflow-x: clip`, so the axis cannot scroll and the height never changes. The press itself is untouched: scale, rotation, glow and the recess all stay.
- Soften the hover press: the transform transition runs 300ms on a symmetric `cubic-bezier(0.4, 0, 0.2, 1)` instead of 100ms `ease-out`, so the press-in and the eased return both settle. `SETTLE_MS` moves to 360ms so the inline transform is not dropped mid-flight.

## v1.5.0

- Adapt to DSH 0.2.2-rc.1: require `>=0.2.2-rc.1 <0.3.0-0`, move Cordis to 4.1.0, and build against the 0.2.2-rc.1 client packages.
- Register the Glass theme row at order 11.5 so the redesigned General section shows it directly under Font size and above the transcript-view rows; match the host's 16px row rhythm, 0.5px hairline, and right-aligned master switch.
- Give DSH 0.2.2's new right workbench (`[data-rightbar-col]`) the same floating glass card as the sidebar; the old `detailsCol` seam never matched stock DSH.
- Fix the scheme delete button color: `--dsw-alias-label-error` does not exist in the host themes, so use `--dsw-alias-state-error-primary`.
- Rename the project and package to Driftglass (`dsh-driftglass`); the loader id, activation patch id, invariant strings, tests, installer, and READMEs follow, while the internal Aqua storage keys, document attributes, and CSS module names stay for compatibility with existing settings.
- Widen `engines.dsh` from a single tested release to a SemVer range per the packaging guide, so later 0.2.x releases and 0.3.0 stay installable; the manifest test now probes the range anchor-by-anchor and rejects 0.3.0 prereleases under naive SemVer implementations too.
- Track `main` in the GitHub install reference so the renamed package installs from the repository; the READMEs explain how to pin a tag or commit when a frozen build is preferred.
- Lock the client bundle's externalized-module surface with a manifest test: the built factory may ask the page loader only for `react`, `react/jsx-runtime`, and `@deepseek-ai/dsh-client-store` (the exact set official entries rely on); a guard also freezes the four reviewed inject edges so a non-entry package can never join the graph.
- Set the whole UI in a serif CJK face: body copy, headings, the conversation tree, settings and markdown code blocks now share one CJK serif stack (Noto Serif SC, then Songti SC/STSong, SimSun); Latin/digits keep Space Grotesk and code blocks keep the host monospace.
- Improve checked switch contrast: use the theme's blue action color for the track so the white thumb stays visible in dark and light appearances.
- Match the plugin manager page to the scheduled tasks page: the plugins panel now floats as the same frosted card (20px corners, hairline border, soft shadow, backdrop blur) while keeping its own scroll container and a stable scrollbar gutter. Its title rows also sit directly on that card instead of picking up the session-header card as a second, detached bar — the flatten rule now matches the real markup (`pageBody > sticky pageBar > header`, not a header directly under the section), and DSH's sticky title band stays clear at the top instead of painting an opaque canvas-colored strip inside the card; once rows slide underneath, the band frosts with the card material at twice the card blur.
- Keep the Windows titlebar chrome on screen: the sidebar's glass moved onto a pseudo-element — a `backdrop-filter` on the column made it the containing block of the titlebar's fixed controls, so the collapse/expand toggle rendered inside the card and then vanished, clipped away once the column collapsed to a 0px track.
- Stop the hover tilt on the sidebar column so its fixed guests (the titlebar controls and the settings overlay) always anchor to the window; the cursor glow still applies.
- Separate light and dark wallpapers: each scheme keeps its own wallpaper (image or video) with its own blur/frost/brightness knobs, and switching Appearance swaps the backdrop live; a scheme without a wallpaper falls back to the fluid board, and the existing wallpaper is seeded into both schemes once, so nothing changes visually until you set them apart.
- Cursor glow: white specular highlight instead of the hue-tinted cyan; the 色调/hue slider now recolors the fluid water only.
- Rewrite the README in English and Chinese around the current fork: custom diagrams for the two modes, the three floating panels, and the per-scheme wallpaper studio, plus fresh WebP screenshots.

## v1.4.2

- Clamp restored color-depth values to the supported range.
- Keep Windows transcript text below the floating header and title bar.
- Synchronize controls, numeric settings, and mesh effects between windows.
- Allow choosing a different video when the previous file is already authorized.
- Ignore video wallpaper loads that finish after the theme or background has changed.
- Restore video wallpaper playback after switching to the fluid background and back.
- Preserve the video format when wallpaper storage falls back to a data URL.
- Fall back to the standard video file picker if the native picker is unavailable, while respecting cancellation.
- Restore the fluid background after the selected wallpaper is deleted.

## v1.4.1

- Fix the opaque desktop center column hiding the fluid or wallpaper backdrop on DSH 0.2.1-rc.5; add regression coverage for Windows and macOS layouts.

## v1.4.0

- Adapt the theme and its settings controls to DSH 0.2.1-rc.5; keep the master switch in General settings after the old plugin-card slot was removed.
- Give the GitHub installation its own package identity and include its activation patch.
- Replace the obsolete machine-specific build and install scripts; retire the publisher that targeted the original npm package.
- Make the standalone client build reproducible across clean checkouts.
- Add regression coverage for DSH 0.2.1-rc.5 installation and the theme switch.

## v1.3.0

- 视频壁纸全面升级：浏览器原生解码、无进度条、循环播放、铺满裁剪，窗口缩放实时自适应
- 视频壁纸「记住文件授权」：选一次即可（File System Access，刷新自动读取原文件、改动即时生效、不占额外存储；非 Chromium 自动退回数据库存储）
- 视频壁纸自动柔光罩 + 聊天气泡实底，保证文字在视频上清晰可读
- 视频壁纸新增「模糊度」「亮度」两个滑杆（含提醒文案）
- 发送栏与数据栏共用一块玻璃：单一背景/模糊/边框/投影，分界线精确落在左右圆角弯曲处，两片玻璃不再出现模糊度/清晰度不一致
- 数据栏文字、发送栏占位符改中性色（深色模式近白、浅色模式深灰），去除蓝色调
- 玻璃卡片平板化：去掉卡片底部黑色渐变，视觉更干净

## v1.2.1

- 鼠标辉光颜色跟随「色调」设置（与流体晕染色共用色相基准），不再默认泛蓝

## v1.2.0

- 新增「悬停下压」：官网卡片同款 3D 倾斜（哪边鼠标哪边下压、透视 800px + 微放大 1.01、0.1s 过渡），顶栏/侧边栏/发送框+数据栏/轨迹窗统一配方，轨迹窗幅度减半，设置里可开关
- 新增「鼠标辉光」：跟随光标的荧光青光晕，位于玻璃之下从磨砂中透出，不遮内容
- 设置页玻璃化：50px 磨砂、深浅色区分、兼容模式生效；打开设置即时弹出不再卡顿
- 设置分组优化：环境装饰（粒子鲸鱼/小鱼/网状交互）与悬停效果（鼠标辉光/悬停下压）分组，子标题放大加粗
- 背景新增「色调」「颜色深浅」双滑条：全程无极调节；0°/360° 锚定蓝色、默认 320° 青蓝；深浅 0 端直落纯黑（深色）/深浓原色（浅色），100 端浅淡粉彩
- 兼容模式修复：注入层不再顶歪顶栏/新建会话按钮/发送栏
- 浅色模式聊天文字微投影 + 1px 光晕
- 出厂默认：模糊 20 / 磨砂 7 / 色调 320 / 深浅 25 / 亮度 50，全部开关默认开启

## v1.1.2

- 新增「小鱼」开关（背景游动的小鱼/气泡，位于粒子鲸鱼开关右侧）
- 壁纸新增「删除」按钮（清除已选壁纸）

## v1.1.1

- 侧边栏收起状态悬浮玻璃，收起带渐隐动画
- 页面顶部/底部渐变模糊带（浅色泛白、深色泛黑）
- 漂浮玻璃投影加深
- 新建会话按钮透明玻璃，磨砂度跟随磨砂旋钮 +20
- 统计行与发送框分界线更清晰
- 设置页不再被顶栏遮挡；展开时 Harness 铭牌实时就位
- 设置文案简化

## v1.1.0

- 新增「粒子鲸鱼」：deepseek.com/harness 同款（官网粒子引擎 2D 移植），显示在聊天主区域正中央（不含侧边栏），深色模式白粒子、浅色模式灰粒子，设置里有开关可关
- 深色模式侧边栏铭牌换成官网同款「Harness」光泽药丸（135° 渐变描边 + 柔光 + 黑底白字），浅色模式保持原版铭牌
- 页面顶部/底部新增 5px 渐变模糊带，悬浮在聊天内容上层，内容滚到边缘渐入模糊；浅色模式微泛白、深色模式微泛黑
- 「漂浮玻璃」更名「云母效果」

## v1.0.8

- 通用设置里的玻璃主题控件去掉独立标题，直接跟在「外观」下方；插件页总开关关闭时，通用设置里的整块调节自动隐藏，打开开关即恢复
- 「选择图片」旁新增提示：浅色壁纸用浅色模式，深色壁纸用深色模式⚠️
- 设置排版统一：壁纸行改为「标签 + 控件」结构，模式/亮度/壁纸三条说明文字全部与所解释的控件列对齐

## v1.0.7

- 背景亮度自动跟随深浅模式：**深色模式只能在 0–50 调节**（压暗，50 原样），**浅色模式只能在 50–100 调节**（提亮，50 原样）；「跟随系统」按实际解析出的深浅色自动切换，旋钮范围与提示文字实时翻转，另一侧的旧值自动失效不干扰

## v1.0.6

- 设置重新布局：总开关留在「插件」页（卡片形状与其他插件一致），其余全部调节（模式/模糊度/磨砂度/流体颜色/背景亮度/背景/壁纸）移到**通用设置 → 外观**的正下方；主题未开启时该行会变暗并提示开关位置

## v1.0.5

- 修复「背景亮度」0–50 无效的问题：黑色遮罩原来画在流体/壁纸**下面**被盖住，现与白色遮罩合并到同一顶层（`::after`），0 = 死黑、100 = 死白、50 = 透明全部生效

## v1.0.4

- 新增「背景亮度」调节（0 = 纯黑、50 = 透明、100 = 纯白），漂浮/兼容两种模式都可用

## v1.0.3

- 安装器改为**优先 zip 下载**（普通 HTTP 更快更稳），git clone 只作后备——git 连 GitHub 不稳时不再白等十几秒

## v1.0.2

- 安装脚本默认安装**最新发布版**（通过 GitHub API 解析，可 `-Version 'v1.0.1'` 指定版本或 `-Version 'main'` 跟随开发分支）
- 修复安装脚本在 Windows PowerShell 下中文提示乱码（UTF-8 BOM）

## v1.0.1

- 兼容模式新增「背景流体颜色」调节入口（颜色旋钮在两种模式下都可用）
- 介绍补充兼容模式（双模式）说明

## v1.0.0

首个正式版本：可开关的玻璃主题，双模式 + 高自由度自定义。

- **漂浮玻璃模式**：顶栏、侧边栏、发送框、统计行、轨迹视图变成悬浮玻璃卡片，聊天区在流体上滑动
- **兼容模式**：保持原版排版一字不动，只把材质换成通用玻璃——按角色和类名子串命中菜单/卡片/气泡/下拉/提示等保守表面，其他插件的界面同样自动玻璃化
- **可调旋钮**（无极滑块 + 数值框）：玻璃模糊度、磨砂度、背景流体颜色
- **背景**：流体板或自定义壁纸（铺满页面、比例不变），壁纸单独可调模糊度/磨砂度，图片自动压缩后本地保存
- 深色玻璃改中性冷灰，磨砂度拉满不再泛蓝；发送栏正确模糊背后的内容
- 问候语等文案功能独立，不在本主题内
- 一键安装 `install.ps1`（按版本号安装，无 git 时自动退回 zip 下载）
