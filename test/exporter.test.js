import test from "node:test";
import assert from "node:assert/strict";
import { generateEmailHtml } from "../src/exporter.js";

test("generateEmailHtml escapes content and keeps button href", () => {
  const project = {
    title: "Test <newsletter>",
    blocks: [
      {
        id: "1",
        type: "text",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 4,
        props: { content: "<script>alert('x')</script>" }
      },
      {
        id: "2",
        type: "button",
        col: 1,
        row: 6,
        colSpan: 6,
        rowSpan: 3,
        props: { label: "CTA", href: "https://example.com" }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /&lt;script&gt;alert\(&#39;x&#39;\)&lt;\/script&gt;/);
  assert.match(html, /href="https:\/\/example.com"/);
  assert.match(html, /<title>Test &lt;newsletter&gt;<\/title>/);
  assert.match(html, /max-width:600px/);
  assert.match(html, /@media only screen and \(max-width: 600px\)/);
  assert.match(html, /\.stack-col/);
});

test("generateEmailHtml renders imageText layout with image on right", () => {
  const project = {
    title: "Image Text",
    blocks: [
      {
        id: "1",
        type: "imageText",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          subBlocks: {
            text: { title: "Sekcja", content: "Opis" },
            image: { src: "https://example.com/img.jpg", alt: "Zdjecie" },
            settings: { layout: "right-left", imageRatio: 40 }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /width:40%/);
  assert.match(html, /width:60%/);
  assert.match(html, /https:\/\/example.com\/img.jpg/);
});

test("generateEmailHtml renders imageText layout with image on top", () => {
  const project = {
    title: "Image Top",
    blocks: [
      {
        id: "1",
        type: "imageText",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          subBlocks: {
            text: { title: "Naglowek", content: "Opis sekcji" },
            image: { src: "https://example.com/top.jpg", alt: "Top" },
            settings: { layout: "top-bottom", imageRatio: 60 }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /https:\/\/example.com\/top.jpg/);
  assert.match(html, /Naglowek/);
  assert.ok(html.indexOf("top.jpg") < html.indexOf("Naglowek"));
});

test("generateEmailHtml renders promo CTA preset", () => {
  const project = {
    title: "Promo",
    blocks: [
      {
        id: "1",
        type: "promoCta",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          subBlocks: {
            content: { eyebrow: "Nowosc", title: "Oferta specjalna", description: "Tylko do konca tygodnia" },
            cta: { label: "Kup teraz", href: "https://example.com/promo" },
            style: { backgroundColor: "#f5efe8" }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /Oferta specjalna/);
  assert.match(html, /Kup teraz/);
  assert.match(html, /https:\/\/example.com\/promo/);
});

test("generateEmailHtml renders twoProducts preset", () => {
  const project = {
    title: "Products",
    blocks: [
      {
        id: "1",
        type: "twoProducts",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 10,
        props: {
          subBlocks: {
            heading: { text: "Bestsellery" },
            productA: { title: "A", price: "100 PLN", href: "https://example.com/a", image: "https://example.com/a.jpg" },
            productB: { title: "B", price: "200 PLN", href: "https://example.com/b", image: "https://example.com/b.jpg" }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /Bestsellery/);
  assert.match(html, /https:\/\/example.com\/a.jpg/);
  assert.match(html, /https:\/\/example.com\/b.jpg/);
});

test("generateEmailHtml renders bannerTiles preset", () => {
  const project = {
    title: "Banner Tiles",
    blocks: [
      {
        id: "1",
        type: "bannerTiles",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 12,
        props: {
          subBlocks: {
            banner: { title: "Nowa kolekcja", subtitle: "Sprawdz top kategorie", image: "https://example.com/banner.jpg" },
            tile1: { title: "Akcesoria", href: "https://example.com/akcesoria" },
            tile2: { title: "Ubrania", href: "https://example.com/ubrania" },
            tile3: { title: "Outlet", href: "https://example.com/outlet" }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /Nowa kolekcja/);
  assert.match(html, /https:\/\/example.com\/banner.jpg/);
  assert.match(html, /https:\/\/example.com\/outlet/);
});

test("generateEmailHtml renders bannerTiles with dynamic tile count", () => {
  const project = {
    title: "Banner Tiles Dynamic",
    blocks: [
      {
        id: "1",
        type: "bannerTiles",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 12,
        props: {
          subBlocks: {
            banner: { title: "Kolekcja", subtitle: "Wiecej kafelkow", image: "https://example.com/banner.jpg" },
            tile1: { title: "A", href: "https://example.com/a" },
            tile2: { title: "B", href: "https://example.com/b" },
            tile3: { title: "C", href: "https://example.com/c" },
            tile4: { title: "D", href: "https://example.com/d" }
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /https:\/\/example.com\/d/);
  assert.match(html, />D<\/a>/);
});

test("generateEmailHtml renders overlay button inside target block", () => {
  const project = {
    title: "Overlay",
    blocks: [
      {
        id: "hero1",
        type: "hero",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          title: "Naglowek",
          subtitle: "Sekcja",
          backgroundColor: "#eeeeee",
          textColor: "#111111"
        }
      },
      {
        id: "btn1",
        type: "button",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          label: "Kliknij",
          href: "https://example.com/overlay",
          backgroundColor: "#111111",
          textColor: "#ffffff",
          overlay: {
            enabled: true,
            targetBlockId: "hero1",
            position: "bottom-right"
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /https:\/\/example.com\/overlay/);
  assert.match(html, /margin:8px 0; text-align:right;/);
  assert.match(html, /text-align:right;/);
});

test("generateEmailHtml resolves overlay target when explicit target is missing", () => {
  const project = {
    title: "Overlay Fallback",
    blocks: [
      {
        id: "heroA",
        type: "hero",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          title: "Hero",
          subtitle: "Opis",
          backgroundColor: "#eeeeee",
          textColor: "#111111"
        }
      },
      {
        id: "btnA",
        type: "button",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 8,
        props: {
          label: "Kliknij",
          href: "https://example.com/fallback",
          overlay: {
            enabled: true,
            targetBlockId: "",
            position: "center"
          }
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /https:\/\/example.com\/fallback/);
  assert.match(html, /margin:8px 0; text-align:center;/);
  assert.match(html, /text-align:center;/);
});

test("generateEmailHtml honors contain fit for image blocks", () => {
  const project = {
    title: "Image Fit",
    blocks: [
      {
        id: "img1",
        type: "image",
        col: 1,
        row: 1,
        colSpan: 12,
        rowSpan: 10,
        props: {
          src: "https://example.com/photo.jpg",
          alt: "Foto",
          fit: "contain"
        }
      }
    ]
  };

  const html = generateEmailHtml(project);

  assert.match(html, /object-fit:contain/);
  assert.match(html, /height:240px/);
});

