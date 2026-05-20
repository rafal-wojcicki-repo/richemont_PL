const GRID_COLUMNS = 12;
const MAX_ROW_SPAN = 16;
const MIN_COL_SPAN = 2;
const MIN_ROW_SPAN = 2;

let project = null;
let selectedId = null;
let readOnly = false;
let editorMode = "edit";
let previewDevice = "desktop";

const canvas = document.getElementById("canvas");
const layoutRoot = document.getElementById("layoutRoot");
const inspector = document.getElementById("inspectorContent");
const inspectorPanel = document.getElementById("inspector");
const saveBtn = document.getElementById("saveBtn");
const shareBtn = document.getElementById("shareBtn");
const exportBtn = document.getElementById("exportBtn");
const editModeBtn = document.getElementById("editModeBtn");
const previewModeBtn = document.getElementById("previewModeBtn");
const previewDeviceSelect = document.getElementById("previewDeviceSelect");
const blockPanel = document.getElementById("blockPanel");
const previewPane = document.getElementById("previewPane");
const previewFrame = document.getElementById("previewFrame");
const shareDialog = document.getElementById("shareDialog");
const shareInput = document.getElementById("shareInput");

const blockTemplates = {
  hero: {
    type: "hero",
    colSpan: 12,
    rowSpan: 8,
    props: { title: "Tytul", subtitle: "Opis", backgroundColor: "#f8f1eb", textColor: "#111111" }
  },
  text: {
    type: "text",
    colSpan: 12,
    rowSpan: 4,
    props: { content: "Nowy akapit" }
  },
  image: {
    type: "image",
    colSpan: 12,
    rowSpan: 8,
    props: { src: "", alt: "", fit: "cover" }
  },
  imageText: {
    type: "imageText",
    colSpan: 12,
    rowSpan: 8,
    props: {
      subBlocks: {
        text: { title: "Sekcja z obrazem", content: "Dodaj opis po stronie tekstowej." },
        image: { src: "", alt: "", fit: "cover" },
        settings: { layout: "left-right", imageRatio: 50 }
      }
    }
  },
  imageTextRight: {
    type: "imageText",
    colSpan: 12,
    rowSpan: 8,
    props: {
      subBlocks: {
        text: { title: "Sekcja z obrazem", content: "Tekst po lewej, obraz po prawej." },
        image: { src: "", alt: "", fit: "cover" },
        settings: { layout: "right-left", imageRatio: 50 }
      }
    }
  },
  imageTextTop: {
    type: "imageText",
    colSpan: 12,
    rowSpan: 10,
    props: {
      subBlocks: {
        text: { title: "Sekcja z obrazem", content: "Obraz na gorze, tekst pod spodem." },
        image: { src: "", alt: "", fit: "cover" },
        settings: { layout: "top-bottom", imageRatio: 55 }
      }
    }
  },
  imageTextBottom: {
    type: "imageText",
    colSpan: 12,
    rowSpan: 10,
    props: {
      subBlocks: {
        text: { title: "Sekcja z obrazem", content: "Tekst na gorze, obraz pod spodem." },
        image: { src: "", alt: "", fit: "cover" },
        settings: { layout: "bottom-top", imageRatio: 45 }
      }
    }
  },
  promoCta: {
    type: "promoCta",
    colSpan: 12,
    rowSpan: 8,
    props: {
      subBlocks: {
        content: {
          eyebrow: "Nowa kolekcja",
          title: "Oferta tygodnia",
          description: "Wybierz najnowsze produkty i skorzystaj z promocji."
        },
        cta: { label: "Zobacz oferte", href: "https://example.com/oferta" },
        style: { backgroundColor: "#f5efe8" }
      }
    }
  },
  twoProducts: {
    type: "twoProducts",
    colSpan: 12,
    rowSpan: 10,
    props: {
      subBlocks: {
        heading: { text: "Polecane produkty" },
        productA: { title: "Produkt A", price: "199 PLN", href: "https://example.com/a", image: "" },
        productB: { title: "Produkt B", price: "249 PLN", href: "https://example.com/b", image: "" }
      }
    }
  },
  bannerTiles: {
    type: "bannerTiles",
    colSpan: 12,
    rowSpan: 12,
    props: {
      subBlocks: {
        banner: { title: "Nowa kolekcja", subtitle: "Sprawdz propozycje dla Ciebie", image: "" },
        tile1: { title: "Akcesoria", href: "https://example.com/akcesoria" },
        tile2: { title: "Ubrania", href: "https://example.com/ubrania" },
        tile3: { title: "Outlet", href: "https://example.com/outlet" }
      }
    }
  },
  button: {
    type: "button",
    colSpan: 6,
    rowSpan: 3,
    props: {
      label: "Kliknij",
      href: "https://example.com",
      backgroundColor: "#111111",
      textColor: "#ffffff",
      overlay: {
        enabled: false,
        targetBlockId: "",
        position: "center"
      }
    }
  },
  tabs: {
    type: "tabs",
    colSpan: 12,
    rowSpan: 10,
    props: {
      subBlocks: {
        tab1: { title: "Zakładka 1", content: "Zawartość pierwszej zakładki" },
        tab2: { title: "Zakładka 2", content: "Zawartość drugiej zakładki" },
        tab3: { title: "Zakładka 3", content: "Zawartość trzeciej zakładki" },
        active: "tab1"
      }
    }
  }
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function findSelectedBlock() {
  return project.blocks.find((block) => block.id === selectedId) ?? null;
}

function clampBlock(block) {
  block.col = Math.max(1, Math.min(block.col, GRID_COLUMNS - block.colSpan + 1));
  block.row = Math.max(1, block.row);
  block.colSpan = Math.max(MIN_COL_SPAN, Math.min(block.colSpan, GRID_COLUMNS));
  block.rowSpan = Math.max(MIN_ROW_SPAN, Math.min(block.rowSpan, MAX_ROW_SPAN));
}

function clampImageRatio(value) {
  return Math.max(20, Math.min(80, Number(value) || 50));
}

function getImageFit(value) {
  return value === "contain" ? "contain" : "cover";
}

function extracted(props) {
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
  return {settings, layout, legacyRatio};
}

function getImageTextConfig(props = {}) {
  const {settings, layout, legacyRatio} = extracted(props);
  const imageRatio = clampImageRatio(settings.imageRatio ?? props.imageRatio ?? legacyRatio);

  return { layout, imageRatio };
}

function getButtonOverlayConfig(props = {}) {
  const overlay = props.overlay ?? {};
  return {
    enabled: overlay.enabled === true,
    targetBlockId: overlay.targetBlockId ?? "",
    position: overlay.position ?? "center"
  };
}

function getOverlayLayerStyle(position) {
  switch (position) {
    case "top-left":
      return "top:8px; left:8px; right:8px; text-align:left;";
    case "top-center":
      return "top:8px; left:8px; right:8px; text-align:center;";
    case "top-right":
      return "top:8px; left:8px; right:8px; text-align:right;";
    case "bottom-left":
      return "bottom:8px; left:8px; right:8px; text-align:left;";
    case "bottom-center":
      return "bottom:8px; left:8px; right:8px; text-align:center;";
    case "bottom-right":
      return "bottom:8px; left:8px; right:8px; text-align:right;";
    case "center":
    default:
      return "top:50%; left:8px; right:8px; transform:translateY(-50%); text-align:center;";
  }
}

function isOverlayButton(block) {
  if (block.type !== "button") {
    return false;
  }

  const overlay = getButtonOverlayConfig(block.props ?? {});
  return overlay.enabled && Boolean(overlay.targetBlockId);
}

function getBlockRect(block) {
  return {
    left: block.col,
    right: block.col + block.colSpan,
    top: block.row,
    bottom: block.row + block.rowSpan
  };
}

function getOverlapArea(first, second) {
  const horizontal = Math.max(0, Math.min(first.right, second.right) - Math.max(first.left, second.left));
  const vertical = Math.max(0, Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top));
  return horizontal * vertical;
}

