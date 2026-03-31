# CLAUDE.md

## Project Overview

This is a data analysis project examining animal shelter intakes and outcomes using data from [Shelter Animals Count](https://www.shelteranimalscount.org/) (SAC), covering all 50 US states. It uses the [simple-data-analysis](https://github.com/nshiab/simple-data-analysis) (SDA) library built on DuckDB and [journalism](https://github.com/nshiab/journalism) for data processing and visualization. The project was scaffolded with [setup-sda](https://github.com/nshiab/setup-sda/).

## Project Structure

- `sda/main.ts` — Main data processing script
- `sda/data/` — Raw and processed data files (gitignored)
- `sda/helpers/` — Helper modules
- `sda/output/` — Output files (charts, exports)
- `context/llm.md` — Full API reference for the SDA library

## How to Run

```bash
npm run sda        # Watch mode: re-runs sda/main.ts on save
npm run clean      # Remove cache directories
```

The project supports both Node.js (`npm run sda` uses `--experimental-strip-types`) and Deno.

## Key Libraries

- `@nshiab/simple-data-analysis` (v5.18.8) — DuckDB-based data analysis. Core classes: `SimpleDB` and `SimpleTable`.
- `@nshiab/journalism` (v2.8.1) — Journalism utilities
- `@observablehq/plot` (v0.6.17) — Charting

## SDA Usage Patterns

All SDA operations are async. The basic pattern:

```ts
import { SimpleDB } from "@nshiab/simple-data-analysis";

const sdb = new SimpleDB();
const table = sdb.newTable("name");
await table.loadData("path/to/data.csv");
// ... chain async operations ...
await sdb.done(); // Always call when finished
```

Key methods used in this project:
- `loadData` — Load CSV/JSON/Parquet files
- `cleanColumnNames` — Normalize column names to camelCase
- `addColumn(name, type, expression)` — Add computed columns via SQL expressions
- `removeColumns` — Drop columns
- `round` — Round numeric columns
- `join` / `joinGeo` — Join tables (including geospatial)
- `points(lat, lon, geom)` — Create geometry from lat/lon
- `writeData` — Export to CSV/JSON/Parquet
- `logTable` — Print table to console for debugging

For the full API reference, see `context/llm.md`.

## Data

The project works with:
- `sda/data/cleaned_data.csv` — Shelter intake/outcome counts
- `sda/data/geo.csv` — Geographic coordinates for shelters
- Computed columns include: `totalIntakes`, `totalEuthanasias`, `euthanasiaRate`, `adoptionRate`
