import fs from "node:fs";
import path from "node:path";
const origin = (
  process.env.VITE_SITE_URL ||
  process.env.CF_PAGES_URL ||
  ""
).replace(/\/$/, "");
if (origin && !/^https:\/\/[^/]+$/.test(origin))
  throw new Error("VITE_SITE_URL must be an HTTPS origin without a path.");
const routes = {
  "/consultation": [
    "Beauty Consultation | Pink Passion",
    "Discuss bridal, skin and hair care with Pink Passion. Prepare your consultation enquiry and send it on WhatsApp.",
  ],
  "/privacy": [
    "Privacy Policy | Pink Passion",
    "How Pink Passion handles website enquiries, WhatsApp appointment details and your privacy choices.",
  ],
  "/terms": [
    "Terms & Conditions | Pink Passion",
    "Information about appointment requests, confirmation, services and website use at Pink Passion.",
  ],
  "/": [
    "Pink Passion Beauty Parlour | Ladies Only",
    "Personal beauty care, hair styling and bridal services at Pink Passion Beauty Parlour, a ladies-only parlour in Thimmapuram, Andhra Pradesh.",
  ],
  "/services": [
    "Beauty Services | Pink Passion",
    "Explore facials, hair styling, grooming and bridal preparation at Pink Passion Beauty Parlour.",
  ],
  "/bridal": [
    "Bridal Services | Pink Passion",
    "Bridal makeup, mehendi, pre-bridal care and occasion styling at Pink Passion in Thimmapuram.",
  ],
  "/gallery": [
    "Gallery | Pink Passion",
    "Explore approved photographs from Pink Passion Beauty Parlour.",
  ],
  "/about": [
    "About | Pink Passion",
    "A ladies-only beauty parlour in Thimmapuram. Personal attention, comfort and care.",
  ],
  "/contact": [
    "Contact | Pink Passion",
    "Call 090302 32131 or book on WhatsApp. Find Pink Passion in Thimmapuram, Pedagummuluru, Andhra Pradesh.",
  ],
};
const template = fs.readFileSync("dist/index.html", "utf8");
for (const [route, [title, description]] of Object.entries(routes)) {
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${description}"/>`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${title}"/>`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${description}"/>`,
    );
  let tags = `<meta name="twitter:title" content="${title}"/><meta name="twitter:description" content="${description}"/>`;
  if (origin)
    tags += `<link rel="canonical" href="${origin}${route}"/><meta property="og:url" content="${origin}${route}"/><meta property="og:image" content="${origin}/images/hero-floral.webp"/><meta name="twitter:image" content="${origin}/images/hero-floral.webp"/>`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: "Pink Passion Beauty Parlour (Ladies Only)",
    telephone: "+919030232131",
    address: {
      "@type": "PostalAddress",
      streetAddress: "CPHX+X2 Thimmapuram, Pedagummuluru",
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    ...(origin ? { url: origin } : {}),
  };
  tags += `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
  html = html.replace("</head>", tags + "</head>");
  const dir = route === "/" ? "dist" : path.join("dist", route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}
fs.mkdirSync("dist/admin", { recursive: true });
fs.writeFileSync(
  "dist/admin/index.html",
  template.replace(
    "</head>",
    '<meta name="robots" content="noindex,nofollow"/></head>',
  ),
);
fs.writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nDisallow: /admin\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ""}`,
);
fs.writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
    origin
      ? Object.keys(routes)
          .map((r) => `<url><loc>${origin}${r}</loc></url>`)
          .join("")
      : ""
  }</urlset>`,
);
if (!origin)
  console.warn(
    "No public origin configured. Set VITE_SITE_URL or deploy on Cloudflare Pages to generate canonical and sitemap URLs.",
  );
