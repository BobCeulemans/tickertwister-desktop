// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = {};
const {nativeCall} = await import('../web/native.mjs');

test('native replies preserve report data, errors and request IDs', async () => {
 const calls = [];
 window.webkit = {messageHandlers: {desktop: {postMessage: message => calls.push(message)}}};
 const report = {symbol: 'LOTB.BR', name: 'Société 😀', label: '"\n</script>', missing: null, values: [-2.5, 0]};
 const analysis = nativeCall('analyse', {symbol: report.symbol});
 const save = nativeCall('research-save', {});
 window.__tickertwisterReply(calls[1].id, false, '{"error":"DESK_SAVE_FAILED"}');
 window.__tickertwisterReply(calls[0].id, true, JSON.stringify(report));
 assert.deepEqual(await analysis, report);
 await assert.rejects(save, /DESK_SAVE_FAILED/);
 window.__tickertwisterReply(calls[0].id, true, 'ignored duplicate');

 for (const output of ['', 'partial reply', 'null', '[]', '42']) {
  const pending = nativeCall('analyse', {});
  window.__tickertwisterReply(calls.at(-1).id, true, output);
  await assert.rejects(pending, /YAHOO_UNAVAILABLE/);
 }
 const unavailable = nativeCall('analyse', {});
 window.__tickertwisterReply(calls.at(-1).id, true, '{"error":"NO_ANNUAL_DATA"}');
 assert.deepEqual(await unavailable, {error: 'NO_ANNUAL_DATA'});

 window.webkit.messageHandlers.desktop.postMessage = () => {throw new Error('closed');};
 await assert.rejects(nativeCall('analyse', {}), /closed/);
 delete window.webkit;
 await assert.rejects(nativeCall('profile-status', {}), /NATIVE_UNAVAILABLE/);
});
