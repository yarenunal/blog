/**
 * CSS sözdizimi ve projects-data.js içindeki yerel medya yolları.
 * Harici adresleri .github/workflows içindeki lychee adımı kontrol eder.
 */
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
let failed = false;

function fail(message) {
  failed = true;
  console.error(message);
}

function checkCss() {
  let parse;
  try {
    ({ parse } = require("css-tree"));
  } catch (error) {
    fail("css-tree yüklenemedi. CI adımı paketi NODE_PATH ile kurmalı.");
    console.error(error.message);
    return;
  }

  const htmlPath = path.join(root, "index.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  const blocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];

  if (blocks.length === 0) {
    fail("index.html içinde <style> bloğu yok.");
    return;
  }

  blocks.forEach((match, index) => {
    const line = html.slice(0, match.index).split("\n").length;
    try {
      parse(match[1], {
        parseAtrulePrelude: true,
        parseRulePrelude: true,
        parseCustomProperty: true,
      });
    } catch (error) {
      fail(`CSS sözdizimi hatası, <style> #${index + 1}, satır ${line}: ${error.message}`);
    }
  });

  if (!failed) {
    console.log(`CSS tamam (${blocks.length} style bloğu).`);
  }
}

function checkLocalMedia() {
  const dataPath = path.join(root, "assets/projects-data.js");
  const lines = fs.readFileSync(dataPath, "utf8").split("\n");
  const missing = [];

  lines.forEach((line, index) => {
    if (/^\s*\*/.test(line)) return;
    const match = line.match(/\bsrc:\s*"([^"]+)"/);
    if (!match) return;
    const assetPath = match[1];
    if (/^https?:\/\//i.test(assetPath) || assetPath.includes("...")) return;
    const file = path.join(root, "assets", assetPath);
    if (!fs.existsSync(file)) {
      missing.push(`${dataPath}:${index + 1} → assets/${assetPath}`);
    }
  });

  if (missing.length > 0) {
    fail("Eksik yerel medya dosyaları:\n" + missing.map((item) => `  ${item}`).join("\n"));
    return;
  }

  console.log("Yerel medya yolları tamam.");
}

checkCss();
checkLocalMedia();

if (failed) process.exit(1);
