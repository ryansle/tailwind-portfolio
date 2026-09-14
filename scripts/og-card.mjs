import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { currentRole, ryanMeetup } from '../lib/profile.ts';

/*
  Renders the 1200x630 Open Graph cards in public/seo/.

  The background - a 55px inset panel with a hairline border, a 72px grid and
  two corner glows - was reverse-engineered from the original design-tool cards.
  Each route keeps its own hue pair. On top of that sits the text layer: an
  eyebrow, a headline, one supporting line, the URL, and the portrait with the
  same dot grid the home hero uses.

  Role and Ryan Meetup numbers come from lib/profile.ts, so re-run this whenever
  those change.

  Usage: node --experimental-strip-types scripts/og-card.mjs [route...]
         (default: every route below)
*/

// Solved back out of the original PNGs: observed = alpha * hue + (1 - alpha) * #050816.
const TEAL = '32, 148, 139';
const BLUE = '42, 131, 179';
const ROSE = '175, 81, 99';
const VIOLET = '124, 92, 200';

const TOP_ALPHA = 0.36;
const BOTTOM_ALPHA = 0.47;

const CARDS = {
  home: {
    tl: TEAL, br: BLUE, path: '',
    eyebrow: 'Hey there, I’m…',
    headline: 'Ryan Le<span class="dot">.</span>',
    line: `${currentRole.title} at ${currentRole.employer} and co&#8209;founder of ${ryanMeetup.name}, based in Brooklyn, NY.`,
  },
  about: {
    tl: BLUE, br: ROSE, path: 'about',
    eyebrow: 'About Ryan Le',
    headline: 'Engineer, organizer, and builder',
    line: `UNL software engineering grad. Organizing ${ryanMeetup.name} since ${ryanMeetup.founded}.`,
  },
  experience: {
    tl: TEAL, br: ROSE, path: 'experience',
    eyebrow: 'Experience',
    headline: `${currentRole.title} at ${currentRole.employer}`,
    line: 'Plus American Express, agency work, and running events on the side.',
  },
  skills: {
    tl: BLUE, br: TEAL, path: 'skills',
    eyebrow: 'Skills',
    headline: 'React, Next.js, TypeScript, Tailwind',
    line: 'Product UI systems, agent-assisted development, and creative ops.',
  },
  initiatives: {
    tl: VIOLET, br: TEAL, path: 'initiatives',
    eyebrow: 'Initiatives',
    headline: `${ryanMeetup.events} events, ${ryanMeetup.chapters} chapters`,
    line: `${ryanMeetup.name}, CrowdNeighborhoods, and ${ryanMeetup.pressFeatures} press features so far.`,
  },
  projects: {
    tl: ROSE, br: TEAL, path: 'projects',
    eyebrow: 'Projects',
    headline: 'Things I’ve built and shipped',
    line: 'Product UI, front-end builds, and creative work, with the stack behind each.',
  },
  contact: {
    tl: ROSE, br: BLUE, path: 'contact',
    eyebrow: 'Contact',
    headline: 'Let’s work on something',
    line: 'Freelance, full-time, events, or a creative collab. I read every message.',
  },
};

const dataUri = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const FONT = dataUri('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2');
const PORTRAIT = dataUri('public/profile.png', 'image/png');

const markup = ({ tl, br, path, eyebrow, headline, line }) => `
<style>
  @font-face { font-family: Inter; src: url(${FONT}) format('woff2'); font-weight: 100 900; }
  html, body { margin: 0; padding: 0; background: #050816; }
  .card { position: relative; width: 1200px; height: 630px; background: #050816; overflow: hidden; font-family: Inter, sans-serif; }
  .glow { position: absolute; border-radius: 50%; }
  .tl {
    left: -140px; top: -240px; width: 580px; height: 580px;
    background: radial-gradient(circle closest-side, rgba(${tl}, ${TOP_ALPHA}) 0%, rgba(5, 8, 22, 0) 100%);
  }
  .br {
    right: -150px; bottom: -215px; width: 730px; height: 730px;
    background: radial-gradient(circle closest-side, rgba(${br}, ${BOTTOM_ALPHA}) 0%, rgba(5, 8, 22, 0) 100%);
  }
  .panel {
    position: absolute; left: 55px; top: 55px; width: 1090px; height: 520px;
    box-sizing: border-box; overflow: hidden; border-radius: 40px;
    background: linear-gradient(135deg, #0a1120 0%, #05091a 100%);
    background-clip: padding-box;
    border: 2px solid rgba(148, 163, 184, 0.08);
  }
  .grid {
    position: absolute; left: -57px; top: -57px; width: 1200px; height: 630px;
    background-size: 72px 72px;
    background-image:
      linear-gradient(to right, rgba(148, 163, 184, 0.034) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(148, 163, 184, 0.034) 1px, transparent 1px);
  }
  .text {
    position: absolute; left: 53px; top: 0; bottom: 0; width: 560px;
    display: flex; flex-direction: column; justify-content: center; color: #f8fafc;
  }
  .eyebrow { font-size: 34px; font-weight: 700; color: rgb(${tl}); filter: brightness(1.45); margin: 0 0 14px; }
  .headline { font-size: ${path ? 60 : 96}px; font-weight: 800; line-height: 1.05; letter-spacing: -0.02em; margin: 0; }
  .dot { color: rgb(${tl}); filter: brightness(1.45); }
  .line { font-size: 27px; font-weight: 500; line-height: 1.35; color: #cbd5e1; margin: 26px 0 0; }
  .url { font-size: 30px; font-weight: 700; margin: 36px 0 0; }
  .dots {
    position: absolute; right: 225px; top: 38px; width: 270px; height: 270px;
    background-image: radial-gradient(circle, rgba(148, 163, 184, 0.35) 6px, transparent 7px);
    background-size: 27.5px 27.5px;
  }
  .portrait {
    position: absolute; right: 60px; top: 60px; width: 380px; height: 380px; border-radius: 50%;
    background: url(${PORTRAIT}) center / cover;
  }
</style>
<div class="card">
  <div class="glow tl"></div>
  <div class="glow br"></div>
  <div class="panel">
    <div class="grid"></div>
    <div class="dots"></div>
    <div class="portrait"></div>
    <div class="text">
      <p class="eyebrow">${eyebrow}</p>
      <h1 class="headline">${headline}</h1>
      <p class="line">${line}</p>
      <p class="url">ryanle.dev/${path}</p>
    </div>
  </div>
</div>`;

const render = async (routes, directory) => {
  const unknown = routes.filter((route) => !(route in CARDS));
  if (unknown.length) throw new Error(`No card defined for: ${unknown.join(', ')}`);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  for (const route of routes) {
    await page.setContent(markup(CARDS[route]));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${directory}/${route}.png`, clip: { x: 0, y: 0, width: 1200, height: 630 } });
    console.log(`${directory}/${route}.png`);
  }

  await browser.close();
};

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const routes = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CARDS);
  await render(routes, 'public/seo');
}

export { CARDS, markup, render };
