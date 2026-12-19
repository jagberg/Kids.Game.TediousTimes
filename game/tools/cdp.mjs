// cdp.mjs — tiny headless-Chrome driver for the test scripts (no npm: Node's built-in fetch + WebSocket).
// Usage: const b = await launch(); const page = await b.open(url); await page.eval('1+1'); await page.shot('x.jpg'); b.close();
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch({ port = 9333, width = 1180, height = 820 } = {}) {
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'tt-chrome-'))}`, `--window-size=${width},${height}`,
    '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/json/version`); break; } catch { await sleep(200); } }
  return {
    close: () => proc.kill('SIGKILL'),      // a polite SIGTERM sometimes left headless Chrome running
    async open(url) {
      const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
      let id = 0; const pending = new Map(), logs = [], errors = [];
      ws.onmessage = ev => {
        const m = JSON.parse(ev.data);
        if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); return; }
        if (m.method === 'Runtime.consoleAPICalled') { const text = m.params.args.map(a => a.value ?? a.description ?? '').join(' '); logs.push(`[${m.params.type}] ${text}`); if (m.params.type === 'error') errors.push(text); }
        if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push(`EXCEPTION ${d.exception?.description || d.text} @${d.url || ''}:${d.lineNumber}`); }
        if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`LOG ${m.params.entry.text} ${m.params.entry.url || ''}`);
      };
      const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
      await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url });
      const page = {
        logs, errors, send,
        async eval(expr) {
          const r = await Promise.race([send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }),
            sleep(150000).then(() => { throw new Error('eval timed out (150 s): ' + expr.slice(0, 120)); })]);
          if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + '\n  in: ' + expr.slice(0, 200));
          return r.result.value;
        },
        async waitFor(expr, ms = 20000, what = expr) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.eval(`!!(${expr})`).catch(() => false)) return; await sleep(100); } throw new Error('timed out waiting for: ' + what); },
        async shot(file) { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); writeFileSync(file, Buffer.from(r.data, 'base64')); return file; },
        async click(sel) { return page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`); },
        async key(code, ms = 60) { await page.eval(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' }))`); await sleep(ms); await page.eval(`dispatchEvent(new KeyboardEvent('keyup', { code: '${code}' }))`); },
      };
      return page;
    },
  };
}
