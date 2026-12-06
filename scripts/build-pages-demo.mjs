import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { demo, demoManual, formatDate, warranty } from "../lib/store.ts";

const output = new URL("../out/pages-demo/", import.meta.url);
const assets = {
  "passport.css": "../app/globals.css",
  "passport-icon.svg": "../public/passport-icon.svg",
};

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const html = value => value.replace(/[&<>"']/g, character => entities[character]);
const publicRepairs = demo.repairs.filter(repair => repair.public);
const repairs = publicRepairs
  .toSorted((first, second) => second.date.localeCompare(first.date))
  .map(repair => `<li>
    <time datetime="${html(repair.date)}">${html(formatDate(repair.date))}</time>
    <strong>${html(repair.title)}</strong>
    <p>${html(repair.details)}</p>
  </li>`).join("\n");

const content = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="A sample product passport with warranty dates, an official manual, and repair history.">
  <title>Repair Passport · ${html(demo.name)}</title>
  <link rel="icon" href="./passport-icon.svg">
  <link rel="stylesheet" href="./passport.css">
</head>
<body>
  <header class="top">
    <nav class="shell nav" aria-label="Main">
      <span class="brand"><img width="36" height="36" src="./passport-icon.svg" alt="">Repair Passport</span>
      <a class="button secondary" href="#owner-dashboard">Owner Dashboard</a>
    </nav>
  </header>
  <main class="shell passport" id="public-passport">
    <section class="passport-header" aria-labelledby="sample-title">
      <p class="eyebrow">SAMPLE PRODUCT PASSPORT</p>
      <h1 id="sample-title">${html(demo.name)}</h1>
      <p>${html(demo.brand)} · ${html(demo.model)}</p>
    </section>
    <div class="passport-grid">
      <section class="panel">
        <h2>Warranty coverage</h2>
        <span class="badge">${html(warranty(demo))}</span>
        <dl>
          <div><dt>Purchase date</dt><dd>${html(formatDate(demo.purchased))}</dd></div>
          <div><dt>Warranty expiry</dt><dd>${html(formatDate(demo.expires))}</dd></div>
        </dl>
      </section>
      <section class="panel">
        <h2>Product manuals</h2>
        <ul class="records"><li><a href="${html(demoManual.href)}">${html(demoManual.name)}</a></li></ul>
      </section>
      <section class="panel full">
        <h2>Repair history</h2>
        ${repairs ? `<ul class="records">${repairs}</ul>` : "<p>No repairs have been shared.</p>"}
      </section>
    </div>
    <section class="workspace dashboard" id="owner-dashboard" aria-labelledby="owner-dashboard-title">
      <div class="dashboard-banner">
        <div>
          <h2 id="owner-dashboard-title">Owner Dashboard</h2>
          <p>Explore the product, documents, and repairs in this sample workspace.</p>
        </div>
        <a class="button ghost" href="#public-passport">View public passport</a>
      </div>
      <dl class="dashboard-stats" aria-label="Sample workspace overview">
        <div><dt>Products</dt><dd>1</dd></div>
        <div><dt>Documents</dt><dd>1</dd></div>
        <div><dt>Repairs logged</dt><dd>${publicRepairs.length}</dd></div>
      </dl>
      <div class="passport-grid">
        <article class="panel full product dashboard-product">
          <div class="product-head">
            <div>
              <p class="eyebrow">${html(demo.brand)}</p>
              <h3>${html(demo.name)}</h3>
              <p>Model ${html(demo.model)}</p>
            </div>
            <span class="badge">${html(warranty(demo))}</span>
          </div>
          <div class="product-tools">
            <details>
              <summary>Documents <span class="count">1</span></summary>
              <ul class="records"><li><a href="${html(demoManual.href)}">${html(demoManual.name)}</a><small>Public manual</small></li></ul>
            </details>
            <details>
              <summary>Repairs <span class="count">${publicRepairs.length}</span></summary>
              ${repairs ? `<ul class="records">${repairs}</ul>` : "<p>No repairs have been shared.</p>"}
            </details>
          </div>
        </article>
      </div>
    </section>
  </main>
  <footer class="shell footer">
    <span>Sample data for warranty and repair history</span>
  </footer>
</body>
</html>
`;

mkdirSync(output, { recursive: true });
for (const [name, source] of Object.entries(assets)) {
  copyFileSync(new URL(source, import.meta.url), new URL(name, output));
}
writeFileSync(new URL("index.html", output), content, "utf8");
