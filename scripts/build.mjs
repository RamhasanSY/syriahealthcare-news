import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));

// syriahealthcare.com, Syria Healthcare: healthcare and NGO jobs, healthcare news, and a list of the doctors, labs,
// hospitals and clinics of SyriaHC's directory (syriahc.com), each linking there. Published on GitHub Pages.
// Its sister site syriahc.com (doctors, hospitals, pharmacies, booking) lives in its own repository.
const NEWS = 'https://syriahealthcare.com/', HC = 'https://syriahc.com/';

const page = (name, label, title, description, options = {}) => ({name, nav: true, label, title, description, ...options});
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const menuLink = (href, label) => `<a href="${href}" data-en="${escape(label[0])}" data-ar="${escape(label[1])}">${escape(label[0])}</a>`;
const brand = ['Syria Healthcare', 'الرعاية الصحية في سوريا'];

const site = {
  url: NEWS, key: 'syriahealthcare', brand, themeColor: '#173e36', faviconVersion: 2,
  wordmark: '<span class="wordmark-en">Syria Healthcare<span>.</span></span><span class="wordmark-ar" lang="ar">الرعاية الصحية في سوريا</span>',
  footerWordmark: 'Syria Healthcare<span>.</span>',
  ogAlt: 'Syria Healthcare: healthcare and humanitarian opportunities in Syria, with a jasmine and courtyard arch logo.',
  utility: '<span data-en="An independent window into Syria’s health &amp; humanitarian sector" data-ar="نافذة مستقلة على القطاع الصحي والإنساني في سوريا">An independent window into Syria’s health &amp; humanitarian sector</span><a href="about.html#sources"><span class="dot"></span><span data-en="Checked twice daily" data-ar="تُفحص المصادر مرتين يومياً">Checked twice daily</span></a>',
  elsewhere: menuLink(HC, ['Doctors & hospitals ↗', 'الأطباء والمشافي ↖']),
  feeds: `<link rel="alternate" type="application/rss+xml" title="Syria Healthcare news" href="${NEWS}data/news.xml">
  <link rel="alternate" type="application/rss+xml" title="Syria Healthcare jobs" href="${NEWS}data/jobs.xml">`,
  offlineNote: ['This page has not been saved on your phone yet. Every page you opened before still works without internet:',
    'لم تُحفظ هذه الصفحة على هاتفك بعد. كل صفحة فتحتها سابقاً تعمل دون إنترنت:'],
  files: ['sources.json', 'assets', 'manifest.webmanifest'],
  data: ['news.json', 'jobs.json', 'news.xml', 'jobs.xml', 'status.json', 'editor.json', 'directory.json'],
  pages: [
    page('index', ['Home', 'الرئيسية'], ['Syria Healthcare — healthcare and NGO jobs and health news', 'الرعاية الصحية في سوريا — وظائف صحية وإنسانية وأخبار صحية'],
      ['Find healthcare and NGO jobs in Syria and follow healthcare news from original sources — in English and Arabic.', 'ابحث عن وظائف صحية وإنسانية في سوريا وتابع أخبار القطاع الصحي من مصادرها الأصلية — بالعربية والإنجليزية.'],
      {nav: false, source: 'home-news'}),
    page('jobs', ['Jobs', 'الوظائف'], ['Healthcare and NGO jobs in Syria — Syria Healthcare', 'وظائف صحية وإنسانية في سوريا — الرعاية الصحية في سوريا'],
      ['Verified healthcare, humanitarian and NGO vacancies in Syria, directly from employers, with clear closing dates.', 'وظائف صحية وإنسانية وفي المنظمات داخل سوريا، موثقة ومباشرة من جهات التوظيف، مع مواعيد إغلاق واضحة.']),
    page('news', ['News', 'الأخبار'], ['Syria healthcare news — Syria Healthcare', 'أخبار القطاع الصحي في سوريا — الرعاية الصحية في سوريا'],
      ['Original headlines from the Ministry of Health, WHO, the Red Crescent and NGOs about healthcare in Syria.', 'عناوين أصلية من وزارة الصحة ومنظمة الصحة العالمية والهلال الأحمر والمنظمات عن الرعاية الصحية في سوريا.']),
    page('directory', ['Directory', 'الدليل'], ['Doctors, labs, hospitals and clinics in Syria — Syria Healthcare', 'الأطباء والمخابر والمشافي والعيادات في سوريا — الرعاية الصحية في سوريا'],
      ['The names of doctors, dentists, labs, hospitals and clinics in Syria, by governorate, with a link to their details and booking on SyriaHC.',
        'أسماء الأطباء وأطباء الأسنان والمخابر والمشافي والعيادات في سوريا حسب المحافظة، مع رابط إلى تفاصيلها والحجز على صحة تك.']),
    page('about', ['About', 'من نحن'], ['About Syria Healthcare and our sources', 'عن الرعاية الصحية في سوريا ومصادرنا'],
      ['Who we are, how we select jobs and news, and the original sources we check twice daily.', 'من نحن، وكيف نختار الوظائف والأخبار، والمصادر الأصلية التي نفحصها مرتين يومياً.']),
    page('404', ['Page not found', 'الصفحة غير موجودة'], [`Page not found — ${brand[0]}`, `الصفحة غير موجودة — ${brand[1]}`],
      ['This page could not be found.', 'تعذر العثور على هذه الصفحة.'], {nav: false, footer: false, sitemap: false}),
    // Shown by the installed app (sw.js) when a page was never opened before and there is no connection.
    page('offline', ['Offline', 'دون اتصال'], [`You are offline — ${brand[0]}`, `أنت غير متصل — ${brand[1]}`],
      ['This page needs an internet connection.', 'تحتاج هذه الصفحة إلى اتصال بالإنترنت.'], {nav: false, footer: false, sitemap: false})
  ]
};

