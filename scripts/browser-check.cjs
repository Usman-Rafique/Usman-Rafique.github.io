#!/usr/bin/env node
/**
 * Browser layout, responsiveness, automatic light/dark theme, no-JS,
 * accessibility, print-isolation, and screenshot checks for urafique.com.
 *
 * Usage:
 *   SITE_URL=http://127.0.0.1:4010 NODE_PATH=/tmp/site-qa/node_modules node scripts/browser-check.cjs
 */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");
const AxeBuilder = require("@axe-core/playwright").default;

const SITE_URL = (process.env.SITE_URL || "http://127.0.0.1:4010").replace(/\/$/, "");
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || "/tmp/revamp-screenshots";

const ROUTES = [
  { path: "/", name: "home" },
  { path: "/portfolio/", name: "work" },
  { path: "/publications/", name: "publications" },
  { path: "/year-archive/", name: "writing" },
  { path: "/experience/", name: "experience" },
  { path: "/cv/", name: "cv" },
  { path: "/teaching/", name: "teaching" },
  { path: "/news/", name: "news" },
  { path: "/scaling_llm/", name: "scaling_llm" },
  { path: "/llm-forge/", name: "llm_forge" },
  { path: "/posts/ac_experience/", name: "post_ac" },
];

const VIEWPORTS = [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 639, height: 844 },
  { width: 640, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 800 },
  { width: 1440, height: 900 },
];

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/opt/google/chrome/chrome",
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

