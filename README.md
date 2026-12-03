# My Food

A frontend-only Next.js meal journal. Explore ten photo recipes, log portions, plan meals, and compare daily or seven-day nutrition totals against editable targets. The overview starts with a sample week. Nutrition values are illustrative estimates per serving.

## Run locally

Use Node.js 22 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm test` for the nutrition calculations and `npm run build` for a production build.

The app stores the diary, planned meals, saved recipes and targets in local storage on the current browser. Planned meals contribute to intake when marked as cooked. Recipe photos are stored locally as WebP files, with small thumbnails for meal lists. Sources include Unsplash and DummyJSON. The berry overnight oats image was generated for My Food.
