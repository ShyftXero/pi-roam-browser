import assert from "node:assert/strict";
import { test } from "node:test";
import { basicAuthHeader } from "../browser-page.ts";

test("basicAuthHeader: a URL without credentials returns null and is left untouched", () => {
	const url = new URL("https://example.com/path?q=1#h");
	assert.equal(basicAuthHeader(url), null);
	assert.equal(url.href, "https://example.com/path?q=1#h");
});

test("basicAuthHeader: credentials are base64-encoded, keyed by origin, and stripped from the URL", () => {
	const url = new URL("https://user:pass@example.com:8443/x");
	const got = basicAuthHeader(url);
	assert.deepEqual(got, {
		origin: "https://example.com:8443",
		header: `Basic ${Buffer.from("user:pass").toString("base64")}`,
	});
	assert.equal(url.username, "");
	assert.equal(url.password, "");
	assert.equal(url.href, "https://example.com:8443/x");
});

test("basicAuthHeader: percent-encoded credentials are decoded before encoding", () => {
	const url = new URL("https://a%40b:p%3Aword@example.com/");
	assert.equal(basicAuthHeader(url)?.header, `Basic ${Buffer.from("a@b:p:word").toString("base64")}`);
});

test("basicAuthHeader: a username with no password still yields a header", () => {
	const url = new URL("https://token@example.com/");
	assert.equal(basicAuthHeader(url)?.header, `Basic ${Buffer.from("token:").toString("base64")}`);
});