function findBestOverlayTargetId(buttonBlock) {
  const candidates = (project.blocks ?? []).filter((item) => item.id !== buttonBlock.id && item.type !== "button");
  if (candidates.length === 0) {
    return "";
  }

  const buttonRect = getBlockRect(buttonBlock);
  let bestId = "";
  let bestScore = -1;

  for (const candidate of candidates) {
    const candidateRect = getBlockRect(candidate);
    const overlapArea = getOverlapArea(buttonRect, candidateRect);
    if (overlapArea > bestScore) {
      bestScore = overlapArea;
      bestId = candidate.id;
    }
  }

  if (bestScore > 0) {
    return bestId;
  }

  let nearestId = candidates[0].id;
  let nearestDistance = Number.POSITIVE_INFINITY;
  const buttonCenterX = buttonRect.left + (buttonBlock.colSpan / 2);
  const buttonCenterY = buttonRect.top + (buttonBlock.rowSpan / 2);

  for (const candidate of candidates) {
    const centerX = candidate.col + (candidate.colSpan / 2);
    const centerY = candidate.row + (candidate.rowSpan / 2);
    const distance = Math.abs(centerX - buttonCenterX) + Math.abs(centerY - buttonCenterY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestId = candidate.id;
    }
  }

  return nearestId;
}

