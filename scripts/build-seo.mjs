// Generates SEO files from the PRODUCTS array in public/index.html:
//   public/products/<slug>/index.html   (one crawlable page per product)
//   public/category/<slug>/index.html   (one crawlable page per category)
//   public/sitemap.xml, public/robots.txt
// and refreshes the SEO block in <head> and the "Collections" footer links of public/index.html.
// Run:  node scripts/build-seo.mjs
import fs from "node:fs";
import path from "node:path";

const SITE = "https://www.hideandcrafts.com";
const PHONE = "923375825391";
const EMAIL = "info@hideandcrafts.com";
const TODAY = new Date().toISOString().slice(0, 10);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const pub = path.join(root, "public");
const htmlPath = path.join(pub, "index.html");
let html = fs.readFileSync(htmlPath, "utf8");

// ---- read data out of index.html ----
const m = html.match(/const CATEGORIES = (\[.*?\]);/s);
const CATEGORIES = JSON.parse(m[1]);
const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const a = html.indexOf("const PRODUCTS = [");
const b = html.indexOf("\n];", a);
const PRODUCTS = new Function("SIZES", html.slice(a, b + 3).replace("const PRODUCTS =", "return") + "")(SIZES);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const abs = (p) => (p.startsWith("http") ? p : `${SITE}/${p.replace(/^\//, "")}`);

// unique slugs
const used = new Set();
PRODUCTS.forEach((p, i) => {
  let s = slugify(p.title); if (s.length > 80) { s = s.slice(0, 80); s = s.slice(0, Math.max(s.lastIndexOf("-"), 40)); }
  if (used.has(s)) s += "-" + (i + 1);
  used.add(s);
  p.slug = s;
  p.catSlug = slugify(p.cat);
});

const CAT_INFO = {
  "Superhero Costumes": ["Leather Superhero-Style Costumes & Armor Suits", "Handcrafted genuine leather costume suits with armor-style paneling, made to order by Hide & Craft in Sialkot, Pakistan."],
  "Superhero Jackets": ["Superhero-Style Leather Jackets", "Bold, armor-inspired genuine leather jackets for riders and fans of heroic style. Handmade to order in Pakistan with custom size and colour options."],
  "Indian Embroidered Leather Jackets": ["Embroidered Leather Biker Jackets", "Vintage-style embroidered genuine leather biker and cafe racer jackets, handcrafted in Sialkot, Pakistan and shipped worldwide."],
  "Motorbike Jackets Men": ["Men's Leather Motorbike Jackets", "Genuine leather men's motorbike and cafe racer jackets with protective styling, handcrafted by Hide & Craft with free delivery to the USA."],
  "Motorbike Jackets Women": ["Women's Leather Motorbike Jackets", "Tailored women's genuine leather motorcycle jackets made to order by Hide & Craft."],
  "Fashion Sheepskin Men": ["Men's Genuine Sheepskin Leather Jackets", "Soft, durable men's sheepskin leather jackets: cafe racer, bomber, moto and shirt-collar styles handcrafted in Pakistan."],
  "Fashion Sheepskin Women": ["Women's Genuine Sheepskin Leather Jackets", "Women's sheepskin leather moto, bomber, cropped and cafe racer jackets with a supple feel and tailored fit, made to order."],
  "Motorbike Suits Men": ["Men's Leather Motorbike Racing Suits", "Genuine leather one-piece and two-piece motorbike racing suits with protective panels, handcrafted by Hide & Craft."],
  Accessories: ["Leather Accessories", "Handcrafted leather accessories by Hide & Craft."],
};

const usedCats = CATEGORIES.filter((c) => PRODUCTS.some((p) => p.cat === c));