const href = page => page.name === 'index' ? './' : page.name + '.html';
const menu = (current, list) => list.map(p => `<a href="${href(p)}"${p === current ? ' aria-current="page"' : ''} data-en="${escape(p.label[0])}" data-ar="${escape(p.label[1])}">${escape(p.label[0])}</a>`).join('');

// Validate the collected data before producing a deployable copy of the site.
for (const file of ['sources.json', ...site.data.filter(f => f.endsWith('.json')).map(f => 'data/' + f)]) {
  JSON.parse(await readFile(path.join(root, file), 'utf8'));
}
const layout = await readFile(path.join(root, 'pages', '_layout.html'), 'utf8');
const worker = await readFile(path.join(root, 'scripts', 'sw.js'), 'utf8');

const output = path.join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'data'), { recursive: true });
for (const file of site.files) await cp(path.join(root, file), path.join(output, file), { recursive: true });
for (const file of site.data) await cp(path.join(root, 'data', file), path.join(output, 'data', file));

// Cache-busting version from the CSS and JS, so browsers fetch them again after every change.
const css = await readFile(path.join(root, 'assets', 'style.css'), 'utf8');
const version = createHash('sha256').update(await readFile(path.join(root, 'assets', 'app.js'))).update(css).digest('hex').slice(0, 10);
const shellHash = createHash('sha256');
for (const page of site.pages) {
  const body = await readFile(path.join(root, 'pages', (page.source || page.name) + '.html'), 'utf8');
  const fields = {
    title: escape(page.title[0]), title_ar: escape(page.title[1]),
    description: escape(page.description[0]), description_ar: escape(page.description[1]),
    url: site.url + (page.name === 'index' ? '' : page.name + '.html'), site_url: site.url, version,
    site: site.key, brand: escape(site.brand[0]), theme_color: site.themeColor, favicon_version: String(site.faviconVersion),
    og_alt: escape(site.ogAlt), feeds: site.feeds, wordmark: site.wordmark, footer_wordmark: site.footerWordmark, utility: site.utility,
    offline_note: escape(site.offlineNote[0]), offline_note_ar: escape(site.offlineNote[1]),
    nav: menu(page, site.pages.filter(p => p.nav)) + site.elsewhere,
    footer_nav: menu(page, site.pages.filter(p => p.footer !== false)) + site.elsewhere
  };
  const html = layout.replace('{{content}}', () => body.trim()).replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in fields)) throw new Error(`Unknown placeholder ${match} in ${page.name}`);
    return fields[key];
  });
  await writeFile(path.join(output, page.name + '.html'), html);
  shellHash.update(html);
}
// The installed app saves every page, the style and script, and the directory list for offline use.
// Its version follows every page and asset, so phones pick up each release.
const shell = [...site.pages.filter(p => p.name !== '404').map(href),
  `assets/style.css?v=${version}`, `assets/app.js?v=${version}`, 'assets/logo.svg', `assets/favicon.svg?v=${site.faviconVersion}`, 'assets/icon-192.png',
  'manifest.webmanifest', 'data/directory.json'];
shellHash.update(version + worker + await readFile(path.join(output, 'manifest.webmanifest'), 'utf8'));
await writeFile(path.join(output, 'sw.js'), `const VERSION = '${shellHash.digest('hex').slice(0, 10)}', SHELL = ${JSON.stringify(shell)};
${worker}`);
const urls = site.pages.filter(p => p.sitemap !== false).map(p => `  <url><loc>${site.url}${p.name === 'index' ? '' : p.name + '.html'}</loc></url>`);
await writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
await writeFile(path.join(output, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
console.log(`Built ${site.url} with ${site.pages.length} pages in dist/ (assets v${version}, sitemap, app manifest and service worker).`);