function syncOverlayButtons() {
  for (const block of project.blocks ?? []) {
    if (block.type !== "button") {
      continue;
    }

    const overlay = getButtonOverlayConfig(block.props ?? {});
    if (!overlay.enabled) {
      continue;
    }

    const targetId = overlay.targetBlockId || findBestOverlayTargetId(block);
    if (!targetId) {
      continue;
    }

    block.props.overlay = block.props.overlay ?? {};
    block.props.overlay.targetBlockId = targetId;
    const target = project.blocks.find((item) => item.id === targetId);
    if (!target) {
      continue;
    }

    block.col = target.col;
    block.row = target.row;
    block.colSpan = target.colSpan;
    block.rowSpan = target.rowSpan;
  }
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeComplexBlock(block) {
  const props = block.props ?? {};
  if (props.subBlocks) {
    if (block.type === "imageText") {
      props.subBlocks.image = props.subBlocks.image ?? {};
      props.subBlocks.image.fit = getImageFit(props.subBlocks.image.fit);
    }
    return;
  }

  if (block.type === "imageText") {
    const { layout, imageRatio } = getImageTextConfig(props);
    block.props.subBlocks = {
      text: { title: props.title ?? "", content: props.content ?? "" },
      image: { src: props.src ?? "", alt: props.alt ?? "", fit: getImageFit(props.fit ?? props.imageFit) },
      settings: { layout, imageRatio }
    };
    return;
  }

  if (block.type === "promoCta") {
    block.props.subBlocks = {
      content: { eyebrow: props.eyebrow ?? "", title: props.title ?? "", description: props.content ?? "" },
      cta: { label: props.ctaLabel ?? "", href: props.ctaHref ?? "" },
      style: { backgroundColor: props.backgroundColor ?? "#f5efe8" }
    };
    return;
  }

  if (block.type === "twoProducts") {
    block.props.subBlocks = {
      heading: { text: props.heading ?? "" },
      productA: { title: props.leftTitle ?? "", price: props.leftPrice ?? "", href: props.leftHref ?? "", image: props.leftImage ?? "" },
      productB: { title: props.rightTitle ?? "", price: props.rightPrice ?? "", href: props.rightHref ?? "", image: props.rightImage ?? "" }
    };
    return;
  }

  if (block.type === "bannerTiles") {
    block.props.subBlocks = {
      banner: { title: props.bannerTitle ?? "", subtitle: props.bannerSubtitle ?? "", image: props.bannerImage ?? "" },
      tile1: { title: props.tile1Title ?? "", href: props.tile1Href ?? "" },
      tile2: { title: props.tile2Title ?? "", href: props.tile2Href ?? "" },
      tile3: { title: props.tile3Title ?? "", href: props.tile3Href ?? "" }
    };
  }
}

function normalizeProjectBlocks() {
  for (const block of project.blocks ?? []) {
    normalizeComplexBlock(block);
  }
}

function renderBlockPreview(block) {
  const props = block.props ?? {};
  if (block.type === "hero") {
    return `<strong>${props.title ?? "Hero"}</strong><br /><small>${props.subtitle ?? ""}</small>`;
  }
  if (block.type === "text") {
    return `<span>${props.content ?? "Text"}</span>`;
  }
  if (block.type === "image") {
    const fit = getImageFit(props.fit);
    return props.src
      ? `<div style="width:100%; height:100%; min-height:40px;"><img src="${props.src}" alt="" style="width:100%; height:100%; object-fit:${fit}; display:block;" /></div>`
      : "<span>Brak obrazu</span>";
  }
  if (block.type === "imageText") {
    normalizeComplexBlock(block);
    const { layout, imageRatio } = getImageTextConfig(props);
    const textRatio = 100 - imageRatio;
    const image = props.subBlocks?.image ?? {};
    const imageFit = getImageFit(image.fit);
    const text = props.subBlocks?.text ?? {};
    const imageColumn = image.src
      ? `<div style="width:100%; height:90px;"><img src="${image.src}" alt="" style="width:100%; height:100%; object-fit:${imageFit}; display:block;" /></div>`
      : "<span>Brak obrazu</span>";
    const textColumn = `<div><strong>${text.title ?? "Sekcja"}</strong><br /><small>${text.content ?? ""}</small></div>`;
    if (layout === "right-left") {
      return `<div style="display:flex; gap:8px;"><div style="flex:0 0 ${textRatio}%;">${textColumn}</div><div style="flex:0 0 ${imageRatio}%;">${imageColumn}</div></div>`;
    }
    if (layout === "top-bottom") {
      return `<div style="display:flex; flex-direction:column; gap:8px;"><div style="flex:0 0 ${imageRatio}%;">${imageColumn}</div><div style="flex:0 0 ${textRatio}%;">${textColumn}</div></div>`;
    }
    if (layout === "bottom-top") {
      return `<div style="display:flex; flex-direction:column; gap:8px;"><div style="flex:0 0 ${textRatio}%;">${textColumn}</div><div style="flex:0 0 ${imageRatio}%;">${imageColumn}</div></div>`;
    }
    return `<div style="display:flex; gap:8px;"><div style="flex:0 0 ${imageRatio}%;">${imageColumn}</div><div style="flex:0 0 ${textRatio}%;">${textColumn}</div></div>`;
  }
  if (block.type === "button") {
    const overlay = getButtonOverlayConfig(props);

    if (overlay.enabled) {
      return `
        <div style="position:relative; width:100%; height:100%; min-height:40px;">
          <div style="position:absolute; ${getOverlayLayerStyle(overlay.position)}">
            <button style="padding:8px 10px; border:0; color:${props.textColor}; background:${props.backgroundColor}; border-radius:4px;">${props.label}</button>
          </div>
        </div>
      `;
    }

    return `<button style="padding:8px 10px; border:0; color:${props.textColor}; background:${props.backgroundColor};">${props.label}</button>`;
  }
  if (block.type === "promoCta") {
    normalizeComplexBlock(block);
    const content = props.subBlocks?.content ?? {};
    const cta = props.subBlocks?.cta ?? {};
    const style = props.subBlocks?.style ?? {};
    return `<div style="background:${style.backgroundColor ?? "#f5efe8"}; padding:8px;"><small>${content.eyebrow ?? ""}</small><br /><strong>${content.title ?? ""}</strong><br /><span>${cta.label ?? "CTA"}</span></div>`;
  }
  if (block.type === "twoProducts") {
    normalizeComplexBlock(block);
    const heading = props.subBlocks?.heading?.text ?? "Produkty";
    const left = props.subBlocks?.productA ?? {};
    const right = props.subBlocks?.productB ?? {};
    const leftImage = left.image ? `<img src="${left.image}" alt="" style="width:100%; max-height:56px; object-fit:cover;" />` : "<span>Brak obrazka A</span>";
    const rightImage = right.image ? `<img src="${right.image}" alt="" style="width:100%; max-height:56px; object-fit:cover;" />` : "<span>Brak obrazka B</span>";
    return `<div><strong>${heading}</strong><div style="display:flex; gap:8px;"><div style="flex:1;">${leftImage}<br /><small>${left.title ?? ""}</small></div><div style="flex:1;">${rightImage}<br /><small>${right.title ?? ""}</small></div></div></div>`;
  }
      if (block.type === "bannerTiles") {
        normalizeComplexBlock(block);
        const bannerData = props.subBlocks?.banner ?? {};
        const tileLabels = getOrderedSubBlockKeys(props.subBlocks ?? {}, "tile")
          .map((key) => `<span style="display:inline-block; padding:4px 8px; background:#f3f3f3; border-radius:3px; font-size:11px; margin:2px;">${props.subBlocks?.[key]?.title ?? "Kafelek"}</span>`)
          .join("");
        const banner = bannerData.image
          ? `<img src="${bannerData.image}" alt="" style="width:100%; max-height:60px; object-fit:cover; border-radius:4px;" />`
          : "<span>Brak banera</span>";
        return `<div style="text-align:center;"><strong>${bannerData.title ?? "Baner"}</strong><br /><small>${bannerData.subtitle ?? ""}</small><div style="margin:6px 0;">${banner}</div><div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">${tileLabels}</div></div>`;
      }
      if (block.type === "tabs") {
        normalizeComplexBlock(block);
        const subBlocks = block.props.subBlocks ?? {};
        const tabKeys = getOrderedSubBlockKeys(subBlocks, "tab");
        const tabTitles = tabKeys.map((key) => subBlocks[key]?.title ?? "Tab").join(" | ");
        return `<div><strong>Zakładki</strong><br /><small>${tabTitles}</small></div>`;
      }
      return "";
}

function updateBlockElement(blockId) {
  const block = project.blocks.find((item) => item.id === blockId);
  const element = canvas.querySelector(`[data-block-id="${blockId}"]`);

  if (!block || !element) {
    renderCanvas();
    return;
  }

  element.className = "block" + (selectedId === block.id ? " selected" : "");
  element.style.gridColumn = `${block.col} / span ${block.colSpan}`;
  element.style.gridRow = `${block.row} / span ${block.rowSpan}`;

  const preview = element.querySelector(".block-preview");
  if (preview) {
    preview.innerHTML = renderBlockPreview(block);
  }

  if (editorMode === "preview") {
    refreshPreview();
  }
}

function applyPreviewDevice() {
  const viewportWidth = Math.max(320, window.innerWidth - 64);

  if (previewDevice === "mobile") {
    previewFrame.style.width = `${Math.max(280, viewportWidth)}px`;
    previewFrame.style.minHeight = "760px";
    return;
  }

  previewFrame.style.width = `${Math.min(940, viewportWidth)}px`;
  previewFrame.style.minHeight = "900px";
}

async function refreshPreview() {
  if (!project || editorMode !== "preview") {
    return;
  }

  normalizeProjectBlocks();
  syncOverlayButtons();

  const response = await fetch("/api/preview-html", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project })
  });

  if (!response.ok) {
    previewFrame.srcdoc = "<p>Nie udalo sie wygenerowac podgladu.</p>";
    return;
  }

  const payload = await response.json();
  previewFrame.srcdoc = payload.html;
  applyPreviewDevice();
}

function setEditorMode(mode) {
  editorMode = mode;
  const previewMode = mode === "preview";

  layoutRoot.classList.toggle("preview-mode", previewMode);
  canvas.classList.toggle("hidden", previewMode);
  previewPane.classList.toggle("hidden", !previewMode);
  blockPanel.classList.toggle("hidden", previewMode);
  inspectorPanel.classList.toggle("hidden", previewMode);
  previewDeviceSelect.disabled = !previewMode;

  if (previewMode) {
    applyPreviewDevice();
    refreshPreview();
  }
}

