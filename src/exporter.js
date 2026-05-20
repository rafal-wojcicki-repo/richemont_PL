function escapeHtml(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getImageTextConfig(props = {}) {
  const subBlocks = props.subBlocks ?? {};
  const settings = subBlocks.settings ?? {};
  const legacyLayout =
    settings.imagePosition === "right" || props.imagePosition === "right"
      ? "right-left"
      : settings.imagePosition === "left" || props.imagePosition === "left"
        ? "left-right"
        : "left-right";
  const layout = settings.layout ?? props.layout ?? legacyLayout;
  const legacyRatio = Number.parseInt(String(props.ratio ?? "50-50").split("-")[0], 10);
  const imageRatio = Math.max(20, Math.min(80, Number(settings.imageRatio ?? props.imageRatio ?? legacyRatio) || 50));

  return { layout, imageRatio };
}

function getPresetSubBlocks(blockType, props = {}) {
  const subBlocks = props.subBlocks ?? {};
  if (Object.keys(subBlocks).length > 0) {
    return subBlocks;
  }

  if (blockType === "imageText") {
    const { layout, imageRatio } = getImageTextConfig(props);
    return {
      text: { title: props.title ?? "", content: props.content ?? "" },
      image: { src: props.src ?? "", alt: props.alt ?? "" },
      settings: { layout, imageRatio }
    };
  }

  if (blockType === "promoCta") {
    return {
      content: { eyebrow: props.eyebrow ?? "", title: props.title ?? "", description: props.content ?? "" },
      cta: { label: props.ctaLabel ?? "", href: props.ctaHref ?? "" },
      style: { backgroundColor: props.backgroundColor ?? "#f5efe8" }
    };
  }

  if (blockType === "twoProducts") {
    return {
      heading: { text: props.heading ?? "" },
      productA: { title: props.leftTitle ?? "", price: props.leftPrice ?? "", href: props.leftHref ?? "", image: props.leftImage ?? "" },
      productB: { title: props.rightTitle ?? "", price: props.rightPrice ?? "", href: props.rightHref ?? "", image: props.rightImage ?? "" }
    };
  }

  if (blockType === "bannerTiles") {
    return {
      banner: { title: props.bannerTitle ?? "", subtitle: props.bannerSubtitle ?? "", image: props.bannerImage ?? "" },
      tile1: { title: props.tile1Title ?? "", href: props.tile1Href ?? "" },
      tile2: { title: props.tile2Title ?? "", href: props.tile2Href ?? "" },
      tile3: { title: props.tile3Title ?? "", href: props.tile3Href ?? "" }
    };
  }

  return {};
}

function renderBlock(block) {
  const props = block.props ?? {};

  switch (block.type) {
    case "hero":
      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${escapeHtml(props.backgroundColor ?? "#f4f4f4")};">
          <tr>
            <td style="padding:24px; font-family:Arial, sans-serif; color:${escapeHtml(props.textColor ?? "#111")};">
              <h1 style="margin:0 0 8px 0; font-size:28px;">${escapeHtml(props.title ?? "")}</h1>
              <p style="margin:0; font-size:16px; line-height:1.5;">${escapeHtml(props.subtitle ?? "")}</p>
            </td>
          </tr>
        </table>
      `;
    case "text":
      return `<p style="margin:0; font-family:Arial, sans-serif; line-height:1.5;">${escapeHtml(props.content ?? "")}</p>`;
    case "image":
      return `<img src="${escapeHtml(props.src ?? "")}" alt="${escapeHtml(props.alt ?? "")}" width="100%" style="display:block; border:0; width:100%;" />`;
    case "imageText": {
      const subBlocks = getPresetSubBlocks("imageText", props);
      const { layout, imageRatio } = getImageTextConfig(props);
      const imageWidth = imageRatio;
      const textWidth = 100 - imageWidth;
      const imageColumn = `
        <td style="width:${imageWidth}%; vertical-align:top; padding:8px;">
          <img src="${escapeHtml(subBlocks.image?.src ?? "")}" alt="${escapeHtml(subBlocks.image?.alt ?? "")}" width="100%" style="display:block; border:0; width:100%;" />
        </td>
      `;
      const textColumn = `
        <td style="width:${textWidth}%; vertical-align:top; padding:8px; font-family:Arial, sans-serif; color:#111;">
          <h2 style="margin:0 0 8px 0; font-size:20px;">${escapeHtml(subBlocks.text?.title ?? "")}</h2>
          <p style="margin:0; font-size:15px; line-height:1.5;">${escapeHtml(subBlocks.text?.content ?? "")}</p>
        </td>
      `;

      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${
            layout === "top-bottom"
              ? `<tr><td style="padding:8px;">${imageColumn.replace(/^\s*<td[^>]*>|<\/td>\s*$/g, "")}</td></tr><tr><td style="padding:8px;">${textColumn.replace(/^\s*<td[^>]*>|<\/td>\s*$/g, "")}</td></tr>`
              : layout === "bottom-top"
                ? `<tr><td style="padding:8px;">${textColumn.replace(/^\s*<td[^>]*>|<\/td>\s*$/g, "")}</td></tr><tr><td style="padding:8px;">${imageColumn.replace(/^\s*<td[^>]*>|<\/td>\s*$/g, "")}</td></tr>`
                : `<tr>${layout === "right-left" ? `${textColumn}${imageColumn}` : `${imageColumn}${textColumn}`}</tr>`
          }
        </table>
      `;
    }
    case "button":
      return `
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td style="background:${escapeHtml(props.backgroundColor ?? "#111")}; border-radius:4px;">
              <a href="${escapeHtml(props.href ?? "#")}" style="display:inline-block; padding:12px 20px; color:${escapeHtml(props.textColor ?? "#fff")}; text-decoration:none; font-family:Arial, sans-serif;">${escapeHtml(props.label ?? "Kliknij")}</a>
            </td>
          </tr>
        </table>
      `;
    case "promoCta":
      {
        const subBlocks = getPresetSubBlocks("promoCta", props);
      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${escapeHtml(subBlocks.style?.backgroundColor ?? "#f5efe8")};">
          <tr>
            <td style="padding:24px; font-family:Arial, sans-serif; color:#1f1f1f;">
              <p style="margin:0 0 8px 0; font-size:12px; letter-spacing:0.08em; text-transform:uppercase;">${escapeHtml(subBlocks.content?.eyebrow ?? "")}</p>
              <h2 style="margin:0 0 8px 0; font-size:24px;">${escapeHtml(subBlocks.content?.title ?? "")}</h2>
              <p style="margin:0 0 16px 0; font-size:15px; line-height:1.5;">${escapeHtml(subBlocks.content?.description ?? "")}</p>
              <a href="${escapeHtml(subBlocks.cta?.href ?? "#")}" style="display:inline-block; padding:10px 16px; background:#111; color:#fff; text-decoration:none; border-radius:4px;">${escapeHtml(subBlocks.cta?.label ?? "Zobacz")}</a>
            </td>
          </tr>
        </table>
      `;
      }
    case "twoProducts":
      {
        const subBlocks = getPresetSubBlocks("twoProducts", props);
      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:8px 8px 12px 8px; font-family:Arial, sans-serif;">
              <h3 style="margin:0; font-size:20px;">${escapeHtml(subBlocks.heading?.text ?? "Polecane produkty")}</h3>
            </td>
          </tr>
          <tr>
            <td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:50%; padding:8px; vertical-align:top; font-family:Arial, sans-serif;">
                    <img src="${escapeHtml(subBlocks.productA?.image ?? "")}" alt="${escapeHtml(subBlocks.productA?.title ?? "Produkt A")}" width="100%" style="display:block; border:0; width:100%; margin-bottom:8px;" />
                    <p style="margin:0 0 4px 0; font-size:16px;">${escapeHtml(subBlocks.productA?.title ?? "Produkt A")}</p>
                    <p style="margin:0 0 8px 0; font-size:14px;">${escapeHtml(subBlocks.productA?.price ?? "")}</p>
                    <a href="${escapeHtml(subBlocks.productA?.href ?? "#")}" style="font-size:14px; color:#111;">Zobacz produkt</a>
                  </td>
                  <td style="width:50%; padding:8px; vertical-align:top; font-family:Arial, sans-serif;">
                    <img src="${escapeHtml(subBlocks.productB?.image ?? "")}" alt="${escapeHtml(subBlocks.productB?.title ?? "Produkt B")}" width="100%" style="display:block; border:0; width:100%; margin-bottom:8px;" />
                    <p style="margin:0 0 4px 0; font-size:16px;">${escapeHtml(subBlocks.productB?.title ?? "Produkt B")}</p>
                    <p style="margin:0 0 8px 0; font-size:14px;">${escapeHtml(subBlocks.productB?.price ?? "")}</p>
                    <a href="${escapeHtml(subBlocks.productB?.href ?? "#")}" style="font-size:14px; color:#111;">Zobacz produkt</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;
      }
    case "bannerTiles":
      {
        const subBlocks = getPresetSubBlocks("bannerTiles", props);
      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:12px; font-family:Arial, sans-serif;">
              <h3 style="margin:0 0 6px 0; font-size:22px; text-align:center;">${escapeHtml(subBlocks.banner?.title ?? "")}</h3>
              <p style="margin:0 0 10px 0; font-size:14px; line-height:1.4; text-align:center;">${escapeHtml(subBlocks.banner?.subtitle ?? "")}</p>
              <img src="${escapeHtml(subBlocks.banner?.image ?? "")}" alt="${escapeHtml(subBlocks.banner?.title ?? "Baner")}" width="100%" style="display:block; border:0; width:100%; margin-bottom:10px;" />
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  ${Object.keys(subBlocks)
                    .filter((k) => k.startsWith("tile"))
                    .sort()
                    .map((k) => `<td style="flex:1; padding:4px; font-family:Arial, sans-serif;"><a href="${escapeHtml(subBlocks[k]?.href ?? "#")}" style="display:block; padding:10px; background:#f3f3f3; color:#111; text-decoration:none; text-align:center;">${escapeHtml(subBlocks[k]?.title ?? "Kafelek")}</a></td>`)
                    .join("\n")}
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;
      }
    case "tabs": {
      const subBlocks = getPresetSubBlocks("tabs", props);
      const tabs = Object.keys(subBlocks)
        .filter((k) => k.startsWith("tab"))
        .sort();
      const activeTab = subBlocks.active ?? tabs[0];

      return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding:0; font-family:Arial, sans-serif;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:2px solid #ddd;">
                <tr>
                  ${tabs
                    .map(
                      (tKey) => `
                  <td style="padding:12px; text-align:center; border-bottom:${tKey === activeTab ? "3px solid #111" : "none"}; cursor:pointer;">
                    <strong style="font-size:14px;">${escapeHtml(subBlocks[tKey]?.title ?? "Tab")}</strong>
                  </td>
                `
                    )
                    .join("\n")}
                </tr>
              </table>
              <div style="padding:16px; font-family:Arial, sans-serif; font-size:14px; line-height:1.6;">
                ${escapeHtml(subBlocks[activeTab]?.content ?? "")}
              </div>
            </td>
          </tr>
        </table>
      `;
    }
    default:
      return "";
  }
}

export function generateEmailHtml(project) {
  const sorted = [...(project.blocks ?? [])].sort((a, b) => a.row - b.row || a.col - b.col);

  const sections = sorted
    .map(
      (block) => `
      <tr>
        <td style="padding:8px 0;">
          ${renderBlock(block)}
        </td>
      </tr>
    `
    )
    .join("\n");

  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(project.title)}</title>
  </head>
  <body style="margin:0; padding:0; background:#f3f3f3;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; max-width:600px; background:#ffffff;">
            ${sections}
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

