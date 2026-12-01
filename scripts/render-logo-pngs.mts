import puppeteer from "puppeteer";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOGO_DIR = path.resolve(__dirname, "../assets/logo-candidates/round6-selected/light");

/** Render the protected light-mode badge SVGs to PNGs with headless Chrome. */
async function main(): Promise<void> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();

    for (const variant of ["full", "mark", "icon"]) {
      const svg = fs.readFileSync(path.join(LOGO_DIR, `${variant}.svg`), "utf-8");
      const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
      const sizes = variant === "icon" ? [1024, 32, 16] : [1024];

      for (const size of sizes) {
        await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
        await page.setContent(
          `<!doctype html><html><head><style>html,body{margin:0;padding:0;overflow:hidden}img{display:block;width:${size}px;height:${size}px}</style></head><body><img src="${dataUrl}"/></body></html>`,
          { waitUntil: "load" }
        );
        await page.evaluate(() => document.fonts.ready);

        const suffix = size === 1024 ? "" : `-${size}`;
        const output = path.join(LOGO_DIR, `${variant}${suffix}.png`);
        await page.screenshot({
          path: output,
          clip: { x: 0, y: 0, width: size, height: size },
        });
        console.log(`✅ ${path.relative(path.resolve(__dirname, ".."), output)}`);
      }
    }

    await page.close();
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("Failed to render logo PNGs:", err);
  process.exit(1);
});