function renderCanvas() {
  syncOverlayButtons();
  canvas.innerHTML = "";

  for (const block of project.blocks) {
    const element = document.createElement("article");
    const overlayClass = isOverlayButton(block) ? " overlay-button" : "";
    element.className = "block" + overlayClass + (selectedId === block.id ? " selected" : "");
    element.style.gridColumn = `${block.col} / span ${block.colSpan}`;
    element.style.gridRow = `${block.row} / span ${block.rowSpan}`;
    element.dataset.blockId = block.id;

    const showResizeHandle = !isOverlayButton(block);
    element.innerHTML = `
      <div class="block-title">${block.type}</div>
      <div class="block-preview">${renderBlockPreview(block)}</div>
      ${showResizeHandle ? `<span class="resize-handle" data-resize="${block.id}"></span>` : ""}
    `;

    attachDragHandlers(element, block.id);
    canvas.appendChild(element);
  }

  renderInspector();
}

function attachDragHandlers(element, blockId) {
  if (readOnly) {
    return;
  }

  const block = project.blocks.find((item) => item.id === blockId);
  if (block && isOverlayButton(block)) {
    element.addEventListener("click", () => {
      selectedId = blockId;
      renderCanvas();
    });
    return;
  }

  element.addEventListener("mousedown", (event) => {
    if (event.target.dataset.resize) {
      return;
    }

    selectedId = blockId;
    const block = findSelectedBlock();
    const startX = event.clientX;
    const startY = event.clientY;
    const startCol = block.col;
    const startRow = block.row;

    const canvasRect = canvas.getBoundingClientRect();
    const cellWidth = canvasRect.width / GRID_COLUMNS;
    const rowHeight = 24 + 8;

    function onMove(moveEvent) {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      block.col = startCol + Math.round(dx / cellWidth);
      block.row = startRow + Math.round(dy / rowHeight);
      clampBlock(block);
      renderCanvas();
    }

    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });

  const handle = element.querySelector(".resize-handle");
  handle.addEventListener("mousedown", (event) => {
    event.stopPropagation();
    selectedId = blockId;
    const block = findSelectedBlock();
    const startX = event.clientX;
    const startY = event.clientY;
    const startColSpan = block.colSpan;
    const startRowSpan = block.rowSpan;

    const canvasRect = canvas.getBoundingClientRect();
    const cellWidth = canvasRect.width / GRID_COLUMNS;
    const rowHeight = 24 + 8;

    function onMove(moveEvent) {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      block.colSpan = startColSpan + Math.round(dx / cellWidth);
      block.rowSpan = startRowSpan + Math.round(dy / rowHeight);
      clampBlock(block);
      renderCanvas();
    }

    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });

  element.addEventListener("click", () => {
    selectedId = blockId;
    renderCanvas();
  });
}

function bindField(container, selector, handler, options = {}) {
  const input = container.querySelector(selector);
  if (!input) {
    return;
  }

  const rerender = options.rerender === true;

  const applyValue = () => {
    const block = findSelectedBlock();
    if (!block) {
      return;
    }

    handler(block, input.value);
    if (rerender) {
      renderCanvas();
      return;
    }

    updateBlockElement(block.id);
  };

  input.addEventListener("input", applyValue);
  input.addEventListener("change", applyValue);

  input.disabled = readOnly;
}

function getOrderedSubBlockKeys(subBlocks, prefix) {
  return Object.keys(subBlocks)
    .filter((key) => key.startsWith(prefix))
    .sort((left, right) => Number.parseInt(left.slice(prefix.length), 10) - Number.parseInt(right.slice(prefix.length), 10));
}

function toSequentialSubBlocks(items, prefix, extraEntries = {}) {
  const next = { ...extraEntries };

  items.forEach((item, index) => {
    next[`${prefix}${index + 1}`] = item;
  });

  return next;
}