// ---- shared page chrome ----
const CSS = `:root{--bg:#FBF8F2;--ink:#514A43;--mute:#7a6f65;--line:#E5DED3;--brand:#B98255;--tan:#986B45;--soft:#EDE1D0}*{box-sizing:border-box;margin:0}body{font:16px/1.65 Inter,system-ui,-apple-system,Segoe UI,sans-serif;background:var(--bg);color:var(--ink)}a{color:inherit}img{max-width:100%;display:block}.wrap{max-width:1100px;margin:0 auto;padding:0 18px}header{background:#FBF8F2;border-bottom:1px solid var(--line)}header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:8px;padding-bottom:8px}header nav{display:flex;gap:6px;flex-wrap:wrap}header nav a{color:#49372B;padding:8px 11px;border-radius:8px;text-decoration:none;font-weight:500;font-size:15px}header nav a:hover{background:#EDE1D0}h1,h2{line-height:1.2;font-weight:700;color:#49372B;font-family:'Playfair Display',Georgia,serif}h1{font-size:clamp(26px,4vw,38px);margin:8px 0 10px}h2{font-size:22px;margin:28px 0 10px}.crumbs{font-size:14px;color:var(--mute);padding:16px 0 0}.crumbs a{color:var(--mute)}.btn{display:inline-block;background:var(--brand);color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600;margin:4px 8px 4px 0}.btn.wa{background:#1fa358;color:#fff}.was{color:#8a8f97;font-weight:500;text-decoration:line-through;text-decoration-color:#d80000;text-decoration-thickness:2px;margin-right:8px}.now{color:#c40000}.sale{background:#9b2f2f;color:#fff;text-align:center;padding:8px 12px;font-weight:700;letter-spacing:1px}.btn.alt{background:#D2B47C;color:#49372B;border:0}.price{font-weight:800;color:#49372B;font-size:26px;margin:6px 0 14px}.pd{display:grid;grid-template-columns:1fr 1fr;gap:34px;padding:12px 0 30px}.pd img.main{width:100%;border-radius:12px;border:1px solid var(--line);background:#fff}.thumbs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.thumbs img{border-radius:8px;border:1px solid var(--line);background:#fff}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px;margin:18px 0 30px}.card{display:block;background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden;text-decoration:none}.card img{width:100%;aspect-ratio:4/5;object-fit:cover;background:#fff}.card div{padding:10px 12px 14px}.card h3{font-size:15px;line-height:1.3;margin-bottom:4px}.card span{font-weight:700;color:var(--brand)}ul.f{padding-left:20px;margin:6px 0 14px}ul.f li{margin-bottom:6px}footer{background:#695343;color:#F1E8DA;padding:30px 0;margin-top:30px;font-size:14px}footer a{color:#fff;margin-right:14px}@media(max-width:760px){.pd{grid-template-columns:1fr}}`;

const head = ({ title, desc, url, image, type = "website", extra = "" }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:site_name" content="HIDE & CRAFT">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
${extra}<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet"><style>${CSS}</style>
</head>
<body>
<header><div class="wrap"><a href="/"><img src="/logo.png" alt="HIDE &amp; CRAFT" width="56" height="56" style="height:52px;width:auto;border-radius:8px"></a>
<nav><a href="/">Home</a><a href="/#shop">Shop</a>${usedCats.slice(0, 4).map((c) => `<a href="/category/${slugify(c)}/">${esc(c)}</a>`).join("")}<a href="/#contact">Contact</a></nav></div></header>
<main class="wrap">`;

const foot = `</main>
<footer><div class="wrap"><p><strong>HIDE &amp; CRAFT</strong> · Handcrafted genuine leather jackets · Main Daska Road, Sialkot, Pakistan</p>
<p style="margin-top:8px"><a href="/">Home</a><a href="/#shipping">Shipping</a><a href="/#returns">Returns</a><a href="/#custom">Custom orders</a><a href="/#contact">Contact</a>${usedCats.map((c) => `<a href="/category/${slugify(c)}/">${esc(c)}</a>`).join("")}</p>
<p style="margin-top:8px">${EMAIL} · +92 337 5825391</p></div></footer>
<script>(function(){var E=new Date("2027-01-10T23:59:59+05:00").getTime();if(Date.now()>=E)return;var r=function(n){n=Math.round(n*90)/100;return n%1?n.toFixed(2):String(n)};document.querySelectorAll("[data-p]").forEach(function(e){var o=+e.dataset.p;e.innerHTML='<span class="was">$'+o+'</span><span class="now">$'+r(o)+' USD</span>'});var b=document.createElement("div");b.className="sale";b.innerHTML='NEW YEAR SALE: 10% OFF EVERY PRODUCT. <a href="/" style="color:#fff">See the countdown</a>';document.body.insertBefore(b,document.body.firstChild)})();</script>
<script src="/chat.js" defer></script>
</body></html>
`;

const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>\n`;
const crumbLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it[0], item: it[1] })) });

const trim = (s, n) => {
  s = s.replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const sp = cut.lastIndexOf(" ");
  return cut.slice(0, sp > n * 0.5 ? sp : n).replace(/[,.;:\s]+$/, "") + "…";
};
const LABELS = ["Material", "Design Details", "Pockets & Hardware", "Fit & Finish", "Jacket Details", "Pants Details", "Color", "Collar", "Closure", "Pockets", "Details"];
function splitDesc(d) {
  d = d.replace(/ Custom size and colour available - message us on WhatsApp\.?$/, "");
  const re = new RegExp(`\\s(?=(?:${LABELS.map((l) => l.replace(/&/g, "&")).join("|")}): )`, "g");
  const parts = d.split(re);
  return { intro: parts[0], bullets: parts.slice(1) };
}
const imgs = (p) => (p.images && p.images.length ? p.images : []).map(abs);

