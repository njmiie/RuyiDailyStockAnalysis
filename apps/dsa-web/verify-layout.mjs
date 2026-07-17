import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:8000';
const OUT = 'C:/Users/ASUS/Desktop/大三小学期/7.17/RuyiDailyStockAnalysis_v0.1.0/RuyiDailyStockAnalysis_v0.1.0/screenshots/验证-宽屏2560.png';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });

const consoleErrors = [];
const pageErrors = [];
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', (err) => pageErrors.push(err.message));

await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(4500);

const data = await page.evaluate(() => {
  const out = {};
  out.viewport = { w: window.innerWidth, h: window.innerHeight };
  out.html = {
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  };
  out.body = { scrollHeight: document.body.scrollHeight, clientHeight: document.body.clientHeight };

  const root = document.querySelector('.h-dvh');
  out.rootClass = root ? root.className : null;

  const dash = document.querySelector('[data-testid="home-dashboard"]');
  if (dash) {
    const r = dash.getBoundingClientRect();
    out.dashboard = { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cls: dash.className };
  }
  const header = dash ? dash.querySelector('header') : null;
  if (header) { const r = header.getBoundingClientRect(); out.header = { h: Math.round(r.height), w: Math.round(r.width) }; }

  const aside = document.querySelector('aside');
  if (aside) { const r = aside.getBoundingClientRect(); out.asideNav = { w: Math.round(r.width), h: Math.round(r.height) }; }

  const rightSide = Array.from(document.querySelectorAll('div')).find((d) => d.className && d.className.includes('lg:w-72'));
  if (rightSide) { const r = rightSide.getBoundingClientRect(); out.rightSidebar = { w: Math.round(r.width), h: Math.round(r.height) }; }

  const scroll = document.querySelector('[data-testid="home-dashboard-scroll"]');
  if (scroll) {
    const r = scroll.getBoundingClientRect();
    const cs = getComputedStyle(scroll);
    out.reportScroll = {
      x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      overflowX: cs.overflowX, overflowY: cs.overflowY,
      scrollHeight: scroll.scrollHeight, clientHeight: scroll.clientHeight,
      scrollWidth: scroll.scrollWidth, clientWidth: scroll.clientWidth,
      verticalScrollable: scroll.scrollHeight > scroll.clientHeight + 1,
      horizontalScrollable: scroll.scrollWidth > scroll.clientWidth + 1,
    };
  }
  // page outer scroll detection
  out.pageOuterScrollsVertically = document.documentElement.scrollHeight > document.documentElement.clientHeight + 1;
  out.pageOuterScrollsHorizontally = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  return out;
});

await page.screenshot({ path: OUT, fullPage: false });
await browser.close();

console.log(JSON.stringify({ data, consoleErrors, pageErrors, screenshot: OUT }, null, 2));