function setupBannerTilesEditor(block) {
  const tilesContainer = inspector.querySelector("#tilesContainer");
  const addTileBtn = inspector.querySelector("#addTileBtn");

  if (!tilesContainer) {
    return;
  }

  const renderTiles = () => {
    tilesContainer.innerHTML = "";
    const tileKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tile");

    for (const tileKey of tileKeys) {
      const tile = block.props.subBlocks[tileKey] ?? {};
      const tileNumber = tileKey.replace("tile", "");
      const tileElement = document.createElement("div");
      tileElement.style.cssText = "border:1px solid #ddd; padding:8px; border-radius:4px; background:#f9f9f9;";
      tileElement.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">
          <strong>Kafelek ${tileNumber}</strong>
          <div style="display:flex; gap:4px;">
            <button type="button" data-tile-move="${tileKey}" data-direction="up" style="font-size:12px; padding:4px 8px;">↑</button>
            <button type="button" data-tile-move="${tileKey}" data-direction="down" style="font-size:12px; padding:4px 8px;">↓</button>
            <button type="button" data-tile-delete="${tileKey}" style="background:#ff6666; color:#fff; font-size:12px; padding:4px 8px; border:none; border-radius:3px; cursor:pointer;">✕</button>
          </div>
        </div>
        <label style="font-size:12px; display:block; margin-bottom:4px;">
          Tytuł:
          <input class="tile-title" data-tile="${tileKey}" value="${tile.title ?? ""}" style="width:100%; margin-top:2px;" />
        </label>
        <label style="font-size:12px; display:block;">
          Link:
          <input class="tile-href" data-tile="${tileKey}" value="${tile.href ?? ""}" style="width:100%; margin-top:2px;" />
        </label>
      `;
      tilesContainer.appendChild(tileElement);
    }
  };

  renderTiles();

  tilesContainer.addEventListener("input", (event) => {
    if (event.target.classList.contains("tile-title")) {
      block.props.subBlocks[event.target.dataset.tile].title = event.target.value;
      updateBlockElement(block.id);
      return;
    }

    if (event.target.classList.contains("tile-href")) {
      block.props.subBlocks[event.target.dataset.tile].href = event.target.value;
      updateBlockElement(block.id);
    }
  });

  tilesContainer.addEventListener("click", (event) => {
    if (event.target.dataset.tileDelete) {
      const tileKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tile");
      if (tileKeys.length <= 1) {
        alert("Minimum 1 kafelek!");
        return;
      }

      const items = tileKeys
        .filter((key) => key !== event.target.dataset.tileDelete)
        .map((key) => ({ ...block.props.subBlocks[key] }));

      block.props.subBlocks = {
        banner: { ...(block.props.subBlocks.banner ?? {}) },
        ...toSequentialSubBlocks(items, "tile")
      };
      renderInspector();
      updateBlockElement(block.id);
      return;
    }

    if (event.target.dataset.tileMove) {
      const tileKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tile");
      const currentIndex = tileKeys.indexOf(event.target.dataset.tileMove);
      const nextIndex = event.target.dataset.direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (currentIndex === -1 || nextIndex < 0 || nextIndex >= tileKeys.length) {
        return;
      }

      const items = tileKeys.map((key) => ({ ...block.props.subBlocks[key] }));
      [items[currentIndex], items[nextIndex]] = [items[nextIndex], items[currentIndex]];

      block.props.subBlocks = {
        banner: { ...(block.props.subBlocks.banner ?? {}) },
        ...toSequentialSubBlocks(items, "tile")
      };
      renderInspector();
      updateBlockElement(block.id);
    }
  });

  if (addTileBtn) {
    addTileBtn.disabled = readOnly;
    addTileBtn.addEventListener("click", () => {
      const tileKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tile");
      const items = tileKeys.map((key) => ({ ...block.props.subBlocks[key] }));
      items.push({ title: `Kafelek ${items.length + 1}`, href: "https://example.com" });

      block.props.subBlocks = {
        banner: { ...(block.props.subBlocks.banner ?? {}) },
        ...toSequentialSubBlocks(items, "tile")
      };
      renderInspector();
      updateBlockElement(block.id);
    });
  }
}

function setupTabsEditor(block) {
  const tabsContainer = inspector.querySelector("#tabsContainer");
  const addTabBtn = inspector.querySelector("#addTabBtn");

  if (!tabsContainer) {
    return;
  }

  const renderTabs = () => {
    tabsContainer.innerHTML = "";
    const tabKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tab");
    const activeKey = block.props.subBlocks.active ?? tabKeys[0];

    for (const tabKey of tabKeys) {
      const tab = block.props.subBlocks[tabKey] ?? {};
      const tabNumber = tabKey.replace("tab", "");
      const isActive = activeKey === tabKey;
      const tabElement = document.createElement("div");
      tabElement.style.cssText = `border:1px solid ${isActive ? "#0066cc" : "#ddd"}; padding:8px; border-radius:4px; background:${isActive ? "#e8f4ff" : "#f9f9f9"}; ${isActive ? "border-left:4px solid #0066cc;" : ""}`;
      tabElement.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">
          <strong>Zakładka ${tabNumber}${isActive ? " (aktywna)" : ""}</strong>
          <div style="display:flex; gap:4px;">
            <button type="button" data-tab-move="${tabKey}" data-direction="up" style="font-size:12px; padding:4px 8px;">↑</button>
            <button type="button" data-tab-move="${tabKey}" data-direction="down" style="font-size:12px; padding:4px 8px;">↓</button>
            <button type="button" data-tab-active="${tabKey}" style="background:#0066cc; color:#fff; font-size:12px; padding:4px 8px; border:none; border-radius:3px; cursor:pointer;">aktywna</button>
            <button type="button" data-tab-delete="${tabKey}" style="background:#ff6666; color:#fff; font-size:12px; padding:4px 8px; border:none; border-radius:3px; cursor:pointer;">✕</button>
          </div>
        </div>
        <label style="font-size:12px; display:block; margin-bottom:4px;">
          Tytuł:
          <input class="tab-title" data-tab="${tabKey}" value="${tab.title ?? ""}" style="width:100%; margin-top:2px;" />
        </label>
        <label style="font-size:12px; display:block;">
          Zawartość:
          <textarea class="tab-content" data-tab="${tabKey}" style="width:100%; height:60px; margin-top:2px; font-family:monospace; font-size:11px;">${tab.content ?? ""}</textarea>
        </label>
      `;
      tabsContainer.appendChild(tabElement);
    }
  };

  renderTabs();

  tabsContainer.addEventListener("input", (event) => {
    if (event.target.classList.contains("tab-title")) {
      block.props.subBlocks[event.target.dataset.tab].title = event.target.value;
      updateBlockElement(block.id);
      return;
    }

    if (event.target.classList.contains("tab-content")) {
      block.props.subBlocks[event.target.dataset.tab].content = event.target.value;
      updateBlockElement(block.id);
    }
  });

  tabsContainer.addEventListener("click", (event) => {
    if (event.target.dataset.tabDelete) {
      const tabKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tab");
      if (tabKeys.length <= 1) {
        alert("Minimum 1 zakładka!");
        return;
      }

      const removedKey = event.target.dataset.tabDelete;
      const items = tabKeys
        .filter((key) => key !== removedKey)
        .map((key) => ({ key, value: { ...block.props.subBlocks[key] } }));
      const activeOriginal = block.props.subBlocks.active === removedKey ? items[0]?.key ?? "tab1" : block.props.subBlocks.active;
      const activeIndex = Math.max(0, items.findIndex((item) => item.key === activeOriginal));

      block.props.subBlocks = {
        ...toSequentialSubBlocks(items.map((item) => item.value), "tab"),
        active: `tab${activeIndex + 1}`
      };
      renderInspector();
      updateBlockElement(block.id);
      return;
    }

    if (event.target.dataset.tabActive) {
      block.props.subBlocks.active = event.target.dataset.tabActive;
      renderTabs();
      updateBlockElement(block.id);
      return;
    }

    if (event.target.dataset.tabMove) {
      const tabKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tab");
      const currentIndex = tabKeys.indexOf(event.target.dataset.tabMove);
      const nextIndex = event.target.dataset.direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (currentIndex === -1 || nextIndex < 0 || nextIndex >= tabKeys.length) {
        return;
      }

      const items = tabKeys.map((key) => ({ key, value: { ...block.props.subBlocks[key] } }));
      [items[currentIndex], items[nextIndex]] = [items[nextIndex], items[currentIndex]];
      const activeOriginal = block.props.subBlocks.active ?? tabKeys[0];
      const activeIndex = Math.max(0, items.findIndex((item) => item.key === activeOriginal));

      block.props.subBlocks = {
        ...toSequentialSubBlocks(items.map((item) => item.value), "tab"),
        active: `tab${activeIndex + 1}`
      };
      renderInspector();
      updateBlockElement(block.id);
    }
  });

  if (addTabBtn) {
    addTabBtn.disabled = readOnly;
    addTabBtn.addEventListener("click", () => {
      const tabKeys = getOrderedSubBlockKeys(block.props.subBlocks, "tab");
      const items = tabKeys.map((key) => ({ ...block.props.subBlocks[key] }));
      items.push({ title: `Zakładka ${items.length + 1}`, content: "Zawartość" });
      const activeOriginal = block.props.subBlocks.active ?? tabKeys[0] ?? "tab1";
      const activeIndex = Math.max(0, tabKeys.indexOf(activeOriginal));

      block.props.subBlocks = {
        ...toSequentialSubBlocks(items, "tab"),
        active: `tab${activeIndex + 1}`
      };
      renderInspector();
      updateBlockElement(block.id);
    });
  }
}