async function waitForFontsAndImages(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.setAttribute("loading", "eager");
    });
    await Promise.all(
      Array.from(document.images).map(async (img) => {
        if (!img.complete) {
          await new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
          });
        }
        if (img.decode) {
          try {
            await img.decode();
          } catch (_) {}
        }
      })
    );
  });
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const executablePath = findChromeExecutable();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const errors = [];
  const summary = [];

  try {
    // 1. Standard light-mode responsive, asset & axe checks across routes
    for (const route of ROUTES) {
      const url = `${SITE_URL}${route.path}`;
      for (const vp of VIEWPORTS) {
        const fullMatrix = ["home", "work", "experience", "cv", "llm_forge"].includes(route.name);
        if (!fullMatrix && vp.width !== 390 && vp.width !== 1440) continue;

        const context = await browser.newContext({ viewport: vp, colorScheme: "light" });
        const page = await context.newPage();
        const failedRequests = [];
        const consoleErrors = [];

        page.on("requestfailed", (req) => {
          if (req.url().startsWith(SITE_URL)) {
            failedRequests.push(`${req.url()} (${req.failure()?.errorText || "failed"})`);
          }
        });
        page.on("response", (res) => {
          if (res.url().startsWith(SITE_URL) && res.status() >= 400) {
            failedRequests.push(`${res.url()} (HTTP ${res.status()})`);
          }
        });
        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        });

        await page.goto(url, { waitUntil: "networkidle" });
        await waitForFontsAndImages(page);

        const metrics = await page.evaluate(() => {
          const doc = document.documentElement;
          const brokenImgs = Array.from(document.images)
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute("src"));
          const navLinks = Array.from(document.querySelectorAll('nav[aria-label="Primary"] a')).map((a) =>
            a.textContent.trim()
          );
          const mainEl = document.querySelector("main");
          const mainRect = mainEl ? mainEl.getBoundingClientRect() : null;
          const firstLink = document.querySelector(".site-header__links a, main a");
          const linkColor = firstLink ? getComputedStyle(firstLink).color : null;
          const bgColor = getComputedStyle(document.body).backgroundColor;
          const scriptCount = document.querySelectorAll('script:not([type="application/ld+json"])').length;
          const selectedHeading = document.getElementById("heading-selected-research");
          const firstWorkRow = document.querySelector(".work-row");
          const bioLinksCount = document.querySelectorAll(".bio-links").length;
          const headerProfileLinks = Array.from(document.querySelectorAll(".site-header__links a")).map((a) =>
            a.textContent.trim()
          );
          return {
            overflow: doc.scrollWidth > doc.clientWidth + 1,
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            brokenImgs,
            navLinks,
            headerProfileLinks,
            bioLinksCount,
            mainWidth: mainRect ? Math.round(mainRect.width) : 0,
            linkColor,
            bgColor,
            scriptCount,
            selectedHeadingTop: selectedHeading ? Math.round(selectedHeading.getBoundingClientRect().top) : null,
            firstWorkRowTop: firstWorkRow ? Math.round(firstWorkRow.getBoundingClientRect().top) : null,
          };
        });

        if (metrics.overflow) {
          errors.push(`${route.path} @ ${vp.width}px: horizontal overflow (${metrics.scrollWidth} > ${metrics.clientWidth})`);
        }
        if (metrics.brokenImgs.length > 0) {
          errors.push(`${route.path} @ ${vp.width}px: broken images: ${metrics.brokenImgs.join(", ")}`);
        }
        if (failedRequests.length > 0) {
          errors.push(`${route.path} @ ${vp.width}px: failed local requests: ${failedRequests.join("; ")}`);
        }
        if (consoleErrors.length > 0) {
          errors.push(`${route.path} @ ${vp.width}px: console errors: ${consoleErrors.join("; ")}`);
        }
        if (metrics.navLinks.join("|") !== "Publications|Projects|Writing|Experience|CV") {
          errors.push(`${route.path} @ ${vp.width}px: unexpected nav links: ${metrics.navLinks.join(", ")}`);
        }
        if (metrics.headerProfileLinks.join("|") !== "Email|Google Scholar|GitHub|LinkedIn") {
          errors.push(`${route.path} @ ${vp.width}px: unexpected header profile links: ${metrics.headerProfileLinks.join(", ")}`);
        }
        if (route.name === "home" && metrics.bioLinksCount !== 0) {
          errors.push(`/: expected .bio-links removed from bio section, found ${metrics.bioLinksCount}`);
        }
        if (route.name === "home" && vp.width === 1440) {
          if (metrics.scriptCount !== 0) {
            errors.push(`/: expected 0 executable <script> tags, found ${metrics.scriptCount}`);
          }
          if (metrics.linkColor !== "rgb(43, 84, 126)") {
            errors.push(`/: expected Oxford light link color rgb(43, 84, 126), got ${metrics.linkColor}`);
          }
          if (metrics.selectedHeadingTop === null || metrics.selectedHeadingTop >= 820) {
            errors.push(`/: Selected Research heading not cleanly above the fold at 1440x900 (top=${metrics.selectedHeadingTop}px)`);
          }
          if (metrics.firstWorkRowTop === null || metrics.firstWorkRowTop >= 880) {
            errors.push(`/: First Selected Research entry not visible in first 1440x900 viewport (top=${metrics.firstWorkRowTop}px)`);
          }
        }

        // Capture required V3 screenshots
        if (route.name === "home" && (vp.width === 1440 || vp.width === 390)) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `home-${vp.width}-fold.png`),
            fullPage: false,
          });
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `home-${vp.width}-full.png`),
            fullPage: true,
          });
        } else if (route.name === "home" && vp.width === 1024) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, "home-1024-full.png"),
            fullPage: true,
          });
        } else if (vp.width === 1440 && ["work", "publications", "experience", "cv", "writing", "scaling_llm", "llm_forge", "post_ac"].includes(route.name)) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${route.name}-1440.png`),
            fullPage: true,
          });
        }

        // Run axe-core at desktop 1440 (light mode)
        if (vp.width === 1440) {
          const axe = await new AxeBuilder({ page }).analyze();
          const serious = axe.violations.filter((v) => ["critical", "serious"].includes(v.impact));
          if (serious.length > 0) {
            for (const v of serious) {
              errors.push(`${route.path} [light] axe [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
            }
          }
          const extra = route.name === "home"
            ? ` fold_heading=${metrics.selectedHeadingTop}px first_row=${metrics.firstWorkRowTop}px js=${metrics.scriptCount}`
            : "";
          summary.push(
            `light  ${route.path.padEnd(22)} main=${metrics.mainWidth}px overflow=${metrics.overflow} axe_serious=${serious.length}${extra}`
          );
        }

        await context.close();
      }
    }

    // 2. Automatic OS Dark Mode checks (zero JS, via prefers-color-scheme: dark)
    const darkChecks = [
      { path: "/", name: "home", viewports: [{ width: 1440, height: 900 }, { width: 390, height: 844 }] },
      { path: "/llm-forge/", name: "llm-forge", viewports: [{ width: 1440, height: 900 }] },
      { path: "/scaling_llm/", name: "scaling-llm", viewports: [{ width: 1440, height: 900 }] },
      { path: "/cv/", name: "cv", viewports: [{ width: 1440, height: 900 }] },
      { path: "/experience/", name: "experience", viewports: [{ width: 1440, height: 900 }] },
    ];

    for (const check of darkChecks) {
      for (const vp of check.viewports) {
        const ctx = await browser.newContext({ viewport: vp, colorScheme: "dark", javaScriptEnabled: false });
        const page = await ctx.newPage();
        await page.goto(`${SITE_URL}${check.path}`, { waitUntil: "networkidle" });
        await waitForFontsAndImages(page);

        const dm = await page.evaluate(() => {
          const doc = document.documentElement;
          const link = document.querySelector(".site-header__links a, main a");
          return {
            overflow: doc.scrollWidth > doc.clientWidth + 1,
            bgColor: getComputedStyle(document.body).backgroundColor,
            linkColor: link ? getComputedStyle(link).color : null,
          };
        });

        if (dm.overflow) {
          errors.push(`dark ${check.path} @ ${vp.width}px: horizontal overflow`);
        }
        if (dm.bgColor !== "rgb(17, 25, 34)") {
          errors.push(`dark ${check.path} @ ${vp.width}px: expected dark bg rgb(17, 25, 34), got ${dm.bgColor}`);
        }
        if (check.name === "home" && dm.linkColor !== "rgb(130, 184, 230)") {
          errors.push(`dark /: expected dark link rgb(130, 184, 230), got ${dm.linkColor}`);
        }

        if (check.name === "home") {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `home-dark-${vp.width}-fold.png`),
            fullPage: false,
          });
          if (vp.width === 1440) {
            await page.screenshot({
              path: path.join(SCREENSHOT_DIR, `home-dark-${vp.width}-full.png`),
              fullPage: true,
            });
          }
        } else if (check.name === "llm-forge" || check.name === "scaling-llm") {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${check.name}-dark-1440-full.png`),
            fullPage: true,
          });
        }

        if (vp.width === 1440) {
          // Run axe with JS enabled in a separate dark context because axe injects script
          await ctx.close();
          const axeCtx = await browser.newContext({ viewport: vp, colorScheme: "dark" });
          const axePage = await axeCtx.newPage();
          await axePage.goto(`${SITE_URL}${check.path}`, { waitUntil: "networkidle" });
          await waitForFontsAndImages(axePage);
          const axe = await new AxeBuilder({ page: axePage }).analyze();
          const serious = axe.violations.filter((v) => ["critical", "serious"].includes(v.impact));
          if (serious.length > 0) {
            for (const v of serious) {
              errors.push(`${check.path} [dark] axe [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
            }
          }
          summary.push(`dark   ${check.path.padEnd(22)} bg=${dm.bgColor} overflow=${dm.overflow} axe_serious=${serious.length}`);
          await axeCtx.close();
        } else {
          await ctx.close();
        }
      }
    }

    // 3. Zero-JS Mobile Side Drawer interaction checks (Light & Dark)
    for (const scheme of ["light", "dark"]) {
      const mCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        colorScheme: scheme,
        javaScriptEnabled: false,
      });
      const mPage = await mCtx.newPage();
      await mPage.goto(`${SITE_URL}/`, { waitUntil: "networkidle" });
      await waitForFontsAndImages(mPage);

      const before = await mPage.evaluate(() => ({
        desktopNavHidden: getComputedStyle(document.querySelector(".site-nav")).display === "none",
        desktopLinksHidden: getComputedStyle(document.querySelector(".site-header__links")).display === "none",
        menuVisible: getComputedStyle(document.querySelector(".mobile-menu")).display !== "none",
        isOpen: document.querySelector(".mobile-menu").hasAttribute("open"),
      }));
      if (!before.desktopNavHidden || !before.desktopLinksHidden || !before.menuVisible || before.isOpen) {
        errors.push(`mobile drawer [${scheme}] initial state invalid: ${JSON.stringify(before)}`);
      }

      await mPage.click(".mobile-menu__button--open");
      await mPage.waitForTimeout(260);
      const openState = await mPage.evaluate(() => {
        const drawer = document.querySelector(".mobile-menu__drawer");
        const rect = drawer ? drawer.getBoundingClientRect() : null;
        const links = Array.from(document.querySelectorAll(".mobile-menu__drawer a")).map((a) => a.textContent.trim());
        const firstLink = document.querySelector('.mobile-menu__drawer a[href*="publications"]');
        const linkRect = firstLink ? firstLink.getBoundingClientRect() : null;
        const hitEl = linkRect ? document.elementFromPoint(linkRect.left + 10, linkRect.top + 10) : null;
        return {
          isOpen: document.querySelector(".mobile-menu").hasAttribute("open"),
          drawerWidth: rect ? Math.round(rect.width) : 0,
          links,
          linkClickable: hitEl === firstLink,
        };
      });
      if (!openState.isOpen || openState.drawerWidth < 200 || !openState.linkClickable) {
        errors.push(`mobile drawer [${scheme}] open state invalid: ${JSON.stringify(openState)}`);
      }
      const expectedDrawerLinks = ["Home", "Publications", "Projects", "Writing", "Experience", "CV", "Email", "Google Scholar", "GitHub", "LinkedIn"];
      if (openState.links.join("|") !== expectedDrawerLinks.join("|")) {
        errors.push(`mobile drawer [${scheme}] links mismatch: ${openState.links.join(", ")}`);
      }

      await mPage.screenshot({
        path: path.join(SCREENSHOT_DIR, `home-${scheme === "dark" ? "dark-" : ""}390-menu-open.png`),
        fullPage: false,
      });

      await mPage.click(".mobile-menu__button--close");
      const closedAgain = await mPage.evaluate(() => !document.querySelector(".mobile-menu").hasAttribute("open"));
      if (!closedAgain) {
        errors.push(`mobile drawer [${scheme}] failed to close on Close button click`);
      }
      summary.push(`mobile [${scheme.padEnd(5)}] drawer_width=${openState.drawerWidth}px clickable=${openState.linkClickable} closed=${closedAgain}`);
      await mCtx.close();
    }

    // 4. Print stylesheet isolation check (even when OS is in dark mode!)
    const printCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" });
    const printPage = await printCtx.newPage();
    await printPage.goto(`${SITE_URL}/cv/`, { waitUntil: "networkidle" });
    await printPage.emulateMedia({ media: "print", colorScheme: "dark" });
    const printColors = await printPage.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      fg: getComputedStyle(document.body).color,
    }));
    if (printColors.bg !== "rgb(255, 255, 255)" || printColors.fg !== "rgb(0, 0, 0)") {
      errors.push(`print /cv/ under dark OS: expected white bg / black text, got bg=${printColors.bg} fg=${printColors.fg}`);
    }
    await printPage.pdf({ path: path.join(SCREENSHOT_DIR, "cv-print.pdf"), format: "Letter", printBackground: false });
    await printCtx.close();
  } finally {
    await browser.close();
  }

  console.log("Browser Check Summary:");
  for (const line of summary) console.log("  " + line);

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} browser check error(s):`);
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }
  console.log(`\nALL BROWSER CHECKS PASSED. Screenshots saved in ${SCREENSHOT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
