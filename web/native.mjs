// SPDX-License-Identifier: AGPL-3.0-only
// Copyright ©2026 Bob Ceulemans
const requests = new Map();
let counter = Math.floor(Math.random() * 1_000_000_000);

window.__tickertwisterReply = (id, ok, json) => {
 const request = requests.get(id);
 if (!request) return;
 requests.delete(id);
 clearTimeout(request.timer);
 let value;
 try {
  value = JSON.parse(json);
 } catch {
  request.reject(new Error(request.action === 'analyse' ? 'YAHOO_UNAVAILABLE' : 'NATIVE_ERROR'));
  return;
 }
 if (!ok) request.reject(new Error(value?.error || 'NATIVE_ERROR'));
 else if (request.action === 'analyse' && (!value || typeof value !== 'object' || Array.isArray(value))) {
  request.reject(new Error('YAHOO_UNAVAILABLE'));
 } else request.resolve(value);
};

export function nativeCall(action, payload) {
 return new Promise((resolve, reject) => {
  const handler = window.webkit?.messageHandlers?.desktop;
  if (!handler) { reject(new Error('NATIVE_UNAVAILABLE')); return; }
  const id = ++counter;
  const timer = setTimeout(() => {
   requests.delete(id);
   reject(new Error('TIMEOUT'));
  }, action === 'analyse' ? 165000 : 600000);
  requests.set(id, { action, resolve, reject, timer });
  try {
   handler.postMessage({ id, action, ...payload });
  } catch (error) {
   requests.delete(id);
   clearTimeout(timer);
   reject(error);
  }
 });
}
