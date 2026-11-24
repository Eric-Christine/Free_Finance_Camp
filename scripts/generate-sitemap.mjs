import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { curriculum } from '../src/data/curriculum.js';
import { FREE_TOOLS } from '../src/data/freeTools.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUTPUT_PATH = resolve(ROOT, 'public', 'sitemap.xml');
const ROBOTS_PATH = resolve(ROOT, 'public', 'robots.txt');
const BASE_URL = 'https://freefinancecamp.com';

function xmlEscape(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&apos;');
}

function buildUrlXml({ loc, changefreq, priority }) {
    return [
        '  <url>',
        `    <loc>${xmlEscape(loc)}</loc>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority.toFixed(1)}</priority>`,
        '  </url>'
    ].join('\n');
}

const staticPages = [
    { path: '/', changefreq: 'weekly', priority: 1.0 },
    { path: '/about', changefreq: 'monthly', priority: 0.7 },
    { path: '/privacy', changefreq: 'yearly', priority: 0.4 },
    { path: '/curriculum', changefreq: 'weekly', priority: 0.9 },
    { path: '/resources', changefreq: 'monthly', priority: 0.8 },
    { path: '/lessons', changefreq: 'weekly', priority: 0.9 },
    { path: '/tools', changefreq: 'weekly', priority: 0.8 }
];

const modulePages = curriculum.map((module) => ({
    path: `/curriculum/${module.id}`,
    changefreq: 'monthly',
    priority: 0.8
}));

const lessonPages = curriculum.flatMap((module) =>
    module.lessons.map((lesson) => ({
        path: `/lesson/${lesson.id}`,
        changefreq: 'monthly',
        priority: 0.8
    }))
);

const toolPages = FREE_TOOLS.map((widgetId) => ({
    path: `/tools/${widgetId}`,
    changefreq: 'monthly',
    priority: 0.8
}));

const allPages = [...staticPages, ...modulePages, ...toolPages, ...lessonPages];
const urlEntries = allPages.map((page) => buildUrlXml({
    loc: `${BASE_URL}${page.path}`,
    changefreq: page.changefreq,
    priority: page.priority
})).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;

await writeFile(OUTPUT_PATH, xml, 'utf8');
console.log(`Generated sitemap with ${allPages.length} URLs at ${OUTPUT_PATH}`);

// Free tools are crawlable; sign-in-only tools stay blocked. Crawlers apply the
// most specific matching rule, so each Allow below overrides `Disallow: /tools/`.
const robots = [
    'User-agent: *',
    'Allow: /',
    'Allow: /tools$',
    ...FREE_TOOLS.map((widgetId) => `Allow: /tools/${widgetId}$`),
    'Disallow: /login',
    'Disallow: /map',
    'Disallow: /learn/',
    'Disallow: /vocab',
    'Disallow: /tools/',
    '',
    `Sitemap: ${BASE_URL}/sitemap.xml`,
    ''
].join('\n');

await writeFile(ROBOTS_PATH, robots, 'utf8');
console.log(`Generated robots.txt allowing ${FREE_TOOLS.length} free tools at ${ROBOTS_PATH}`);