function renderInspector() {
  const block = findSelectedBlock();
  if (!block) {
    inspector.innerHTML = "Wybierz blok";
    return;
  }

  let html = `
    <div style="display:flex; gap:8px; margin-bottom:12px; align-items:center;">
      <label style="flex:1;">Blok: <strong>${block.type.toUpperCase()}</strong></label>
      <button id="deleteBlockBtn" type="button" style="background:#ff4444; color:#fff; border:none; padding:6px 12px; cursor:pointer; border-radius:4px;">Usuń</button>
    </div>
    <label>Kolumna<input type="number" id="fieldCol" value="${block.col}" min="1" max="12" /></label>
    <label>Wiersz<input type="number" id="fieldRow" value="${block.row}" min="1" /></label>
  `;

  if (block.type === "hero") {
    html += `
      <label>Tytul<input id="fieldTitle" value="${block.props.title ?? ""}" /></label>
      <label>Opis<textarea id="fieldSubtitle">${block.props.subtitle ?? ""}</textarea></label>
    `;
  }

  if (block.type === "text") {
    html += `<label>Tresc<textarea id="fieldContent">${block.props.content ?? ""}</textarea></label>`;
  }

  if (block.type === "image") {
    const fit = getImageFit(block.props.fit);
    html += `
      <label>ALT<input id="fieldAlt" value="${block.props.alt ?? ""}" /></label>
      <label>URL<input id="fieldSrc" value="${block.props.src ?? ""}" /></label>
      <label>Dopasowanie grafiki
        <select id="fieldImageFit">
          <option value="cover" ${fit === "cover" ? "selected" : ""}>Wypelnij blok (cover)</option>
          <option value="contain" ${fit === "contain" ? "selected" : ""}>Pokaz cala grafike (contain)</option>
        </select>
      </label>
      <label>Wgraj obraz<input type="file" id="fieldUpload" accept="image/*" /></label>
    `;
  }

  if (block.type === "imageText") {
    normalizeComplexBlock(block);
    const text = block.props.subBlocks?.text ?? {};
    const image = block.props.subBlocks?.image ?? {};
    const imageFit = getImageFit(image.fit);
    const { layout, imageRatio } = getImageTextConfig(block.props);
    html += `
      <label>Tytul<input id="fieldImageTextTitle" value="${text.title ?? ""}" /></label>
      <label>Opis<textarea id="fieldImageTextContent">${text.content ?? ""}</textarea></label>
      <label>Uklad sekcji
        <select id="fieldImageLayout">
          <option value="left-right" ${layout === "left-right" ? "selected" : ""}>Obraz po lewej, tekst po prawej</option>
          <option value="right-left" ${layout === "right-left" ? "selected" : ""}>Obraz po prawej, tekst po lewej</option>
          <option value="top-bottom" ${layout === "top-bottom" ? "selected" : ""}>Obraz na gorze, tekst pod spodem</option>
          <option value="bottom-top" ${layout === "bottom-top" ? "selected" : ""}>Tekst na gorze, obraz pod spodem</option>
        </select>
      </label>
      <label>Udzial obrazu: <span id="fieldImageRatioValue">${imageRatio}%</span>
        <input type="range" id="fieldImageRatio" min="20" max="80" step="5" value="${imageRatio}" />
      </label>
      <label>ALT<input id="fieldAlt" value="${image.alt ?? ""}" /></label>
      <label>URL<input id="fieldSrc" value="${image.src ?? ""}" /></label>
      <label>Dopasowanie grafiki
        <select id="fieldImageSubFit">
          <option value="cover" ${imageFit === "cover" ? "selected" : ""}>Wypelnij pole (cover)</option>
          <option value="contain" ${imageFit === "contain" ? "selected" : ""}>Pokaz cala grafike (contain)</option>
        </select>
      </label>
      <label>Wgraj obraz<input type="file" id="fieldUpload" accept="image/*" /></label>
    `;
  }

  if (block.type === "button") {
    const overlay = getButtonOverlayConfig(block.props);
    const targetOptions = (project.blocks ?? [])
      .filter((item) => item.id !== block.id)
      .map(
        (item) =>
          `<option value="${item.id}" ${overlay.targetBlockId === item.id ? "selected" : ""}>${item.type} (${item.id.slice(0, 6)})</option>`
      )
      .join("");

    html += `
      <label>Label<input id="fieldLabel" value="${block.props.label ?? ""}" /></label>
      <label>Link<input id="fieldHref" value="${block.props.href ?? ""}" /></label>
      <label>
        <input type="checkbox" id="fieldButtonOverlayEnabled" ${overlay.enabled ? "checked" : ""} />
        Nakladaj button na inny blok
      </label>
      <label>Blok docelowy
        <select id="fieldButtonOverlayTarget">
          <option value="">Brak</option>
          ${targetOptions}
        </select>
      </label>
      <label>Pozycja buttona
        <select id="fieldButtonOverlayPosition">
          <option value="top-left" ${overlay.position === "top-left" ? "selected" : ""}>Gora lewo</option>
          <option value="top-center" ${overlay.position === "top-center" ? "selected" : ""}>Gora srodek</option>
          <option value="top-right" ${overlay.position === "top-right" ? "selected" : ""}>Gora prawo</option>
          <option value="center" ${overlay.position === "center" ? "selected" : ""}>Srodek</option>
          <option value="bottom-left" ${overlay.position === "bottom-left" ? "selected" : ""}>Dol lewo</option>
          <option value="bottom-center" ${overlay.position === "bottom-center" ? "selected" : ""}>Dol srodek</option>
          <option value="bottom-right" ${overlay.position === "bottom-right" ? "selected" : ""}>Dol prawo</option>
        </select>
      </label>
    `;
  }

  if (block.type === "promoCta") {
    normalizeComplexBlock(block);
    const content = block.props.subBlocks?.content ?? {};
    const cta = block.props.subBlocks?.cta ?? {};
    const style = block.props.subBlocks?.style ?? {};
    html += `
      <label>Tag line<input id="fieldPromoEyebrow" value="${content.eyebrow ?? ""}" /></label>
      <label>Tytul<input id="fieldPromoTitle" value="${content.title ?? ""}" /></label>
      <label>Opis<textarea id="fieldPromoContent">${content.description ?? ""}</textarea></label>
      <label>Label CTA<input id="fieldPromoCtaLabel" value="${cta.label ?? ""}" /></label>
      <label>Link CTA<input id="fieldPromoCtaHref" value="${cta.href ?? ""}" /></label>
      <label>Kolor tla<input id="fieldPromoBg" value="${style.backgroundColor ?? "#f5efe8"}" /></label>
    `;
  }

  if (block.type === "twoProducts") {
    normalizeComplexBlock(block);
    const heading = block.props.subBlocks?.heading ?? {};
    const productA = block.props.subBlocks?.productA ?? {};
    const productB = block.props.subBlocks?.productB ?? {};
    html += `
      <label>Naglowek sekcji<input id="fieldProductsHeading" value="${heading.text ?? ""}" /></label>
      <label>Produkt A - nazwa<input id="fieldLeftTitle" value="${productA.title ?? ""}" /></label>
      <label>Produkt A - cena<input id="fieldLeftPrice" value="${productA.price ?? ""}" /></label>
      <label>Produkt A - link<input id="fieldLeftHref" value="${productA.href ?? ""}" /></label>
      <label>Produkt A - URL obrazka<input id="fieldLeftImage" value="${productA.image ?? ""}" /></label>
      <label>Produkt B - nazwa<input id="fieldRightTitle" value="${productB.title ?? ""}" /></label>
      <label>Produkt B - cena<input id="fieldRightPrice" value="${productB.price ?? ""}" /></label>
      <label>Produkt B - link<input id="fieldRightHref" value="${productB.href ?? ""}" /></label>
      <label>Produkt B - URL obrazka<input id="fieldRightImage" value="${productB.image ?? ""}" /></label>
    `;
  }

  if (block.type === "bannerTiles") {
    normalizeComplexBlock(block);
    const banner = block.props.subBlocks?.banner ?? {};
    html += `
      <label>Tytul banera<input id="fieldBannerTitle" value="${banner.title ?? ""}" /></label>
      <label>Podtytul banera<input id="fieldBannerSubtitle" value="${banner.subtitle ?? ""}" /></label>
      <label>URL obrazu banera<input id="fieldBannerImage" value="${banner.image ?? ""}" /></label>
      <hr style="margin:8px 0;" />
      <p style="font-size:12px; margin:8px 0; font-weight:bold;">Kafelki (${getOrderedSubBlockKeys(block.props.subBlocks, "tile").length})</p>
      <div id="tilesContainer" style="display:flex; flex-direction:column; gap:8px;"></div>
      <button id="addTileBtn" type="button" style="margin-top:8px;">+ Dodaj kafelek</button>
    `;
  }

  if (block.type === "tabs") {
    normalizeComplexBlock(block);
    html += `
      <hr style="margin:8px 0;" />
      <p style="font-size:12px; margin:8px 0; font-weight:bold;">Zakładki (${getOrderedSubBlockKeys(block.props.subBlocks, "tab").length})</p>
      <div id="tabsContainer" style="display:flex; flex-direction:column; gap:8px;"></div>
      <button id="addTabBtn" type="button" style="margin-top:8px;">+ Dodaj zakładkę</button>
    `;
  }

  inspector.innerHTML = html;

  const deleteBtn = inspector.querySelector("#deleteBlockBtn");
  if (deleteBtn) {
    deleteBtn.disabled = readOnly;
    deleteBtn.addEventListener("click", () => {
      if (readOnly) {
        return;
      }

      if (confirm(`Usunąć blok typu ${block.type}?`)) {
        const blockIndex = project.blocks.findIndex((item) => item.id === block.id);
        if (blockIndex !== -1) {
          project.blocks.splice(blockIndex, 1);
          selectedId = project.blocks[blockIndex - 1]?.id ?? project.blocks[0]?.id ?? null;
          renderCanvas();
        }
      }
    });
  }

  bindField(inspector, "#fieldCol", (target, value) => {
    target.col = Number(value);
    clampBlock(target);
  });
  bindField(inspector, "#fieldRow", (target, value) => {
    target.row = Number(value);
    clampBlock(target);
  });
  bindField(inspector, "#fieldTitle", (target, value) => (target.props.title = value));
  bindField(inspector, "#fieldSubtitle", (target, value) => (target.props.subtitle = value));
  bindField(inspector, "#fieldContent", (target, value) => (target.props.content = value));
  bindField(inspector, "#fieldImageTextTitle", (target, value) => (target.props.subBlocks.text.title = value));
  bindField(inspector, "#fieldImageTextContent", (target, value) => (target.props.subBlocks.text.content = value));
  bindField(inspector, "#fieldImageLayout", (target, value) => (target.props.subBlocks.settings.layout = value));
  bindField(inspector, "#fieldImageRatio", (target, value) => {
    target.props.subBlocks.settings.imageRatio = clampImageRatio(value);
    const ratioLabel = inspector.querySelector("#fieldImageRatioValue");
    if (ratioLabel) {
      ratioLabel.textContent = `${target.props.subBlocks.settings.imageRatio}%`;
    }
  });
  bindField(inspector, "#fieldLabel", (target, value) => (target.props.label = value));
  bindField(inspector, "#fieldHref", (target, value) => (target.props.href = value));
  bindField(inspector, "#fieldImageFit", (target, value) => {
    target.props.fit = getImageFit(value);
  });
  bindField(inspector, "#fieldImageSubFit", (target, value) => {
    target.props.subBlocks.image.fit = getImageFit(value);
  });
  bindField(inspector, "#fieldButtonOverlayTarget", (target, value) => {
    target.props.overlay = target.props.overlay ?? {};
    target.props.overlay.targetBlockId = value;
    syncOverlayButtons();
  });
  bindField(inspector, "#fieldButtonOverlayPosition", (target, value) => {
    target.props.overlay = target.props.overlay ?? {};
    target.props.overlay.position = value;
  });
  bindField(inspector, "#fieldAlt", (target, value) => {
    if (target.type === "imageText") {
      target.props.subBlocks.image.alt = value;
      return;
    }
    target.props.alt = value;
  });
  bindField(inspector, "#fieldSrc", (target, value) => {
    if (target.type === "imageText") {
      target.props.subBlocks.image.src = value;
      return;
    }
    target.props.src = value;
  });
  bindField(inspector, "#fieldPromoEyebrow", (target, value) => (target.props.subBlocks.content.eyebrow = value));
  bindField(inspector, "#fieldPromoTitle", (target, value) => (target.props.subBlocks.content.title = value));
  bindField(inspector, "#fieldPromoContent", (target, value) => (target.props.subBlocks.content.description = value));
  bindField(inspector, "#fieldPromoCtaLabel", (target, value) => (target.props.subBlocks.cta.label = value));
  bindField(inspector, "#fieldPromoCtaHref", (target, value) => (target.props.subBlocks.cta.href = value));
  bindField(inspector, "#fieldPromoBg", (target, value) => (target.props.subBlocks.style.backgroundColor = value));
  bindField(inspector, "#fieldProductsHeading", (target, value) => (target.props.subBlocks.heading.text = value));
  bindField(inspector, "#fieldLeftTitle", (target, value) => (target.props.subBlocks.productA.title = value));
  bindField(inspector, "#fieldLeftPrice", (target, value) => (target.props.subBlocks.productA.price = value));
  bindField(inspector, "#fieldLeftHref", (target, value) => (target.props.subBlocks.productA.href = value));
  bindField(inspector, "#fieldLeftImage", (target, value) => (target.props.subBlocks.productA.image = value));
  bindField(inspector, "#fieldRightTitle", (target, value) => (target.props.subBlocks.productB.title = value));
  bindField(inspector, "#fieldRightPrice", (target, value) => (target.props.subBlocks.productB.price = value));
  bindField(inspector, "#fieldRightHref", (target, value) => (target.props.subBlocks.productB.href = value));
  bindField(inspector, "#fieldRightImage", (target, value) => (target.props.subBlocks.productB.image = value));
  bindField(inspector, "#fieldBannerTitle", (target, value) => (target.props.subBlocks.banner.title = value));
  bindField(inspector, "#fieldBannerSubtitle", (target, value) => (target.props.subBlocks.banner.subtitle = value));
  bindField(inspector, "#fieldBannerImage", (target, value) => (target.props.subBlocks.banner.image = value));

  if (block.type === "bannerTiles") {
    setupBannerTilesEditor(block);
  }

  const overlayEnabled = inspector.querySelector("#fieldButtonOverlayEnabled");
  if (overlayEnabled) {
    overlayEnabled.disabled = readOnly;
    overlayEnabled.addEventListener("change", () => {
      block.props.overlay = block.props.overlay ?? {};
      block.props.overlay.enabled = overlayEnabled.checked;
      if (overlayEnabled.checked) {
        block.props.overlay.targetBlockId = block.props.overlay.targetBlockId || findBestOverlayTargetId(block);
      } else {
        block.props.overlay.targetBlockId = "";
      }
      syncOverlayButtons();
      renderCanvas();
      renderInspector();
    });
  }

  if (block.type === "tabs") {
    setupTabsEditor(block);
  }

  const upload = inspector.querySelector("#fieldUpload");
  if (upload) {
    upload.disabled = readOnly;
    upload.addEventListener("change", async () => {
      if (!upload.files?.[0]) {
        return;
      }

      const formData = new FormData();
      formData.append("asset", upload.files[0]);

      const response = await fetch(`/api/projects/${project.id}/assets`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        alert("Nie udalo sie wyslac pliku.");
        return;
      }

      const asset = await response.json();
      const selected = findSelectedBlock();
      if (selected.type === "imageText") {
        normalizeComplexBlock(selected);
        selected.props.subBlocks.image.src = asset.url;
        selected.props.subBlocks.image.alt = selected.props.subBlocks.image.alt || asset.fileName;
      } else {
        selected.props.src = asset.url;
        selected.props.alt = selected.props.alt || asset.fileName;
      }
      project.assets = [...(project.assets ?? []), asset];
      updateBlockElement(selected.id);
      renderInspector();
      if (editorMode === "preview") {
        refreshPreview();
      }
    });
  }
}