fs.rmSync(path.join(pub, "products"), { recursive: true, force: true });
fs.rmSync(path.join(pub, "category"), { recursive: true, force: true });

// ---- product list used by the chat assistant (src/pages/api/chat.ts) ----
fs.mkdirSync(path.join(root, "src", "data"), { recursive: true });
fs.writeFileSync(path.join(root, "src", "data", "catalog.json"), JSON.stringify(PRODUCTS.map((p) => ({ title: p.title, cat: p.cat, price: p.price, url: `${SITE}/products/${p.slug}/`, desc: p.desc.slice(0, 220) }))) + "\n");

// ---- product pages ----
for (const p of PRODUCTS) {
  const url = `${SITE}/products/${p.slug}/`;
  const catUrl = `${SITE}/category/${p.catSlug}/`;
  const im = imgs(p);
  const { intro, bullets } = splitDesc(p.desc);
  const metaDesc = trim(`${p.title} – $${p.price} USD. ${intro}`, 158);
  const title = p.title.length > 58 ? p.title : `${p.title} | HIDE & CRAFT`;
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    image: im,
    description: trim(p.desc, 5000),
    sku: p.slug,
    category: p.cat,
    brand: { "@type": "Brand", name: "Hide & Craft" },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: String(p.price),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "HIDE & CRAFT" },
    },
  };
  const wa = `https://wa.me/${PHONE}?text=${encodeURIComponent(`Hello HIDE & CRAFT, I want to order: ${p.title} ($${p.price} USD). ${url}`)}`;
  const body = `${head({ title, desc: metaDesc, url, image: im[0] || `${SITE}/banner.jpg`, type: "product", extra: ld(product) + ld(crumbLd([["Home", SITE + "/"], [p.cat, catUrl], [p.title, url]])) })}
<p class="crumbs"><a href="/">Home</a> › <a href="/category/${p.catSlug}/">${esc(p.cat)}</a> › ${esc(p.title)}</p>
<div class="pd"><div>${im[0] ? `<img class="main" src="/${p.images[0]}" alt="${esc(p.title)}" width="800" height="1000">` : ""}${im.length > 1 ? `<div class="thumbs">${p.images.slice(1).map((s, i) => `<img src="/${s}" alt="${esc(p.title)} – view ${i + 2}" loading="lazy">`).join("")}</div>` : ""}</div>
<div><h1>${esc(p.title)}</h1><p class="price" data-p="${p.price}">$${p.price} USD</p>
<p>${esc(intro)}</p>${bullets.length ? `<h2>Product details</h2><ul class="f">${bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
<p><strong>Available sizes:</strong> ${(p.sizes || SIZES).join(", ")}. Custom size and colour available – <a href="/images/size-guide.jpg">view our size guide</a>.</p>
<p><strong>Delivery:</strong> Made fresh to order in Sialkot, Pakistan in 7–10 working days. Free delivery to the USA, worldwide shipping available.</p>
<p style="margin-top:16px"><a class="btn wa" href="${wa}" rel="noopener">Order on WhatsApp</a><a class="btn alt" href="mailto:${EMAIL}?subject=${encodeURIComponent("Order: " + p.title)}">Order by email</a><a class="btn alt" href="/#shop">Browse the shop</a></p></div></div>
${foot}`;
  const dir = path.join(pub, "products", p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), body);
}

// ---- category pages ----
for (const c of usedCats) {
  const slug = slugify(c);
  const list = PRODUCTS.filter((p) => p.cat === c);
  const [h1, intro] = CAT_INFO[c] || [c, `${c} by Hide & Craft.`];
  const url = `${SITE}/category/${slug}/`;
  const title = trim(`${h1} | HIDE & CRAFT`, 70);
  const desc = trim(`${intro} ${list.length} styles from $${Math.min(...list.map((p) => p.price))} USD.`, 158);
  const itemList = { "@context": "https://schema.org", "@type": "ItemList", name: h1, itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/products/${p.slug}/`, name: p.title })) };
  const body = `${head({ title, desc, url, image: imgs(list[0])[0] || `${SITE}/banner.jpg`, extra: ld(itemList) + ld(crumbLd([["Home", SITE + "/"], [c, url]])) })}
<p class="crumbs"><a href="/">Home</a> › ${esc(c)}</p>
<h1>${esc(h1)}</h1><p style="max-width:70ch;color:var(--mute)">${esc(intro)} Every piece is made to order from genuine leather, with custom size and colour options and free delivery to the USA.</p>
<div class="grid">${list.map((p) => `<a class="card" href="/products/${p.slug}/"><img src="/${p.images[0]}" alt="${esc(p.title)}" loading="lazy" width="400" height="500"><div><h3>${esc(p.title)}</h3><span data-p="${p.price}">$${p.price} USD</span></div></a>`).join("")}</div>
<p><a class="btn" href="/#shop">View the full shop</a> <a class="btn wa" href="https://wa.me/${PHONE}">Ask on WhatsApp</a></p>
${foot}`;
  const dir = path.join(pub, "category", slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), body);
}

