const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DIST_DIR = path.join(__dirname, 'dist');
const TEMP_PROFILE = path.join(__dirname, '.temp_chrome_profile');

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Generates a valid single-page landscape PDF buffer (A4 landscape: 842 x 595 pt)
 * in memory for QA testing without modifying any files in public/.
 */
function buildLandscapePdfBuffer() {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Contents 4 0 R >>\nendobj\n',
    '4 0 obj\n<< /Length 44 >>\nstream\n0.2 0.8 0.9 rg\n40 40 762 515 re\nf\nendstream\nendobj\n',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI((req.url || '/').split('?')[0]);
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

    if (reqPath.startsWith('/api/')) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'API route unavailable in static preview' }));
      return;
    }

    let filePath = path.join(DIST_DIR, reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run "npm run build" before QA.');
  }

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  if (!fs.existsSync(TEMP_PROFILE)) fs.mkdirSync(TEMP_PROFILE, { recursive: true });

  const cdpPort = 9229;
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${TEMP_PROFILE}`,
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--window-size=1920,1080',
    baseUrl,
  ]);

  let targetWsUrl = '';
  for (let i = 0; i < 30; i++) {
    await sleep(400);
    try {
      const targets = await fetchJson(`http://127.0.0.1:${cdpPort}/json`);
      const page = targets.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) {
        targetWsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {
      // wait for CDP
    }
  }

  if (!targetWsUrl) {
    chrome.kill();
    server.close();
    throw new Error('Failed to connect to Chrome CDP.');
  }

  const ws = new WebSocket(targetWsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let idCounter = 1;
  const callbacks = new Map();
  const consoleErrors = [];
  const failedRequests = [];
  let interceptMode = null; // null | 'landscape' | 'corrupted'

  const cdp = (method, params = {}) =>
    new Promise((resolve) => {
      const id = idCounter++;
      callbacks.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });

  ws.onmessage = (msg) => {
    const res = JSON.parse(msg.data);
    if (res.id && callbacks.has(res.id)) {
      callbacks.get(res.id)(res);
      callbacks.delete(res.id);
      return;
    }

    if (res.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(res.params?.exceptionDetails?.text || 'Uncaught exception');
    } else if (res.method === 'Runtime.consoleAPICalled' && res.params?.type === 'error') {
      const text = (res.params.args || []).map((a) => a.value || a.description || '').join(' ');
      if (!text.includes('/api/public/documents') && !(interceptMode === 'corrupted' && text.includes('Invalid PDF'))) {
        consoleErrors.push(text);
      }
    } else if (res.method === 'Network.responseReceived') {
      const response = res.params?.response;
      if (response && response.status >= 400 && !response.url.includes('/api/')) {
        failedRequests.push(`${response.status} ${response.url}`);
      }
    } else if (res.method === 'Fetch.requestPaused') {
      const { requestId } = res.params;
      if (interceptMode === 'landscape') {
        const bodyBase64 = buildLandscapePdfBuffer().toString('base64');
        void cdp('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: 'Content-Type', value: 'application/pdf' }],
          body: bodyBase64,
        });
      } else if (interceptMode === 'corrupted') {
        const bodyBase64 = Buffer.from('%PDF-1.4\ncorrupted-stream-data', 'utf8').toString('base64');
        void cdp('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: 'Content-Type', value: 'application/pdf' }],
          body: bodyBase64,
        });
      } else {
        void cdp('Fetch.continueRequest', { requestId });
      }
    }
  };

  const evalJs = async (expression) => {
    const res = await cdp('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.result?.value;
  };

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await cdp('Page.navigate', { url: baseUrl });

  // Wait deterministically for React hydration and all sections to mount
  for (let i = 0; i < 60; i++) {
    const ready = await evalJs(
      `Boolean(document.querySelector('header nav a') && document.getElementById('achievements') && document.getElementById('contact'))`
    );
    if (ready) break;
    await sleep(250);
  }
  await sleep(400);

  // 1. Verify all 11 sections & navigation items
  const sectionCheck = await evalJs(`(() => {
    const ids = [
      'hero', 'about', 'education', 'experience', 'work',
      'achievements', 'skills', 'process', 'viswashiba-labs',
      'insights', 'contact'
    ];
    const present = Object.fromEntries(ids.map((id) => [id, Boolean(document.getElementById(id))]));
    const navLabels = Array.from(document.querySelectorAll('header nav a')).map((a) => a.textContent.trim());
    return {
      allSectionsPresent: ids.every((id) => present[id]),
      present,
      navCount: navLabels.length,
      hasAwardsNav: navLabels.includes('Awards'),
      achievementsTitle: document.querySelector('#achievements h2')?.textContent?.trim() || '',
      hasNewscatAward: document.getElementById('achievements')?.innerText.includes('NEWSCAT — Best Project Award') || false,
    };
  })()`);

  // 2. Open Award Certificate & test 6 viewports + header overlap + Fit Page
  await evalJs(`(() => {
    const btn = document.querySelector('#achievements button[aria-label*="View certificate"]');
    if (btn) {
      btn.focus();
      btn.click();
    }
  })()`);
  await sleep(1600);

  const viewports = [
    { w: 1920, h: 1080 },
    { w: 1440, h: 900 },
    { w: 1024, h: 768 },
    { w: 768, h: 1024 },
    { w: 390, h: 844 },
    { w: 375, h: 667 },
  ];

  const viewportResults = [];
  for (const vp of viewports) {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: 1,
      mobile: vp.w < 768,
    });
    await sleep(400);
    const metrics = await evalJs(`(() => {
      const header = document.querySelector('header');
      const dialog = document.querySelector('[role="dialog"] > div');
      const canvas = document.querySelector('[role="dialog"] canvas');
      const vpEl = canvas?.closest('.overflow-y-auto');
      const hRect = header ? header.getBoundingClientRect() : null;
      const dRect = dialog ? dialog.getBoundingClientRect() : null;
      const cRect = canvas ? canvas.getBoundingClientRect() : null;
      const vRect = vpEl ? vpEl.getBoundingClientRect() : null;
      return {
        pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        headerBottom: hRect ? Math.round(hRect.bottom) : 0,
        dialogTop: dRect ? Math.round(dRect.top) : null,
        belowHeader: hRect && dRect ? dRect.top >= hRect.bottom : false,
        fitsInsideViewport: cRect && vRect ? (cRect.width <= vRect.width + 2 && cRect.height <= vRect.height + 2) : false,
        toolbarFitsWidth: dRect ? dRect.width <= window.innerWidth : false,
      };
    })()`);
    viewportResults.push({ width: vp.w, height: vp.h, ...metrics });
  }

  // 3. Test Fit Width, Zoom, Reset, Fullscreen, Accessibility & Escape focus restoration
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await sleep(350);

  const a11yAndToolbar = await evalJs(`(async () => {
    const sleepLocal = (ms) => new Promise((r) => setTimeout(r, ms));
    const dialog = document.querySelector('[role="dialog"]');
    const fitPageW = Math.round(dialog.querySelector('canvas').getBoundingClientRect().width);
    dialog.querySelector('button[aria-label="Fit width"]').click();
    await sleepLocal(350);
    const fitWidthW = Math.round(dialog.querySelector('canvas').getBoundingClientRect().width);
    dialog.querySelector('button[aria-label="Zoom in"]').click();
    await sleepLocal(350);
    const zoomedW = Math.round(dialog.querySelector('canvas').getBoundingClientRect().width);
    dialog.querySelector('button[aria-label="Reset zoom"]').click();
    await sleepLocal(350);
    const resetW = Math.round(dialog.querySelector('canvas').getBoundingClientRect().width);
    dialog.querySelector('button[aria-label*="full screen"]').click();
    await sleepLocal(350);
    const enteredFs = dialog.querySelector('button[aria-label*="full screen"]').getAttribute('aria-label') === 'Exit full screen';
    dialog.querySelector('button[aria-label*="full screen"]').click();
    await sleepLocal(250);
    return {
      roleDialog: dialog.getAttribute('role') === 'dialog',
      ariaModal: dialog.getAttribute('aria-modal') === 'true',
      hasAriaLabelledBy: Boolean(dialog.getAttribute('aria-labelledby')),
      initialFocusInsideDialog: dialog.contains(document.activeElement),
      fitPageW,
      fitWidthW,
      zoomedW,
      resetW,
      enteredFs,
    };
  })()`);

  // Escape key close & focus restoration check
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' });
  await sleep(300);
  const focusRestoredToAwardBtn = await evalJs(
    `document.activeElement?.getAttribute('aria-label')?.includes('NEWSCAT') || false`
  );

  // 4. Multi-page PDF + Image test (Education B.Tech & M.E.)
  await evalJs(`(() => {
    const btns = Array.from(document.querySelectorAll('#education button')).filter((b) => b.textContent.includes('View Documents'));
    if (btns[1]) btns[1].click();
  })()`);
  await sleep(1200);
  await evalJs(`(() => {
    const tabs = Array.from(document.querySelectorAll('[role="dialog"] [role="tab"]'));
    const sem = tabs.find((t) => t.textContent.includes('Semester Marksheets'));
    if (sem) sem.click();
  })()`);
  await sleep(1600);
  const multiPageInitial = await evalJs(`document.querySelector('[role="dialog"]')?.innerText.match(/\\d+ \\/ \\d+/)?.[0] || ''`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Next page"]')?.click()`);
  await sleep(400);
  const multiPageNext = await evalJs(`document.querySelector('[role="dialog"]')?.innerText.match(/\\d+ \\/ \\d+/)?.[0] || ''`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  // M.E. ID image test
  await evalJs(`(() => {
    const btns = Array.from(document.querySelectorAll('#education button')).filter((b) => b.textContent.includes('View Documents'));
    if (btns[0]) btns[0].click();
  })()`);
  await sleep(900);
  const imageRendered = await evalJs(`Boolean(document.querySelector('[role="dialog"] canvas')?.getBoundingClientRect().width > 0)`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  // 5. Internship certificates (EntryKode rendered, GradTwin & Pearl Thoughts missing fallback)
  await evalJs(`document.querySelector('button[aria-label*="EntryKode"]')?.click()`);
  await sleep(1200);
  const entryKodeOk = await evalJs(`Boolean(document.querySelector('[role="dialog"] canvas')?.getBoundingClientRect().width > 0)`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  await evalJs(`document.querySelector('button[aria-label*="GradTwin"]')?.click()`);
  await sleep(500);
  const gradTwinFallback = await evalJs(`document.querySelector('[role="dialog"]')?.innerText.includes('Document not uploaded yet.')`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  await evalJs(`document.querySelector('button[aria-label*="Pearl Thoughts"]')?.click()`);
  await sleep(500);
  const pearlThoughtsFallback = await evalJs(`document.querySelector('[role="dialog"]')?.innerText.includes('Document not uploaded yet.')`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  // 6. Temporary in-memory Landscape PDF & Corrupted PDF tests via CDP Fetch interception
  await cdp('Fetch.enable', {
    patterns: [{ urlPattern: '*newscat-best-project-award.pdf*', requestStage: 'Request' }],
  });

  interceptMode = 'landscape';
  await evalJs(`document.querySelector('#achievements button[aria-label*="View certificate"]')?.click()`);
  await sleep(1200);
  const landscapePdfCheck = await evalJs(`(() => {
    const c = document.querySelector('[role="dialog"] canvas');
    const vpEl = c?.closest('.overflow-y-auto');
    const r = c ? c.getBoundingClientRect() : null;
    const vr = vpEl ? vpEl.getBoundingClientRect() : null;
    return r && vr ? {
      w: Math.round(r.width),
      h: Math.round(r.height),
      isLandscape: r.width > r.height,
      fitsInsideViewport: r.width <= vr.width + 2 && r.height <= vr.height + 2,
    } : null;
  })()`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await sleep(250);

  interceptMode = 'corrupted';
  await evalJs(`document.querySelector('#achievements button[aria-label*="View certificate"]')?.click()`);
  await sleep(1200);
  const corruptedPdfCheck = await evalJs(`(() => {
    const txt = document.querySelector('[role="dialog"]')?.innerText || '';
    return {
      showsNotice: txt.includes('Viewer Notice'),
      hasRetryButton: Boolean(Array.from(document.querySelectorAll('[role="dialog"] button')).find((b) => b.textContent.includes('Retry'))),
    };
  })()`);
  await evalJs(`document.querySelector('[role="dialog"] button[aria-label="Close document viewer"]')?.click()`);
  await cdp('Fetch.disable');
  interceptMode = null;

  // 7. Admin route check
  await cdp('Page.navigate', { url: `${baseUrl}/admin` });
  await sleep(1200);
  const adminCheck = await evalJs(`(() => ({
    renderedAdminView: document.body.innerText.includes('Portfolio Document Manager') || document.body.innerText.includes('Admin'),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }))()`);

  const summary = {
    sectionCheck,
    viewportResults,
    a11yAndToolbar,
    focusRestoredToAwardBtn,
    multiPage: { multiPageInitial, multiPageNext },
    imageRendered,
    internships: { entryKodeOk, gradTwinFallback, pearlThoughtsFallback },
    landscapePdfCheck,
    corruptedPdfCheck,
    adminCheck,
    consoleErrors,
    failedRequests,
  };

  console.log(JSON.stringify(summary, null, 2));

  ws.close();
  chrome.kill();
  server.close();

  const failed =
    !sectionCheck.allSectionsPresent ||
    !sectionCheck.hasNewscatAward ||
    viewportResults.some((v) => v.pageOverflow || !v.belowHeader || !v.fitsInsideViewport || !v.toolbarFitsWidth) ||
    !focusRestoredToAwardBtn ||
    !entryKodeOk ||
    !gradTwinFallback ||
    !pearlThoughtsFallback ||
    !landscapePdfCheck?.isLandscape ||
    !landscapePdfCheck?.fitsInsideViewport ||
    !corruptedPdfCheck?.showsNotice ||
    !adminCheck.renderedAdminView ||
    adminCheck.overflow ||
    consoleErrors.length > 0 ||
    failedRequests.length > 0;

  if (failed) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