async function saveProject() {
  if (readOnly) {
    return;
  }

  const response = await fetch(`/api/projects/${project.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project })
  });

  if (!response.ok) {
    const payload = await response.json();
    alert(`Blad zapisu: ${payload.message}`);
    return;
  }

  project = await response.json();
}

async function createProject() {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Newsletter MVP" })
  });

  project = await response.json();
  selectedId = project.blocks[0]?.id ?? null;
  localStorage.setItem("projectId", project.id);
}

async function loadProjectById(projectId) {
  const response = await fetch(`/api/projects/${projectId}`);
  if (!response.ok) {
    return false;
  }

  project = await response.json();
  selectedId = project.blocks[0]?.id ?? null;
  return true;
}

async function loadSharedProject(token) {
  const response = await fetch(`/api/share/${token}`);
  if (!response.ok) {
    alert("Nie znaleziono linku udostepniania.");
    return false;
  }

  const payload = await response.json();
  project = payload.project;
  readOnly = payload.mode === "view";
  selectedId = project.blocks[0]?.id ?? null;
  return true;
}

function setupBlockButtons() {
  for (const button of document.querySelectorAll("[data-block]")) {
    button.addEventListener("click", () => {
      if (readOnly) {
        return;
      }

      const type = button.dataset.block;
      const template = blockTemplates[type];
      project.blocks.push({
        id: uid(),
        type: template.type,
        col: 1,
        row: Math.max(1, ...project.blocks.map((item) => item.row + item.rowSpan)) + 1,
        colSpan: template.colSpan,
        rowSpan: template.rowSpan,
        props: deepClone(template.props)
      });
      selectedId = project.blocks[project.blocks.length - 1].id;
      normalizeComplexBlock(project.blocks[project.blocks.length - 1]);
      renderCanvas();
    });

    button.disabled = readOnly;
  }
}

function setupActions() {
  editModeBtn.addEventListener("click", () => {
    setEditorMode("edit");
  });

  previewModeBtn.addEventListener("click", () => {
    setEditorMode("preview");
  });

  previewDeviceSelect.addEventListener("change", () => {
    previewDevice = previewDeviceSelect.value;
    applyPreviewDevice();
  });

  window.addEventListener("resize", () => {
    if (editorMode === "preview") {
      applyPreviewDevice();
    }
  });

  saveBtn.addEventListener("click", async () => {
    await saveProject();
    alert("Projekt zapisany");
  });

  shareBtn.addEventListener("click", async () => {
    const mode = readOnly ? "view" : "edit";
    const response = await fetch(`/api/projects/${project.id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode })
    });
    const payload = await response.json();
    shareInput.value = `${window.location.origin}${payload.url}`;
    shareDialog.showModal();
  });

  exportBtn.addEventListener("click", () => {
    window.location.href = `/api/projects/${project.id}/export.zip`;
  });

  saveBtn.disabled = readOnly;
  shareBtn.disabled = false;
  setEditorMode("edit");
}

async function bootstrap() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("share");

  if (token) {
    const loaded = await loadSharedProject(token);
    if (!loaded) {
      return;
    }
  } else {
    const projectId = localStorage.getItem("projectId");
    if (projectId) {
      const loaded = await loadProjectById(projectId);
      if (!loaded) {
        await createProject();
      }
    } else {
      await createProject();
    }
  }

  normalizeProjectBlocks();

  setupBlockButtons();
  setupActions();
  renderCanvas();
}

bootstrap();

