import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { mkdtemp, rmdir, stat, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { MANUAL_EDITIONS, MANUAL_LOCALES } from '../src/lib/manual-locales.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distDir = join(root, 'dist');
const port = Number(process.env.PORT ?? 4321);
const pdfTimeoutMs = Number(process.env.PDF_TIMEOUT_MS ?? 240_000);
if (!Number.isFinite(pdfTimeoutMs) || pdfTimeoutMs <= 0) throw new Error('PDF_TIMEOUT_MS must be a positive number.');

const mimeTypes = {
	'.css': 'text/css; charset=utf-8',
	'.html': 'text/html; charset=utf-8',
	'.ico': 'image/x-icon',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.svg': 'image/svg+xml',
	'.txt': 'text/plain; charset=utf-8',
	'.webp': 'image/webp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.xml': 'application/xml; charset=utf-8',
};

let rendering = false;

function sendText(response, status, message) {
	response.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
	response.end(message);
}

function runExporter(locale, edition, title, outputPath, baseUrl, signal) {
	return new Promise((resolveRun, rejectRun) => {
		if (signal.aborted) return rejectRun(signal.reason);
		const child = spawn(process.execPath, [join(root, 'scripts/export-pdf.mjs')], {
			cwd: root,
			env: {
				...process.env,
				PDF_LOCALE: locale,
				PDF_EDITION: edition,
				PDF_TITLE: title,
				PDF_OUTPUT_PATH: outputPath,
				PDF_NO_COPY: '1',
				PDF_PREVIEW_PORT: '0',
				...(baseUrl ? { PDF_BASE_URL: baseUrl } : {}),
			},
			stdio: ['ignore', 'pipe', 'pipe'],
		});
		let output = '';
		let forceKillTimer;
		const stopExporter = () => {
			child.kill('SIGTERM');
			forceKillTimer = setTimeout(() => {
				if (!child.killed && child.exitCode === null) child.kill('SIGKILL');
			}, 5000);
			forceKillTimer.unref?.();
		};
		signal.addEventListener('abort', stopExporter, { once: true });
		for (const stream of [child.stdout, child.stderr]) {
			stream.on('data', (chunk) => {
				output = (output + chunk.toString()).slice(-6000);
			});
		}
		child.once('error', (error) => {
			clearTimeout(forceKillTimer);
			signal.removeEventListener('abort', stopExporter);
			rejectRun(error);
		});
		child.once('close', (code) => {
			clearTimeout(forceKillTimer);
			signal.removeEventListener('abort', stopExporter);
			if (signal.aborted) rejectRun(signal.reason);
			else if (code === 0) resolveRun();
			else rejectRun(new Error(`PDF export failed (${code}): ${output}`));
		});
	});
}

export async function sendManual(response, url, { baseUrl } = {}) {
	const locale = url.searchParams.get('locale') ?? '';
	const edition = url.searchParams.get('edition') ?? '';
	const title = (url.searchParams.get('title') ?? '').trim().replace(/\s+/g, ' ');
	if (!Object.hasOwn(MANUAL_LOCALES, locale) || !MANUAL_EDITIONS.includes(edition) || !title || title.length > 120 || /[\u0000-\u001f\u007f]/u.test(title)) {
		sendText(response, 400, 'Invalid PDF language, edition, or title.');
		return;
	}
	if (rendering) {
		response.setHeader('retry-after', '15');
		sendText(response, 429, 'A PDF is already being generated. Please try again shortly.');
		return;
	}
	rendering = true;
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(new Error('PDF generation timed out.')), pdfTimeoutMs);
	const onClose = () => {
		if (!response.writableFinished) controller.abort(new Error('PDF client disconnected.'));
	};
	response.once('close', onClose);
	let tempDir;
	let outputPath;
	try {
		tempDir = await mkdtemp(join(tmpdir(), 'tier0-manual-'));
		outputPath = join(tempDir, 'manual.pdf');
		await runExporter(locale, edition, title, outputPath, baseUrl, controller.signal);
		const info = await stat(outputPath);
		const safeTitle = title.replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-').slice(0, 90) || 'Tier0-Manual';
		const filename = `${safeTitle}-${locale}-${edition}.pdf`;
		response.writeHead(200, {
			'content-type': 'application/pdf',
			'content-length': info.size,
			'content-disposition': `attachment; filename="Tier0-Manual-${locale}-${edition}.pdf"; filename*=UTF-8''${encodeURIComponent(filename)}`,
			'cache-control': 'no-store',
		});
		await new Promise((resolveStream, rejectStream) => {
			const stream = createReadStream(outputPath);
			stream.once('error', rejectStream);
			response.once('error', rejectStream);
			response.once('close', resolveStream);
			stream.pipe(response);
		});
	} catch (error) {
		if (!response.destroyed || error?.message !== 'PDF client disconnected.') console.error(error);
		if (!response.headersSent && !response.destroyed) sendText(response, 500, 'Could not generate the PDF.');
		else response.destroy();
	} finally {
		clearTimeout(timeout);
		response.removeListener('close', onClose);
		if (outputPath) await unlink(outputPath).catch(() => {});
		if (tempDir) await rmdir(tempDir).catch(() => {});
		rendering = false;
	}
}

