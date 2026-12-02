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

## Details

### How content is selected

The collector uses public publisher feeds and employer listings. It does not use AI to invent, summarize, translate or approve records. Titles retain their original language; the interface is available in English and Arabic. IDA's own English job titles are used when supplied by the employer alongside Arabic feed titles.

News must have a valid publication date within 45 days, evidence of a Syrian location in the headline/article lead, and a healthcare headline (or an explicitly Syrian medical mission). Publisher names and WordPress footers do not count as geographic evidence. Original headlines link to the publisher; medical claims are not independently certified by this site.

Jobs come directly from SAMS recruitment, IDA vacancies, NRC's public Webcruiter listings and DRC's public careers page. A record needs a published date, an explicit unexpired closing date and a Syrian workplace. Employer-supplied dates and locations are preserved as evidence. Clinical and support roles are distinguished. SAMS uses one shared vacancy board: its individual vacancy reference is displayed so applicants can find the correct posting. Exact closing timestamps are respected when supplied; date-only deadlines are evaluated by UTC date; applicants should check the employer's original announcement for any specific local closing time.

There is no automatic LinkedIn import. LinkedIn, ReliefWeb and UOSSM vacancy pages are external discovery links. ReliefWeb's RSS endpoint returned empty HTTP 202 responses from GitHub runners; its API requires an approved app name. No blocked feeds or unapproved API credentials are used as dependencies.

### Sources and freshness

`sources.json` contains nine news integrations: the Syrian Ministry of Health, SANA Health, WHO's Syria office, the Syrian Arab Red Crescent, SAMS, UOSSM, IDA, WHO global news and UN News Health. The four employer integrations are SAMS, IDA, NRC and DRC. A working source may legitimately have no recent eligible items. Older UOSSM, IDA and Red Crescent items are not presented as fresh content.

The Ministry integration reads original titles, article links, publication dates and article leads from its public news cards. Navigation, tenders, undated campaigns and the Ministry's name never count as article evidence. SANA's adapter removes its duplicated identical RSS media namespace declaration before parsing; other malformed feeds still report errors. All new sources use the same Syria, healthcare, date and provenance checks as the existing sources.

Each record includes a source ID, original publication date, `verified_at`, and `verification_version: 2`. Legacy records without this provenance are removed even when a collection fails. Unknown dates are never guessed. Duplicates are removed by URL and matching title/location/employer.

A successful employer collection replaces that employer's previous snapshot, removing withdrawn listings. During a source outage, only previously checked, unexpired jobs remain for up to 72 hours after verification. News remains for at most 45 days from original publication. The browser independently excludes old, undated or unverified records and refreshes loaded feeds every 15 minutes. It also removes expired loaded records once per minute, rejects impossible calendar dates and future verification timestamps beyond a one-hour clock tolerance, and sorts exact deadlines by their closing time. Date-only deadlines remain open through the UTC date; exact closing times appear with a UTC label.

Browser requests time out after 15 seconds. Failed background refreshes retain eligible loaded results and display a visible warning. Refreshing filters preserves keyboard focus; unavailable local storage uses temporary bookmarks with an explicit session-only notice. Feed and individual source checks show their UTC check time.

`data/status.json` records each source's availability, checked time and accepted count. The website displays availability and clearly distinguishes an unavailable source from a reachable source with no matching items. Partial source failures generate workflow warnings; an entire unavailable news or jobs section fails the run. Valid data from reachable sources is still saved.

### ReliefWeb jobs

ReliefWeb's public RSS blocks GitHub's servers, so jobs from it only arrive through ReliefWeb's free API. Request an appname at https://apidoc.reliefweb.int/parameters#appname, then add it in GitHub under Settings → Secrets and variables → Actions → Variables as `RELIEFWEB_APPNAME`. No code change is needed.

### Personal editorial note

Edit `data/editor.json`, set `enabled` to `true`, and provide the English/Arabic title and body. An optional link may be included. The collector never overwrites your note. Keep editorial statements distinct from automated source listings.

### Job discovery

The job board supports keyword search, location and organization filters, healthcare/NGO categories, newest/deadline sorting and bookmarks saved on the visitor's device. Bookmarks require no account. Only eligible vacancies appear; a working integration with no matching Syria jobs stays visible in source status. LinkedIn searches remain clearly marked external discovery links.

### LinkedIn publishing

The public RSS feed at https://syriahealthcare.com/data/news.xml is rebuilt with each collection. It contains original headlines, publisher attribution, original article links, publication dates and stable URL identifiers. Refreshing source verification does not create a new feed item. No full article text is republished.

A Page administrator can connect LinkedIn to Zapier using its sign-in authorization, then configure RSS by Zapier (New Item in Feed) to LinkedIn (Create Company Update). Map the title and description to the post text and the item link to its article URL. Enable only new items after setup; do not bulk-publish the existing archive. Test with a draft/sample before enabling publishing. This repository does not hold a LinkedIn password or token and no LinkedIn publishing connection is currently configured. Page creation and account authorization must be completed by the account owner.

This publishing connection does not grant access to search or import LinkedIn jobs. See linkedin-setup.txt for Page copy and setup instructions.
