# Syria Healthcare (syriahealthcare.com)

Healthcare and NGO jobs in Syria, healthcare news from original sources, and a directory of doctors, labs, hospitals and clinics — in English and Arabic. Published on GitHub Pages at https://syriahealthcare.com.

Its sister site **SyriaHC** (syriahc.com: doctors, hospitals, pharmacies, emergency numbers, online booking, the app) lives in its own repository, RamhasanSY/Syriahealthcare. This site only reads SyriaHC's public directory files; nothing here writes to SyriaHC.

## How it works

- `.github/workflows/update.yml` runs twice a day (06:17 and 18:17 UTC) and `scripts/update.py`:
  - collects news and jobs from the sources in `sources.json` into `data/news.json`, `data/jobs.json` and their RSS feeds;
  - reads the names of doctors, dentists, labs, hospitals and clinics from `https://syriahc.com/data/*.json` into `data/directory.json`. Only name, type, specialty and governorate are kept, with a link to the entry on SyriaHC (booking or lab page for verified entries). Phone numbers and addresses stay on SyriaHC. If SyriaHC cannot be read, the previous list stays.
- `.github/workflows/deploy.yml` builds the pages (`node scripts/build.mjs` → `dist/`) and publishes them after every push and every collection.
- `.github/workflows/website.yml` checks pull requests.

## Local work

```sh
python -m unittest discover -s tests -p "test_*.py"   # collector tests
node scripts/build.mjs                                # pages into dist/
python -m http.server 8000 --directory dist           # look at them
```

Pages are in `pages/` (one shared `_layout.html`), styles and the browser script in `assets/`.
