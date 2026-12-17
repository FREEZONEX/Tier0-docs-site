import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Socket } from 'node:net';
import test from 'node:test';

import { handleRequest, parseRequestUrl } from './serve-docs.mjs';

function sendRawHttp(port, rawRequest) {
	return new Promise((resolve, reject) => {
		const socket = new Socket();
		let response = '';
		socket.setEncoding('utf8');
		socket.on('data', (chunk) => {
			response += chunk;
		});
		socket.once('end', () => resolve(response));
		socket.once('error', reject);
		socket.connect(port, '127.0.0.1', () => {
			socket.write(rawRequest);
		});
	});
}

test('parseRequestUrl rejects protocol-relative and non-origin paths without throwing', () => {
	assert.equal(parseRequestUrl('//[::1'), null);
	assert.equal(parseRequestUrl('//evil.example/docs/'), null);
	assert.equal(parseRequestUrl('http://[::1/foo'), null);
	assert.equal(parseRequestUrl('http://evil.example/healthz'), null);
	assert.equal(parseRequestUrl('/healthz')?.pathname, '/healthz');
	assert.equal(parseRequestUrl('/api/manual.pdf?locale=en&edition=cloud')?.pathname, '/api/manual.pdf');
	assert.equal(parseRequestUrl(undefined)?.pathname, '/');
});

test('handleRequest returns 400 on malformed request URL or Host header without crashing server', async () => {
	const server = createServer(handleRequest);
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const { port } = server.address();
	try {
		const badPath = await sendRawHttp(port, 'GET //[::1 HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
		assert.match(badPath, /^HTTP\/1\.1 400 Bad Request\r\n/);

		const badHost = await sendRawHttp(port, 'GET /healthz HTTP/1.1\r\nHost: localhost:99999\r\nConnection: close\r\n\r\n');
		assert.match(badHost, /^HTTP\/1\.1 200 OK\r\n/);
		assert.match(badHost, /\r\nok\n/);

		const ok = await sendRawHttp(port, 'GET /healthz HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
		assert.match(ok, /^HTTP\/1\.1 200 OK\r\n/);
	} finally {
		await new Promise((resolve) => server.close(resolve));
	}
});
