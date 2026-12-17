# Changelog

### 0.0.0

Added `KButton`.
Config setup.
Added `storybook`. `pnpm dev`.
Added `types` to build.
Added all needed files to build.

### 0.0.1

Imported mdi icons **(css is 6MB now)**. Should fix
Added `playwright` visual testing.
Added `KCard`.
Added `KIcon`.
Added `KCard` image fallback. JSDoc add to props. Added `onBottomClick` prop.
Added `KTitle`.
Added `KInput`
Added `KSceleton`
Added `KCardSceleton`
Added `KModal`
Added some `./utils`

### 0.0.2

Fix `kcol` style priority
Fix `h1` `h2` `h3` color

### 0.0.3

Added `KButtonList`
Changed `KButtonIcon` sizes a little
Added screenshot test for `KTitle`
Updated Screenshots

### 0.0.4

Removed `KButtonList`. Use more general `KList`
Added `KList`
Added `KTittle` `actions`
Updated `KCard` `actions` using `KList`
Updated `KAccordion`

### 0.0.5

Storybook fix
Build fix

### 0.0.6

Fixed `IconNames`
Fixed `pnpm pw:u`

### 0.0.7

Fixed `KAccordion`

### 0.0.8

mdi icons -> fontawesome
build 6MB -> 1MB

`KTitle` add `margin-bottom`
updated playwright screenshots

### 0.0.9

`KCard` and `KCardSceleton` small update

### 0.0.10

- Fixed minor bug in `KList`
- Updated playwright for `light`, `dark` themes
- Updated storybook for `light`, `dark` themse
- `KCard` actions minor update
- Updated `KInput`
  - Fixed reactivity
  - Added screenshots
  - Added props
- Added `KSelect`
- Added `KCheckbox`

### 0.0.11

`KInput` minor style update

### 0.0.12

- Added `KButton` `type` prop
- Imported `KModal`. Now you can actually use it
- Added `KModal` `style` prop

### 0.0.13

- Exported SCSS variables: `@use 'figmaclone-uikit/vars' as *;`
- Fixed `AnimationApplier` for showing

### 0.0.14

- `KInput` `required`
- `KSelect` `witdh: 100%`
- `KCheckbox` `required`

### 0.0.15

- `KInputColor`
- `KInputFile`
- `KAlert`
- `KInput` `KInputAction`

### 0.0.16

- Fixed `KInputColor` `onChange` not called after choosing a color

### 0.0.17

- `KNestedListDragAndDrop`

### 0.0.18

- `kcol` fix

### 0.0.19

- `KTable`

### 0.0.20

- `KButton` `autoFocus`
- `KTable` group actions, select, double click
- `KTitle` action item title

### 0.0.21

- `KModal` no longer flashes for a frame when mounted closed
- `KButton` `autoFocus` focuses on mount, also inside an opening `KModal`
- `KTitle` `actionsPresetStyle`

### 1.0.0

- Version release

### 1.0.1

- `--column-gap` is set on mobile too
- `KTitle` `className`, `margin-top: 1em` except first child

### 1.0.2

- `KButton` `MINI` icons 16px, smaller padding and gap on mobile
- `KTable` rows are 2 lines high, longer text is cut with the full text in the cell's `title`
- `KTable` same height on every page, the last one is filled with empty rows
- `KTableHeadItem` `style`

### 1.0.3

- `KTooltip`: on hover and keyboard focus, flips when it does not fit, multi-line text
- `KTextarea`: multi-line field, `Enter` adds a line break, optional `autoResize` up to `maxRows`

### 1.0.4

- `KTableCellContent` now accepts components
- `KModal`: `Escape` closes the open modal (only the last opened one)
- `KModal`: focuses the `autoFocus` element (`KButton`, `KInput`, `KTextarea`) on every show

### 1.0.5

- `KTooltip`: shown by a tap on touch screens, also by the first tap after a page change

### 1.0.6

- `KTooltip` `TOUCH_SHOW_MS` `3000` -> `10000`

### 1.0.7

- Build: Font Awesome is no longer inlined into `dist/index.css` (1 MB -> 22 kB). It is imported from `dist/index.js`, the app bundles the solid font as its own file
- `KIcon`: only free solid icons (`KIconNames` without brand icons, they never rendered with `fa-solid`). `pnpm icons` regenerates the names

### 1.0.8

- `KCheckbox` border color change
- Build: `react/jsx-runtime` is external, its production and development builds are no longer copied into `dist/index.js` (50.9 kB -> 41.5 kB)
- Build: ESM only, the unused UMD build (`dist/index.umd.cjs`) is gone. Package 41 kB -> 28 kB
- `vite-plugin-dts` moved to `devDependencies`: installing the uikit no longer installs TypeScript and API Extractor (153 -> 69 packages in a fresh app)
