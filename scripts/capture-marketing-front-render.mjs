// Captures the pinned 3D viewer's Front view of the marketing S-style, with
// every overlay hidden, for PlanReveal's render layer. See
// public/photos/README.md ("s-style-front-3d.webp") for the cut-out and the
// measurement that turns it into FRONT_RENDER_MM.
//
// usage: npm run dev (viewer bundle in public/viewer3d), then
//   node scripts/capture-marketing-front-render.mjs http://localhost:5173 front.png
import { chromium } from 'playwright';

const [base, out] = process.argv.slice(2);
if (!base || !out) throw new Error('usage: capture-marketing-front-render.mjs <baseUrl> <out.png>');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1100, height: 1400 }, deviceScaleFactor: 3 });
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
// Build the link exactly as the editor's View in 3D does.
const path = await page.evaluate(async () => {
  const svg = await (await fetch('/marketing/custom-s-style-plan.axe.svg')).text();
  const { extractProjectFromSVG } = await import('/src/utils/svgExporter.ts');
  const { loadProject } = await import('/src/utils/presets.ts');
  const { buildViewer3DPath } = await import('/src/utils/viewer3dLink.ts');
  const result = loadProject(extractProjectFromSVG(svg));
  if (!result.ok) throw new Error(result.message);
  return buildViewer3DPath(result.project);
});
await page.goto(base + path, { waitUntil: 'networkidle' });
await page.waitForTimeout(6000);
await page.getByRole('button', { name: /^Front$/ }).click();
await page.waitForTimeout(3000);
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)) { visibility: hidden !important; }' });
await page.waitForTimeout(500);
await page.locator('canvas').first().screenshot({ path: out });
await browser.close();
