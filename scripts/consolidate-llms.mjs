// Post-build: keep the AI-friendly llms.txt index and preserve the generated
// small/full variants. External AI crawlers can start at /llms.txt and fetch
// /llms-full.txt only when they need the full documentation body.
import { access, readFile, readdir, writeFile } from 'node:fs/promises';

const dist = new URL(`../${(process.env.DOCS_OUT_DIR ?? 'dist').replace(/^\.\//, '')}/`, import.meta.url);

await Promise.all(
	['llms.txt', 'llms-small.txt', 'llms-full.txt'].map((file) => access(new URL(file, dist))),
);

const site = (process.env.SITE_URL ?? 'https://tier0.app').replace(/\/$/, '');
const base = '/' + (process.env.BASE_PATH ?? '/docs').replace(/^\/+|\/+$/g, '');
await writeFile(new URL('robots.txt', dist), `User-agent: *
Allow: /

Sitemap: ${site}${base}/sitemap-index.xml
`);

// Markdown and custom components can emit root-relative links outside Astro's
// own link rewriting. Keep those document URLs under the configured base.
async function prefixAuthoredLinks(directory) {
	for (const entry of await readdir(directory, { withFileTypes: true })) {
		const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
		if (entry.isDirectory()) {
			await prefixAuthoredLinks(path);
			continue;
		}
		if (!entry.name.endsWith('.html')) continue;
		const html = await readFile(path, 'utf8');
		const updated = html.replace(/(\b(?:href|src)=["'])\/(?!\/)([^"']*)/g, (match, attribute, path) =>
			path === base.slice(1) || path.startsWith(base.slice(1) + '/') ? match : `${attribute}${base}/${path}`
		);
		if (updated !== html) await writeFile(path, updated);
	}
}
await prefixAuthoredLinks(dist);

console.log('llms: kept llms.txt index plus llms-small.txt and llms-full.txt');
