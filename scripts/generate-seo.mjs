import fs from 'fs';
import path from 'path';
import { TEMPLATES } from '../src/data/templates.js';

// Set SITE_URL env var when deploying to your real .com (e.g. https://labelsheetstudio.com)
const SITE_URL = (process.env.SITE_URL || 'https://labels.dahalsandesh.com.np').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const staticPaths = ['/', '/templates', '/about', '/privacy', '/terms', '/contact'];
const templatePaths = TEMPLATES.map((t) => `/${t.slug}`);
const urls = [...staticPaths, ...templatePaths];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE_URL}${u}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : u.includes('avery-5160') || u.includes('4x6') ? '0.9' : '0.8'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Sitemap: ${SITE_URL}/sitemap.xml
`;

const pubDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(pubDir, 'robots.txt'), robots, 'utf8');
console.log(`Generated sitemap.xml (${urls.length} URLs) and robots.txt for ${SITE_URL}`);
