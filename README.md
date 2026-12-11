# SRTR

A pretend PC parts shop built with React + Vite for a school assignment. Users can browse by category and search. Saving to cart and a mock purchase come later. No real transactions take place.

## Getting started

```sh
npm install
npm run dev
```

The first `npm run dev` or `npm run build` downloads the [PCPartPicker Parts Dataset](https://huggingface.co/datasets/Doshiba/pcpartpicker-parts-dataset) (about 26 MB) and generates the catalog in `public/data/`. Run `npm run catalog` to refresh it.

## Data

`scripts/build-catalog.mjs` turns the dataset (one JSON Lines file) into:

- `public/data/categories.json`: the 8 shop categories with product counts
- `public/data/featured.json`: a mix of current parts, shown on the home page
- `public/data/categories/<id>.json`: every product in a category

| Shop category    | Dataset category      |
| ---------------- | --------------------- |
| Processing Units | `cpu`                 |
| Graphics Cards   | `video-card`          |
| Motherboards     | `motherboard`         |
| Memory           | `memory`              |
| Storage          | `internal-hard-drive` |
| Power Supplies   | `power-supply`        |
| Cooling          | `cpu-cooler`          |
| Computer Cases   | `case`                |

How the script processes the data:

- **Images:** parts without a real product image are left out (about 9,650). Images load directly from PCPartPicker's and Amazon's servers.
- **Names:** many dataset names are short (a GPU is just "Gigabyte GAMING OC"), so the script adds specs such as the chip, capacity, speed, wattage and color. Listings that end up with the same name are merged into one product.
- **Prices:** about 1 in 6 parts has a real EUR price, converted to USD at 1.17. The rest get a stable made-up price estimated from their specs. About 12% of products get a "Low Price" sale price.

The dataset is MIT-licensed and was scraped from PCPartPicker. Product images belong to their owners. They are used here only for a non-commercial school project.

## Design

The UI follows the SRTR Figma file. Only the home page and the search bar's Default and Filled states are designed so far.