// ---- sitemap + robots ----
const urls = [[`${SITE}/`, "1.0"], ...usedCats.map((c) => [`${SITE}/category/${slugify(c)}/`, "0.8"]), ...PRODUCTS.map((p) => [`${SITE}/products/${p.slug}/`, "0.7"])];
fs.writeFileSync(
  path.join(pub, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr]) => `<url><loc>${u}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`
);
fs.writeFileSync(path.join(pub, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /blog/\nDisallow: /about\nDisallow: /rss.xml\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ---- home page <head> block ----
const org = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: "HIDE & CRAFT", description: "Handcrafted genuine leather jackets and custom apparel made to order in Sialkot, Pakistan." },
    {
      "@type": "Organization",
      "@id": SITE + "/#org",
      name: "HIDE & CRAFT",
      alternateName: "Hide & Craft",
      url: SITE + "/",
      logo: SITE + "/logo.png",
      image: SITE + "/banner.jpg",
      email: EMAIL,
      telephone: "+92 337 5825391",
      address: { "@type": "PostalAddress", streetAddress: "Main Daska Road", addressLocality: "Sialkot", addressCountry: "PK" },
      sameAs: [
        "https://www.facebook.com/profile.php?id=61590935702614",
        "https://www.instagram.com/hidencrafts/",
        "https://www.pinterest.com/hidencrafts/",
        "https://www.youtube.com/@HidenCrafts",
      ],
      contactPoint: { "@type": "ContactPoint", telephone: "+92 337 5825391", email: EMAIL, contactType: "customer service", availableLanguage: ["English", "Urdu"] },
    },
  ],
};
const homeTitle = "Handcrafted Genuine Leather Jackets for Men & Women | HIDE & CRAFT";
const homeDesc = "Buy handcrafted genuine leather jackets, sheepskin jackets, motorbike jackets and racing suits. Made to order in Sialkot, Pakistan with custom sizes and free delivery to the USA.";
const seoBlock = `<!-- SEO:START -->
<link rel="canonical" href="${SITE}/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="keywords" content="leather jackets, genuine leather jacket, sheepskin jacket, motorcycle jacket, biker jacket, cafe racer jacket, leather racing suit, custom leather jacket, Sialkot leather">
<meta property="og:site_name" content="HIDE & CRAFT">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(homeTitle)}">
<meta property="og:description" content="${esc(homeDesc)}">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${SITE}/banner.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(homeTitle)}">
<meta name="twitter:description" content="${esc(homeDesc)}">
<meta name="twitter:image" content="${SITE}/banner.jpg">
${ld(org)}<!-- SEO:END -->`;
html = html.replace(/<title>.*?<\/title>/s, `<title>${esc(homeTitle)}</title>`);
html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(homeDesc)}">`);
if (html.includes("<!-- SEO:START -->")) html = html.replace(/<!-- SEO:START -->.*?<!-- SEO:END -->/s, seoBlock);
else html = html.replace("</title>", "</title>\n" + seoBlock).replace(/(<title>.*?<\/title>)\n(<!-- SEO:START -->.*?<!-- SEO:END -->)\n(<meta name="description"[^>]*>)/s, "$1\n$3\n$2");

// ---- footer collections (real links so crawlers can find every category) ----
const coll = `<!-- COLLECTIONS:START --><div><h3>Collections</h3>${usedCats.map((c) => `<a href="/category/${slugify(c)}/">${esc(c)}</a>`).join("")}</div><!-- COLLECTIONS:END -->`;
if (html.includes("<!-- COLLECTIONS:START -->")) html = html.replace(/<!-- COLLECTIONS:START -->.*?<!-- COLLECTIONS:END -->/s, coll);
else html = html.replace('<div><h3>Info</h3>', coll + '\n<div><h3>Info</h3>');
fs.writeFileSync(htmlPath, html);
console.log(`products: ${PRODUCTS.length}, categories: ${usedCats.length}, urls: ${urls.length}`);
