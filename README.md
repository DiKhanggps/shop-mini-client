# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.


## Storefront design and photography

The storefront uses full-width photographic campaigns and a restrained retail layout inspired by [MUJI Vietnam](https://www.muji.com.vn/vn) and [MUJI USA](https://www.muji.us/). Campaign tabs work with keyboard controls and do not advance automatically.

Product photographs are stored locally in `public/images/muji/`. The source page and original URL for each downloaded asset are recorded in `public/images/muji/sources.json`. Photographs remain the property of their original owners; their use here is for an educational storefront prototype, not a grant of commercial usage rights. Prices and stock remain the project's demo data.

`public/data/products.json` is the runtime catalogue. The optional `images` field provides alternate views for the product detail gallery. The local source catalogue in `src/data/products.json` mirrors these image references.

Product cards use a stable studio photograph in a square neutral frame. Pillowcase and beanbag reference photos come from MUJI USA; floor-chair studio photos come from the MUJI listing at Central Thailand. These illustrate demo products rather than certifying a particular regional SKU or bundle. Wine-red prices, purchase buttons and active filters share `--brand`; editorial panels use cream surfaces.