async function sendStatic(response, url) {
	let pathname;
	try {
		pathname = decodeURIComponent(url.pathname);
	} catch {
		sendText(response, 400, 'Invalid path.');
		return;
	}
	if (pathname.includes('\\') || pathname.includes('\0')) {
		sendText(response, 400, 'Invalid path.');
		return;
	}
	const docsBase = '/' + (process.env.BASE_PATH ?? '/docs').replace(/^\/+|\/+$/g, '');
	if (pathname === docsBase) pathname = '/';
	else if (pathname.startsWith(docsBase + '/')) pathname = pathname.slice(docsBase.length);
	let filePath = resolve(distDir, `.${pathname}`);
	if (filePath !== distDir && !filePath.startsWith(`${distDir}${sep}`)) {
		sendText(response, 403, 'Forbidden.');
		return;
	}
	let info = await stat(filePath).catch(() => null);
	if (info?.isDirectory()) {
		filePath = join(filePath, 'index.html');
		info = await stat(filePath).catch(() => null);
	}
	if (!info?.isFile()) {
		sendText(response, 404, 'Not found.');
		return;
	}
	response.writeHead(200, {
		'content-type': mimeTypes[extname(filePath)] ?? 'application/octet-stream',
		'content-length': info.size,
		'cache-control': extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=3600',
		'x-content-type-options': 'nosniff',
	});
	const stream = createReadStream(filePath);
	stream.once('error', (error) => {
		console.error(error);
		if (!response.headersSent) sendText(response, 500, 'Server error.');
		else response.destroy();
	});
	response.once('close', () => {
		if (!stream.destroyed) stream.destroy();
	});
	stream.pipe(response);
}

export function parseRequestUrl(rawUrl) {
	const target = typeof rawUrl === 'string' && rawUrl.length > 0 ? rawUrl : '/';
	if (target.startsWith('//') || !target.startsWith('/')) {
		return null;
	}
	try {
		return new URL(target, 'http://localhost');
	} catch {
		return null;
	}
}

export function handleRequest(request, response) {
	const url = parseRequestUrl(request.url);
	if (!url) {
		sendText(response, 400, 'Invalid request URL.');
		return;
	}
	if (url.pathname === '/healthz') {
		if (request.method !== 'GET' && request.method !== 'HEAD') return sendText(response, 405, 'Method not allowed.');
		response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
		response.end(request.method === 'HEAD' ? undefined : 'ok\n');
		return;
	}
	if (url.pathname === '/api/manual.pdf') {
		if (request.method !== 'GET') return sendText(response, 405, 'Method not allowed.');
		void sendManual(response, url);
		return;
	}
	if (request.method !== 'GET' && request.method !== 'HEAD') return sendText(response, 405, 'Method not allowed.');
	void sendStatic(response, url).catch((error) => {
		console.error(error);
		if (!response.headersSent) sendText(response, 500, 'Server error.');
		else response.destroy();
	});
}

const server = createServer(handleRequest);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	if (!existsSync(join(distDir, 'index.html'))) {
		throw new Error('Built site not found. Run `npm run build` before `npm run serve`.');
	}
	server.listen(port, process.env.HOST ?? '0.0.0.0', () => {
		console.log(`Tier0 docs serving on port ${port}`);
	});
}
