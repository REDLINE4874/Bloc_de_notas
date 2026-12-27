const noteContextMenuAnchor = document.getElementById("noteContextMenuAnchor");
const noteContextMenu = document.getElementById("noteContextMenu");
const noteContextMenuItems = document.getElementById("noteContextMenuItems");
const cutSelectedText = document.getElementById("cutSelectedText");
const copySelectedText = document.getElementById("copySelectedText");
const pasteIntoNote = document.getElementById("pasteIntoNote");
const formatSelectedText = document.getElementById("formatSelectedText");
const formatActiveNote = document.getElementById("formatActiveNote");
const formatStyleField = document.getElementById("formatStyleField");
const formatColorField = document.getElementById("formatColorField");
const fontSizeDialogTitle = document.getElementById("fontSizeDialogTitle");
const formatDialogDescription = document.getElementById("formatDialogDescription");
const textColorInput = document.getElementById("textColorInput");
const resetTextColor = document.getElementById("resetTextColor");
const textColorPicker = document.getElementById("textColorPicker");
const textColorPickerTrigger = document.getElementById("textColorPickerTrigger");
const textColorPalette = document.getElementById("textColorPalette");
const highlightColorPicker = document.getElementById("highlightColorPicker");
const highlightColorPickerTrigger = document.getElementById("highlightColorPickerTrigger");
const highlightColorPalette = document.getElementById("highlightColorPalette");
const highlightColorInput = document.getElementById("highlightColorInput");
const resetHighlightColor = document.getElementById("resetHighlightColor");
const highlightThemeColorGrid = document.getElementById("highlightThemeColorGrid");
const highlightStandardColorGrid = document.getElementById("highlightStandardColorGrid");
const highlightColorCurrentSwatch = document.getElementById("highlightColorCurrentSwatch");
const formatHighlightField = document.getElementById("formatHighlightField");
const formatHighlightPickerSlot = document.getElementById("formatHighlightPickerSlot");
const textColorCurrentSwatch = document.getElementById("textColorCurrentSwatch");
const themeColorGrid = document.getElementById("themeColorGrid");
const standardColorGrid = document.getElementById("standardColorGrid");
const noteContextMenuButtons = Array.from(noteContextMenuItems.querySelectorAll("button"));
let contextMenuRange = null;
let contextMenuHasTextSelection = false;
let contextMenuPointer = null;
let selectionToolbarMode = false;
let selectionPointerActive = false;
let selectionToolbarSelectionTimeout = null;
let selectionToolbarDismissed = false;
let noteWideFormatMode = false;
const NOTE_FONT_FAMILY_OPTIONS = [
  { value: NOTE_FONT_FAMILIES[0], label: "Predeterminada" },
  { value: NOTE_FONT_FAMILIES[1], label: "Arial" },
  { value: NOTE_FONT_FAMILIES[2], label: "Aptos (Cuerpo)" },
  { value: NOTE_FONT_FAMILIES[3], label: "Calibri" },
  { value: NOTE_FONT_FAMILIES[4], label: "Georgia" },
  { value: NOTE_FONT_FAMILIES[5], label: "Verdana" },
  { value: NOTE_FONT_FAMILIES[6], label: "Courier New" },
  { value: NOTE_FONT_FAMILIES[7], label: "Times New Roman" },
  { value: NOTE_FONT_FAMILIES[8], label: "Tahoma" },
  { value: NOTE_FONT_FAMILIES[9], label: "Trebuchet MS" },
  { value: NOTE_FONT_FAMILIES[10], label: "Cambria" },
  { value: NOTE_FONT_FAMILIES[11], label: "Garamond" },
  { value: NOTE_FONT_FAMILIES[12], label: "Palatino Linotype" },
  { value: NOTE_FONT_FAMILIES[13], label: "Consolas" },
  { value: NOTE_FONT_FAMILIES[14], label: "Lucida Console" },
  { value: NOTE_FONT_FAMILIES[15], label: "Helvetica" },
  { value: NOTE_FONT_FAMILIES[16], label: "Impact" },
];
const NOTE_FONT_SIZE_OPTIONS = [
  "12px", "13px", "14px", "16px",
  "18px", "20px", "22px", "24px", "26px", "28px", "32px", "36px", "48px", "72px",
].map((value) => ({ value, label: value.slice(0, -2) }));

const NOTE_THEME_COLORS = [
  { label: "Blanco", value: "#FFFFFF" },
  { label: "Negro", value: "#000000" },
  { label: "Gris claro", value: "#E7E6E6" },
  { label: "Azul grisáceo", value: "#44546A" },
  { label: "Azul claro", value: "#5B9BD5" },
  { label: "Naranja", value: "#ED7D31" },
  { label: "Gris", value: "#A5A5A5" },
  { label: "Dorado", value: "#FFC000" },
  { label: "Azul", value: "#4472C4" },
  { label: "Verde", value: "#70AD47" },
];
const NOTE_STANDARD_COLORS = [
  { label: "Rojo oscuro", value: "#C00000" },
  { label: "Rojo", value: "#FF0000" },
  { label: "Naranja", value: "#FFC000" },
  { label: "Amarillo", value: "#FFFF00" },
  { label: "Verde claro", value: "#92D050" },
  { label: "Verde", value: "#00B050" },
  { label: "Cian", value: "#00B0F0" },
  { label: "Azul", value: "#0070C0" },
  { label: "Azul oscuro", value: "#002060" },
  { label: "Morado", value: "#7030A0" },
];
const NOTE_THEME_TINTS = [
  { amount: 0.8, label: "80 % más claro" },
  { amount: 0.6, label: "60 % más claro" },
  { amount: 0.4, label: "40 % más claro" },
  { amount: 0.2, label: "20 % más claro" },
  { amount: 0.25, label: "25 % más oscuro", target: "#000000" },
];

function mixHexColors(source, target, amount) {
  const mixed = [1, 3, 5].map((offset) => {
    const sourceChannel = Number.parseInt(source.slice(offset, offset + 2), 16);
    const targetChannel = Number.parseInt(target.slice(offset, offset + 2), 16);
    return Math.round(sourceChannel + (targetChannel - sourceChannel) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${mixed.join("")}`.toUpperCase();
}

function createTextColorGrid(grid, rows, onSelect = selectTextColor) {
  grid.replaceChildren();
  rows.forEach((colors) => {
    const row = document.createElement("div");
    row.setAttribute("role", "row");
    colors.forEach(({ label, value }) => {
      const swatch = document.createElement("button");
      swatch.className = "format-color-swatch";
      swatch.type = "button";
      swatch.setAttribute("role", "gridcell");
      swatch.setAttribute("aria-label", label);
      swatch.setAttribute("aria-pressed", "false");
      swatch.tabIndex = grid.childElementCount === 0 && row.childElementCount === 0 ? 0 : -1;
      swatch.dataset.color = value;
      swatch.style.setProperty("--swatch-color", value);
      swatch.addEventListener("pointerdown", (event) => event.preventDefault());
      swatch.addEventListener("click", () => onSelect(value));
      row.append(swatch);
    });
    grid.append(row);
  });
}

function normalizeColorToHex(color) {
  const rgb = color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgb) {
    return `#${rgb.slice(1, 4)
      .map((channel) => Number(channel).toString(16).padStart(2, "0"))
      .join("")}`.toUpperCase();
  }
  return /^#[0-9a-f]{6}$/i.test(color) ? color : "";
}

function getExplicitTextColor(range) {
  if (!range) return "";
  let element = range.startContainer instanceof Element
    ? range.startContainer
    : range.startContainer.parentElement;
  while (element && element !== noteContent) {
    if (element instanceof HTMLElement && element.style.color) {
      return element.style.color;
    }
    element = element.parentElement;
  }
  return "";
}

function getExplicitTextBackgroundColor(range) {
  if (!range) return "";
  let element = range.startContainer instanceof Element
    ? range.startContainer
    : range.startContainer.parentElement;
  while (element && element !== noteContent) {
    if (element instanceof HTMLElement && element.style.backgroundColor) return element.style.backgroundColor;
    element = element.parentElement;
  }
  return "";
}

function positionColorPalette(palette, trigger) {
  if (palette.hidden) return;
  palette.style.removeProperty("max-height");
  const viewport = window.visualViewport;
  const viewportLeft = viewport?.offsetLeft || 0;
  const viewportTop = viewport?.offsetTop || 0;
  const viewportWidth = viewport?.width || window.innerWidth;
  const viewportHeight = viewport?.height || window.innerHeight;
  const triggerRect = trigger.getBoundingClientRect();
  const edge = 8;
  const gap = 6;
  const paletteWidth = Math.min(350, viewportWidth - edge * 2);
  palette.style.width = `${paletteWidth}px`;
  palette.style.maxWidth = `${paletteWidth}px`;
  const paletteHeight = palette.scrollHeight;
  const below = viewportTop + viewportHeight - triggerRect.bottom - gap - edge;
  const above = triggerRect.top - viewportTop - gap - edge;
  const openAbove = below < paletteHeight && above > below;
  const height = Math.max(0, Math.min(paletteHeight, openAbove ? above : below, viewportHeight - edge * 2));
  const preferredLeft = triggerRect.right - paletteWidth;
  const left = Math.max(viewportLeft + edge, Math.min(preferredLeft, viewportLeft + viewportWidth - paletteWidth - edge));
  palette.style.left = `${left}px`;
  palette.style.maxHeight = `${height}px`;
  palette.style.top = `${openAbove
    ? Math.max(viewportTop + edge, triggerRect.top - height - gap)
    : Math.min(triggerRect.bottom + gap, viewportTop + viewportHeight - height - edge)}px`;
}

function positionTextColorPalette() {
  positionColorPalette(textColorPalette, textColorPickerTrigger);
}

function positionHighlightColorPalette() {
  positionColorPalette(highlightColorPalette, highlightColorPickerTrigger);
}

function closeTextColorPalette(restoreFocus = false) {
  if (textColorPalette.hidden) return;
  textColorPalette.hidden = true;
  textColorPickerTrigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) textColorPickerTrigger.focus();
}

function syncTextColorPaletteContainer() {
  const parent = fontSizeDialog.open ? fontSizeDialog : document.body;
  if (textColorPalette.parentElement !== parent) parent.append(textColorPalette);
}

function syncHighlightColorPaletteContainer() {
  const parent = fontSizeDialog.open ? fontSizeDialog : document.body;
  if (highlightColorPalette.parentElement !== parent) parent.append(highlightColorPalette);
}

function openTextColorPalette(event) {
  syncTextColorPaletteContainer();
  const activeRange = getEditorSelectionRange();
  if (activeRange && !activeRange.collapsed) savedEditorSelection = activeRange.cloneRange();
  const range = activeRange || (savedEditorSelection
    && noteContent.contains(savedEditorSelection.startContainer)
    && noteContent.contains(savedEditorSelection.endContainer)
    ? savedEditorSelection
    : null);
  noteWideFormatMode = !(range && !range.collapsed);
  if (!textColorPalette.hidden) {
    closeTextColorPalette();
    return;
  }
  document.querySelectorAll("[data-share-select].is-open").forEach((root) => closeShareSelect(root));
  textColorPalette.hidden = false;
  textColorPickerTrigger.setAttribute("aria-expanded", "true");
  textColorPalette.style.width = "350px";
  positionTextColorPalette();
  if (event.detail === 0) resetTextColor.focus();
  window.requestAnimationFrame(positionTextColorPalette);
}

function selectTextColor(color) {
  applyInlineStyle("color", color);
  closeTextColorPalette(true);
  finishFormatSheetIfOpen();
}

function openHighlightColorPalette(event) {
  syncHighlightColorPaletteContainer();
  const activeRange = getEditorSelectionRange();
  if (activeRange && !activeRange.collapsed) savedEditorSelection = activeRange.cloneRange();
  const range = activeRange || (savedEditorSelection
    && noteContent.contains(savedEditorSelection.startContainer)
    && noteContent.contains(savedEditorSelection.endContainer)
    ? savedEditorSelection
    : null);
  noteWideFormatMode = !(range && !range.collapsed);
  if (!highlightColorPalette.hidden) {
    closeHighlightColorPalette();
    return;
  }
  document.querySelectorAll("[data-share-select].is-open").forEach((root) => closeShareSelect(root));
  highlightColorPalette.hidden = false;
  highlightColorPickerTrigger.setAttribute("aria-expanded", "true");
  highlightColorPalette.style.width = "350px";
  positionHighlightColorPalette();
  if (event.detail === 0) resetHighlightColor.focus();
  requestAnimationFrame(positionHighlightColorPalette);
}

function closeHighlightColorPalette(restoreFocus = false) {
  if (highlightColorPalette.hidden) return;
  highlightColorPalette.hidden = true;
  highlightColorPickerTrigger.setAttribute("aria-expanded", "false");
  if (restoreFocus) highlightColorPickerTrigger.focus();
}

function selectHighlightColor(color) {
  applyInlineStyle("background-color", color);
  closeHighlightColorPalette(true);
  finishFormatSheetIfOpen();
}

function finishFormatSheetIfOpen() {
  if (fontSizeDialog.open && !selectionToolbarMode) closeFormatDialog(true);
}

function navigateTextColorGrid(event) {
  const grid = event.currentTarget;
  const swatches = Array.from(grid.querySelectorAll(".format-color-swatch"));
  const currentIndex = swatches.indexOf(event.target);
  if (currentIndex < 0) return;

  const columns = grid.querySelector('[role="row"]').childElementCount;
  const rtl = getComputedStyle(grid).direction === "rtl";
  let nextIndex;
  if (event.key === "ArrowRight") nextIndex = currentIndex + (rtl ? -1 : 1);
  else if (event.key === "ArrowLeft") nextIndex = currentIndex + (rtl ? 1 : -1);
  else if (event.key === "ArrowDown") nextIndex = currentIndex + columns;
  else if (event.key === "ArrowUp") nextIndex = currentIndex - columns;
  else if (event.key === "Home") nextIndex = currentIndex - (currentIndex % columns);
  else if (event.key === "End") nextIndex = Math.min(
    currentIndex - (currentIndex % columns) + columns - 1,
    swatches.length - 1,
  );
  else return;

  if (nextIndex < 0 || nextIndex >= swatches.length) return;
  event.preventDefault();
  swatches[currentIndex].tabIndex = -1;
  swatches[nextIndex].tabIndex = 0;
  swatches[nextIndex].focus();
}

createTextColorGrid(themeColorGrid, [
  NOTE_THEME_COLORS,
  ...NOTE_THEME_TINTS.map(({ amount, label, target = "#FFFFFF" }) => NOTE_THEME_COLORS.map((color) => ({
    label: `${color.label}, ${label}`,
    value: mixHexColors(color.value, target, amount),
  }))),
]);
createTextColorGrid(standardColorGrid, [NOTE_STANDARD_COLORS]);
createTextColorGrid(highlightThemeColorGrid, [
  NOTE_THEME_COLORS,
  ...NOTE_THEME_TINTS.map(({ amount, label, target = "#FFFFFF" }) => NOTE_THEME_COLORS.map((color) => ({
    label: `${color.label}, ${label}`,
    value: mixHexColors(color.value, target, amount),
  }))),
], selectHighlightColor);
createTextColorGrid(highlightStandardColorGrid, [NOTE_STANDARD_COLORS], selectHighlightColor);

function getEditorSelectionRange() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return noteContent.contains(range.startContainer) && noteContent.contains(range.endContainer)
    ? range.cloneRange()
    : null;
}

function getPlainTextFromEditorRange(range) {
  return getPlainTextFromRichContent(range.cloneContents());
}

function insertPlainTextAtEditorRange(range, pastedText) {
  if (!range
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) return false;
  const selection = window.getSelection();
  if (!selection) return false;
  const availableLength = Math.max(0, NOTE_MAX_LENGTH - readNoteContentText().length + range.toString().length);
  const text = pastedText.slice(0, availableLength);
  range.deleteContents();
  const pastedNode = document.createTextNode(text);
  range.insertNode(pastedNode);
  range.setStartAfter(pastedNode);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  saveEditorSelection();
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}

function getEditorRangeAtPoint(x, y) {
  const position = document.caretPositionFromPoint?.(x, y);
  if (position && noteContent.contains(position.offsetNode)) {
    const range = document.createRange();
    range.setStart(position.offsetNode, position.offset);
    range.collapse(true);
    return range;
  }
  const pointRange = document.caretRangeFromPoint?.(x, y);
  if (pointRange && noteContent.contains(pointRange.startContainer)) return pointRange;
  const endRange = document.createRange();
  endRange.selectNodeContents(noteContent);
  endRange.collapse(false);
  return endRange;
}

function insertShortDateTime() {
  const note = currentNote();
  const range = getEditorSelectionRange();
  if (!note || !canEditNote(note) || !range) return false;

  const text = shortDateTimeFormatter.format(new Date());
  const availableLength = Math.max(0, NOTE_MAX_LENGTH - getEditorTextLength() + range.toString().length);
  if (text.length > availableLength) {
    setGlobalStatus("El contenido de la nota admite hasta 20 000 caracteres.", true);
    return true;
  }

  const selection = window.getSelection();
  range.deleteContents();
  const insertedText = document.createTextNode(text);
  range.insertNode(insertedText);
  range.setStartAfter(insertedText);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  saveEditorSelection();
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}

function restoreEditorSelection(range = savedEditorSelection) {
  if (!range
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) return;
  if (!fontSizeDialog.open) noteContent.focus({ preventScroll: true });
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range.cloneRange());
}

function getFormattingRange() {
  const activeRange = getEditorSelectionRange();
  const savedRange = savedEditorSelection
    && noteContent.contains(savedEditorSelection.startContainer)
    && noteContent.contains(savedEditorSelection.endContainer)
    ? savedEditorSelection.cloneRange()
    : null;
  if (activeRange && !activeRange.collapsed) return activeRange;
  if (savedRange && !savedRange.collapsed) return savedRange;
  return activeRange || savedRange || document.createRange();
}

function saveEditorSelection() {
  savedEditorSelection = getEditorSelectionRange();
  updateCodeCaretStyle(savedEditorSelection);
  updateFormatToolbarState();
  if (selectionToolbarMode) positionSelectionFormatToolbar();
}

function updateNoteSelectionCount(range) {
  const count = !noteEditor.hidden && range && !range.collapsed
    ? getPlainTextFromEditorRange(range).length
    : 0;
  noteSelectionCount.hidden = count === 0;
  noteSelectionCount.textContent = count === 1
    ? "1 carácter seleccionado"
    : `${count} caracteres seleccionados`;
}

function updateCodeCaretStyle(range) {
  const startNode = range?.startContainer;
  const startElement = startNode instanceof Element ? startNode : startNode?.parentElement;
  const codeBlock = range?.collapsed ? startElement?.closest('pre[data-language]') : null;
  noteContent.classList.toggle("is-caret-in-code", Boolean(codeBlock && noteContent.contains(codeBlock)));
}

function removeInlineStyle(fragment, property) {
  fragment.querySelectorAll("span[style]").forEach((span) => {
    span.style.removeProperty(property);
    if (!span.getAttribute("style")) span.removeAttribute("style");
  });
}

function getFullSelectionSpan(range) {
  const selectedText = range.toString();
  let element = range.commonAncestorContainer instanceof Element
    ? range.commonAncestorContainer
    : range.commonAncestorContainer.parentElement;
  while (element && element !== noteContent) {
    if (element.tagName === "SPAN"
      && !element.querySelector("br")
      && element.textContent === selectedText) return element;
    element = element.parentElement;
  }
  return null;
}

function getFormattingAncestor(node, tagNames) {
  let element = node instanceof Element ? node : node.parentElement;
  while (element && element !== noteContent) {
    if (tagNames.includes(element.tagName)) return element;
    element = element.parentElement;
  }
  return null;
}

function deleteCodeBlock(codeBlock) {
  if (!codeBlock || !noteContent.contains(codeBlock)) return false;
  const range = document.createRange();
  range.selectNode(codeBlock);
  range.deleteContents();
  range.collapse(true);
  noteContent.focus();
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  saveEditorSelection();
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}

function isRangeFormatted(range, tagNames) {
  const startAncestor = getFormattingAncestor(range.startContainer, tagNames);
  if (startAncestor && startAncestor === getFormattingAncestor(range.endContainer, tagNames)) return true;
  const contents = range.cloneContents();
  const walker = document.createTreeWalker(contents, NodeFilter.SHOW_TEXT);
  let hasText = false;
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent) continue;
    hasText = true;
    if (!getFormattingAncestor(walker.currentNode, tagNames)) return false;
  }
  return hasText;
}

function applyInlineStyle(property, value) {
  if (noteWideFormatMode) {
    applyNoteWideInlineStyle(property, value);
    return;
  }
  restoreEditorSelection();
  const range = getFormattingRange();
  if (range.collapsed) return;
  const existingSpan = getFullSelectionSpan(range);
  if (existingSpan) {
    if (value) existingSpan.style.setProperty(property, value);
    else existingSpan.style.removeProperty(property);
    if (!existingSpan.getAttribute("style")) existingSpan.removeAttribute("style");
    saveEditorSelection();
    noteContent.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  const contents = range.extractContents();
  removeInlineStyle(contents, property);
  const wrapper = document.createElement("span");
  if (value) wrapper.style.setProperty(property, value);
  wrapper.append(contents);
  range.insertNode(wrapper);
  range.selectNodeContents(wrapper);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  saveEditorSelection();
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
}

function captureNoteSelectionBoundaries(range) {
  if (!range
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) return null;

  const captureBoundary = (container, offset) => ({
    container,
    offset,
    beforeNode: container.nodeType === Node.TEXT_NODE ? null : container.childNodes[offset - 1] || null,
    afterNode: container.nodeType === Node.TEXT_NODE ? null : container.childNodes[offset] || null,
  });
  return {
    start: captureBoundary(range.startContainer, range.startOffset),
    end: captureBoundary(range.endContainer, range.endOffset),
  };
}

function getDirectChildWithin(node, parent) {
  let child = node;
  while (child && child.parentNode !== parent) child = child.parentNode;
  return child?.parentNode === parent ? child : null;
}

function restoreNoteSelectionBoundaries(snapshot) {
  if (!snapshot) return null;
  const restoreBoundary = ({ container, offset, beforeNode, afterNode }) => {
    if (!noteContent.contains(container)) return null;
    if (container.nodeType === Node.TEXT_NODE) {
      return { container, offset: Math.min(offset, container.textContent.length) };
    }
    const afterChild = afterNode && getDirectChildWithin(afterNode, container);
    if (afterChild) return { container, offset: Array.prototype.indexOf.call(container.childNodes, afterChild) };
    const beforeChild = beforeNode && getDirectChildWithin(beforeNode, container);
    if (beforeChild) {
      return { container, offset: Array.prototype.indexOf.call(container.childNodes, beforeChild) + 1 };
    }
    return { container, offset: Math.min(offset, container.childNodes.length) };
  };
  const start = restoreBoundary(snapshot.start);
  const end = restoreBoundary(snapshot.end);
  if (!start || !end) return null;

  const range = document.createRange();
  range.setStart(start.container, start.offset);
  range.setEnd(end.container, end.offset);
  return range;
}

function captureNoteSelectionState() {
  return {
    active: captureNoteSelectionBoundaries(getEditorSelectionRange()),
    saved: captureNoteSelectionBoundaries(savedEditorSelection),
    pending: captureNoteSelectionBoundaries(pendingEditorSelection),
  };
}

function restoreNoteSelectionState(state) {
  const saved = restoreNoteSelectionBoundaries(state.saved);
  const pending = restoreNoteSelectionBoundaries(state.pending);
  if (saved) savedEditorSelection = saved;
  if (pending) pendingEditorSelection = pending;

  const active = restoreNoteSelectionBoundaries(state.active);
  if (!active) return;
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(active);
  savedEditorSelection = active.cloneRange();
}

function applyNoteWideInlineStyle(property, value) {
  const selectionState = captureNoteSelectionState();
  const walker = document.createTreeWalker(noteContent, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent) textNodes.push(walker.currentNode);
  }

  if (textNodes.length === 0) {
    let marker = noteContent.querySelector('span[data-note-format="true"]');
    if (!marker) {
      marker = document.createElement("span");
      marker.dataset.noteFormat = "true";
      noteContent.append(marker);
    }
    marker.style.setProperty(property, value);
  } else {
    textNodes.forEach((textNode) => {
      const marker = textNode.parentElement?.closest('span[data-note-format="true"]');
      if (marker) {
        marker.style.setProperty(property, value);
        return;
      }
      const wrapper = document.createElement("span");
      wrapper.dataset.noteFormat = "true";
      wrapper.style.setProperty(property, value);
      textNode.replaceWith(wrapper);
      wrapper.append(textNode);
    });
  }

  if (property === "background-color" && textNodes.length > 0) noteContent.style.removeProperty(property);
  else noteContent.style.setProperty(property, value);
  restoreNoteSelectionState(selectionState);
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
}

function syncNoteWideFormattingToTypedText() {
  const selectionState = captureNoteSelectionState();
  let marker = noteContent.querySelector('span[data-note-format="true"]');
  if (!marker && (noteContent.style.fontFamily || noteContent.style.fontSize || noteContent.style.fontStyle || noteContent.style.backgroundColor)) {
    marker = document.createElement("span");
    marker.dataset.noteFormat = "true";
    if (noteContent.style.fontFamily) marker.style.fontFamily = noteContent.style.fontFamily;
    if (noteContent.style.fontSize) marker.style.fontSize = noteContent.style.fontSize;
    if (noteContent.style.fontStyle) marker.style.fontStyle = noteContent.style.fontStyle;
    if (noteContent.style.backgroundColor) marker.style.backgroundColor = noteContent.style.backgroundColor;
    noteContent.append(marker);
  }
  if (!marker) return;

  const walker = document.createTreeWalker(noteContent, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.textContent
      && !walker.currentNode.parentElement?.closest('span[data-note-format="true"]')) {
      textNodes.push(walker.currentNode);
    }
  }
  textNodes.forEach((textNode) => {
    const wrapper = document.createElement("span");
    wrapper.dataset.noteFormat = "true";
    if (marker.style.fontFamily) wrapper.style.fontFamily = marker.style.fontFamily;
    if (marker.style.fontSize) wrapper.style.fontSize = marker.style.fontSize;
    if (marker.style.fontStyle) wrapper.style.fontStyle = marker.style.fontStyle;
    if (marker.style.backgroundColor) wrapper.style.backgroundColor = marker.style.backgroundColor;
    textNode.replaceWith(wrapper);
    wrapper.append(textNode);
  });
  restoreNoteSelectionState(selectionState);
}

function applyToggleFormat(command) {
  let range = getEditorSelectionRange();
  if (!range || range.collapsed) {
    restoreEditorSelection();
    range = getFormattingRange();
  }
  if (range.collapsed) return;

  const tagNames = command === "bold" ? ["B", "STRONG"] : ["U"];
  const alreadyFormatted = isRangeFormatted(range, tagNames);
  const sharedWrapper = alreadyFormatted
    ? getFormattingAncestor(range.startContainer, tagNames)
    : null;
  const contents = range.extractContents();
  if (alreadyFormatted) {
    Array.from(contents.querySelectorAll(tagNames.join(","))).reverse().forEach((element) => {
      element.replaceWith(...Array.from(element.childNodes));
    });
    const firstSelected = contents.firstChild;
    const lastSelected = contents.lastChild;
    if (sharedWrapper && sharedWrapper.isConnected) {
      const point = range.cloneRange();
      const beforeRange = document.createRange();
      const afterRange = document.createRange();
      let before = document.createDocumentFragment();
      let after = document.createDocumentFragment();
      if (sharedWrapper.contains(point.startContainer)) {
        beforeRange.selectNodeContents(sharedWrapper);
        beforeRange.setEnd(point.startContainer, point.startOffset);
        before = beforeRange.cloneContents();
        afterRange.selectNodeContents(sharedWrapper);
        afterRange.setStart(point.startContainer, point.startOffset);
        after = afterRange.cloneContents();
      }
      const replacement = document.createDocumentFragment();
      if (before.textContent || before.querySelector("br")) {
        const beforeWrapper = sharedWrapper.cloneNode(false);
        beforeWrapper.append(before);
        replacement.append(beforeWrapper);
      }
      replacement.append(contents);
      if (after.textContent || after.querySelector("br")) {
        const afterWrapper = sharedWrapper.cloneNode(false);
        afterWrapper.append(after);
        replacement.append(afterWrapper);
      }
      sharedWrapper.replaceWith(replacement);
    } else {
      range.insertNode(contents);
    }
    if (firstSelected && lastSelected) {
      range.setStartBefore(firstSelected);
      range.setEndAfter(lastSelected);
    }
  } else {
    const wrapper = document.createElement(command === "bold" ? "strong" : "u");
    wrapper.append(contents);
    range.insertNode(wrapper);
    range.selectNodeContents(wrapper);
  }
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  saveEditorSelection();
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
}

function rangeHasFormat(range, command) {
  const tagNames = command === "bold" ? ["B", "STRONG"] : ["U"];
  return isRangeFormatted(range, tagNames);
}

function updateFormatToolbarState() {
  const range = getEditorSelectionRange() || savedEditorSelection;
  const rangeStyle = range ? getComputedStyle(range.commonAncestorContainer instanceof Element
    ? range.commonAncestorContainer
    : range.commonAncestorContainer.parentElement || noteContent) : getComputedStyle(noteContent);
  const backgroundColor = normalizeColorToHex(getExplicitTextBackgroundColor(range) || rangeStyle.backgroundColor) || "";
  highlightColorCurrentSwatch.style.setProperty("--current-color", backgroundColor || "transparent");
  highlightColorInput.value = backgroundColor || "#FFFF00";
  resetHighlightColor.setAttribute("aria-pressed", String(!backgroundColor));
  highlightColorPalette.querySelectorAll(".format-color-swatch").forEach((swatch) => {
    swatch.setAttribute("aria-pressed", String(Boolean(backgroundColor && swatch.dataset.color === backgroundColor)));
  });
  if (!fontSizeDialog.open) return;
  const parent = range?.commonAncestorContainer;
  const element = parent instanceof Element ? parent : parent?.parentElement;
  const style = element && noteContent.contains(element) ? getComputedStyle(element) : null;
  const fontFamily = style
    ? NOTE_FONT_FAMILY_OPTIONS.find(({ value }) => value.replace(/["']/g, "").toLowerCase() === style.fontFamily.replace(/["']/g, "").toLowerCase())?.value || NOTE_FONT_FAMILIES[0]
    : NOTE_FONT_FAMILIES[0];
  setShareSelectValue("fontFamilySelect", fontFamily);
  const size = style ? `${Math.round(parseFloat(style.fontSize))}px` : "";
  setShareSelectValue("fontSizeSelect", shareSelectHasOption("fontSizeSelect", size) ? size : "16px");
  const explicitColor = normalizeColorToHex(getExplicitTextColor(range));
  const color = explicitColor || normalizeColorToHex(style?.color || "") || "#252936";
  textColorInput.value = color;
  textColorCurrentSwatch.style.setProperty("--current-color", color);
  resetTextColor.setAttribute("aria-pressed", String(!explicitColor));
  document.querySelectorAll(".format-color-swatch").forEach((swatch) => {
    swatch.setAttribute("aria-pressed", String(Boolean(explicitColor && swatch.dataset.color === explicitColor)));
  });
  formatToolbar.querySelectorAll("[data-format-command]").forEach((button) => {
    let pressed = false;
    if (range && noteContent.contains(range.startContainer)) {
      pressed = rangeHasFormat(range, button.dataset.formatCommand);
    }
    button.setAttribute("aria-pressed", String(pressed));
  });
}

function getNoteWideFormatValues() {
  let textNode = null;
  const walker = document.createTreeWalker(noteContent, NodeFilter.SHOW_TEXT);
  if (walker.nextNode()) textNode = walker.currentNode;
  const marker = noteContent.querySelector('span[data-note-format="true"]');
  if (!marker) {
    noteContent.style.removeProperty("font-family");
    noteContent.style.removeProperty("font-size");
  }
  const styleElement = marker || textNode?.parentElement || noteContent;
  const style = getComputedStyle(styleElement);
  const fontFamily = NOTE_FONT_FAMILY_OPTIONS.find(({ value }) => (
    value.replace(/["']/g, "").toLowerCase() === style.fontFamily.replace(/["']/g, "").toLowerCase()
  ))?.value || NOTE_FONT_FAMILIES[0];
  const fontSize = `${Math.round(parseFloat(style.fontSize))}px`;
  return {
    fontFamily,
    fontSize: NOTE_FONT_SIZE_OPTIONS.some(({ value }) => value === fontSize) ? fontSize : "16px",
    color: normalizeColorToHex(style.color || "") || "#252936",
  };
}

function updateNoteFormatSettings() {
  const note = currentNote();
  if (formatActiveNote) formatActiveNote.disabled = activeSection !== "editor" || !note || !canEditNote(note);
  if (!note) {
    noteContent.style.removeProperty("font-family");
    noteContent.style.removeProperty("font-size");
    highlightColorPickerTrigger.disabled = true;
    setShareSelectValue("fontFamilySelect", NOTE_FONT_FAMILIES[0]);
    setShareSelectValue("fontSizeSelect", "16px");
    return;
  }

  const formatValues = getNoteWideFormatValues();
  const marker = noteContent.querySelector('span[data-note-format="true"]');
  if (marker?.style.fontFamily) noteContent.style.fontFamily = marker.style.fontFamily;
  else noteContent.style.removeProperty("font-family");
  if (marker?.style.fontSize) noteContent.style.fontSize = marker.style.fontSize;
  else noteContent.style.removeProperty("font-size");
  setShareSelectValue("fontFamilySelect", formatValues.fontFamily);
  setShareSelectValue("fontSizeSelect", formatValues.fontSize);
  setShareSelectValue("canvasFontFamily", formatValues.fontFamily);
  setShareSelectValue("canvasFontSize", formatValues.fontSize);
  const canvasTextColor = document.getElementById("canvasTextColor");
  if (canvasTextColor) canvasTextColor.value = formatValues.color;
  document.getElementById("canvasTextColorSwatch")?.style.setProperty("--current-color", formatValues.color);
  document.getElementById("canvasBold")?.setAttribute("aria-pressed", String(noteContent.style.fontWeight === "bold" || parseInt(getComputedStyle(noteContent).fontWeight, 10) >= 700));
  document.getElementById("canvasUnderline")?.setAttribute("aria-pressed", String(noteContent.style.textDecoration?.includes("underline") || false));
  const editable = canEditNote(note);
  highlightColorPickerTrigger.disabled = !editable;
  ["canvasFontFamily", "canvasFontSize", "canvasBold", "canvasTextColor"].forEach((id) => {
    const control = document.getElementById(id);
    if (control) control.disabled = !editable;
  });
}

function positionSelectionFormatToolbar(range = savedEditorSelection) {
  if (!selectionToolbarMode || !fontSizeDialog.open || !range) return;
  const selectionStart = range.cloneRange();
  selectionStart.collapse(true);
  const selectionRect = selectionStart.getBoundingClientRect();
  if (!selectionRect.width && !selectionRect.height) return;

  fontSizeDialog.style.left = "0px";
  fontSizeDialog.style.top = "0px";
  const toolbarRect = fontSizeDialog.getBoundingClientRect();
  const edge = 8;
  const gap = 8;
  const left = Math.max(
    edge,
    Math.min(
      selectionRect.left + selectionRect.width / 2 - toolbarRect.width / 2,
      window.innerWidth - toolbarRect.width - edge,
    ),
  );
  const above = selectionRect.top - toolbarRect.height - gap;
  const top = above >= edge
    ? above
    : Math.max(edge, Math.min(selectionRect.bottom + gap, window.innerHeight - toolbarRect.height - edge));

  fontSizeDialog.style.left = `${left}px`;
  fontSizeDialog.style.top = `${top}px`;
}

function openFormatDialog(selectionToolbar = false, noteWideFormat = false) {
  if (noteContent.getAttribute("contenteditable") !== "true") return;
  if (fontSizeDialog.open) {
    if (selectionToolbarMode && !selectionToolbar) closeFormatDialog(true, false);
    else if (selectionToolbarMode && selectionToolbar) {
      savedEditorSelection = getEditorSelectionRange() || savedEditorSelection;
      updateFormatToolbarState();
      positionSelectionFormatToolbar();
      return;
    } else return;
  }
  pendingFormatContent = noteContent.innerHTML;
  pendingStoredContent = String(currentNote()?.content || "");
  const activeSelection = getEditorSelectionRange();
  const savedSelectionIsActive = savedEditorSelection
    && noteContent.contains(savedEditorSelection.startContainer)
    && noteContent.contains(savedEditorSelection.endContainer);
  pendingEditorSelection = activeSelection || (savedSelectionIsActive ? savedEditorSelection.cloneRange() : null);
  savedEditorSelection = pendingEditorSelection?.cloneRange() || null;
  if (selectionToolbar) selectionToolbarDismissed = false;
  noteWideFormatMode = noteWideFormat;
  formatStyleField.hidden = noteWideFormat;
  formatColorField.hidden = noteWideFormat;
  formatHighlightField.hidden = noteWideFormat;
  fontSizeDialogTitle.textContent = noteWideFormat ? "Formato de la nota activa" : "Formato de texto";
  formatDialogDescription.textContent = noteWideFormat
    ? "Elige la fuente y el tamaño para todo el contenido de esta nota."
    : "Elige la fuente, el tamaño, el estilo, el color y el resaltado del texto seleccionado.";
  settingsMenu.hidden = true;
  settingsButton.setAttribute("aria-expanded", "false");
  selectionToolbarMode = selectionToolbar;
  syncCanvasTextColorPicker();
  fontSizeDialog.classList.toggle("is-selection-toolbar", selectionToolbar);
  fontSizeDialog.style.removeProperty("left");
  fontSizeDialog.style.removeProperty("top");
  if (selectionToolbar) {
    fontSizeDialog.show();
    window.requestAnimationFrame(() => {
      if (!fontSizeDialog.open || !selectionToolbarMode) return;
      noteContent.focus({ preventScroll: true });
      restoreEditorSelection(savedEditorSelection);
      positionSelectionFormatToolbar();
    });
  } else fontSizeDialog.showModal();
  syncCanvasTextColorPicker();
  syncCanvasHighlightPicker();
  syncTextColorPaletteContainer();
  syncHighlightColorPaletteContainer();
  updateFormatToolbarState();
  if (noteWideFormat) {
    const formatValues = getNoteWideFormatValues();
    setShareSelectValue("fontFamilySelect", formatValues.fontFamily);
    setShareSelectValue("fontSizeSelect", formatValues.fontSize);
  }
  if (selectionToolbar) positionSelectionFormatToolbar();
  else document.getElementById("fontSizeSelectButton").focus();
}

function canEditCurrentNoteContent() {
  return noteContent.getAttribute("contenteditable") === "true";
}

function openSelectionFormatToolbar() {}

function scheduleSelectionFormatToolbar() {}

function focusNoteContextMenuButton(button) {
  if (!("focusGroup" in HTMLElement.prototype)) {
    noteContextMenuButtons.forEach((item) => {
      item.tabIndex = item === button ? 0 : -1;
    });
  }
  button.focus();
}

function closeNoteContextMenu(range = null) {
  if (noteContextMenu.matches(":popover-open")) noteContextMenu.hidePopover();
  contextMenuRange = null;
  contextMenuHasTextSelection = false;
  if (!range
    || !canEditCurrentNoteContent()
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) return;
  restoreEditorSelection(range);
  saveEditorSelection();
}

async function copyContextText() {
  const range = contextMenuRange?.cloneRange();
  if (!range || range.collapsed) return;
  const text = getPlainTextFromEditorRange(range);
  if (!text) return;

  let writePromise;
  try {
    writePromise = navigator.clipboard.writeText(text);
  } catch (error) {
    closeNoteContextMenu(range);
    setGlobalStatus(`No se pudo copiar el texto: ${error.message}`, true);
    return;
  }
  closeNoteContextMenu(range);
  try {
    await writePromise;
    setGlobalStatus("Texto copiado al portapapeles.");
  } catch (error) {
    setGlobalStatus(`No se pudo copiar el texto: ${error.message}`, true);
  }
}

async function cutContextText() {
  const range = contextMenuRange?.cloneRange();
  if (!range || range.collapsed || !canEditCurrentNoteContent()) return;
  const text = getPlainTextFromEditorRange(range);
  if (!text) return;
  const noteId = activeNoteId;

  let writePromise;
  try {
    writePromise = navigator.clipboard.writeText(text);
  } catch (error) {
    closeNoteContextMenu(range);
    setGlobalStatus(`No se pudo cortar el texto: ${error.message}`, true);
    return;
  }
  closeNoteContextMenu(range);
  try {
    await writePromise;
  } catch (error) {
    setGlobalStatus(`No se pudo cortar el texto: ${error.message}`, true);
    return;
  }

  if (activeNoteId !== noteId
    || !canEditCurrentNoteContent()
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) {
    setGlobalStatus("El texto se copió, pero no se cortó porque cambió la nota activa.", true);
    return;
  }
  if (getPlainTextFromEditorRange(range) !== text) {
    setGlobalStatus("El texto se copió, pero no se cortó porque la selección cambió.", true);
    return;
  }
  if (insertPlainTextAtEditorRange(range, "")) setGlobalStatus("Texto cortado al portapapeles.");
}

async function pasteContextText() {
  const range = contextMenuRange?.cloneRange();
  if (!range || !canEditCurrentNoteContent()) return;
  const noteId = activeNoteId;

  let readPromise;
  try {
    readPromise = navigator.clipboard.readText();
  } catch (error) {
    closeNoteContextMenu(range);
    setGlobalStatus(`No se pudo leer el portapapeles: ${error.message}`, true);
    return;
  }
  closeNoteContextMenu(range);
  try {
    const text = await readPromise;
    if (!text) {
      setGlobalStatus("El portapapeles no contiene texto para pegar.");
      return;
    }
    if (activeNoteId !== noteId
      || !canEditCurrentNoteContent()
      || !noteContent.contains(range.startContainer)
      || !noteContent.contains(range.endContainer)) {
      setGlobalStatus("No se pegó el texto porque cambió la nota activa o sus permisos.", true);
      return;
    }
    restoreEditorSelection(range);
    insertPlainTextAtEditorRange(range, text);
  } catch (error) {
    setGlobalStatus(`No se pudo leer el portapapeles: ${error.message}`, true);
  }
}

function openSelectedTextContextMenu(event) {
  const pointer = contextMenuPointer;
  contextMenuPointer = null;
  const pointerIsRecent = pointer
    && performance.now() - pointer.time < 1000
    && (event.button === 2 || event.ctrlKey);

  const selectionRange = getEditorSelectionRange();
  const selectedRange = selectionRange && !selectionRange.collapsed
    && getPlainTextFromEditorRange(selectionRange)
    ? selectionRange.cloneRange()
    : null;
  if (!canEditCurrentNoteContent() || fontSizeDialog.open) return;

  const eventHasPoint = event.clientX !== 0 || event.clientY !== 0;
  const selectionRect = selectionRange?.getBoundingClientRect();
  const x = pointerIsRecent ? pointer.x : eventHasPoint ? event.clientX : selectionRect?.left || 0;
  const y = pointerIsRecent ? pointer.y : eventHasPoint ? event.clientY : selectionRect?.bottom || 0;
  const range = selectedRange || (!pointerIsRecent && !eventHasPoint && selectionRange
    ? selectionRange.cloneRange()
    : getEditorRangeAtPoint(x, y));
  if (!range) return;

  event.preventDefault();
  contextMenuRange = range.cloneRange();
  contextMenuHasTextSelection = Boolean(selectedRange);
  savedEditorSelection = contextMenuRange.cloneRange();
  cutSelectedText.disabled = !selectedRange;
  copySelectedText.disabled = !selectedRange;
  formatSelectedText.disabled = false;

  noteContextMenuAnchor.style.left = `${x}px`;
  noteContextMenuAnchor.style.top = `${y}px`;

  const canAnchorToPopoverSource = CSS.supports("position-area: block-end")
    && typeof ToggleEvent !== "undefined"
    && "source" in ToggleEvent.prototype;
  noteContextMenu.toggleAttribute("data-anchor-positioned", canAnchorToPopoverSource);
  noteContextMenu.style.removeProperty("left");
  noteContextMenu.style.removeProperty("top");
  if (!noteContextMenu.matches(":popover-open")) {
    if (canAnchorToPopoverSource) noteContextMenu.showPopover({ source: noteContextMenuAnchor });
    else noteContextMenu.showPopover();
  }
  if (!canAnchorToPopoverSource) {
    const menuRect = noteContextMenu.getBoundingClientRect();
    const left = Math.max(8, Math.min(x, window.innerWidth - menuRect.width - 8));
    const top = Math.max(8, Math.min(y, window.innerHeight - menuRect.height - 8));
    noteContextMenu.style.left = `${left}px`;
    noteContextMenu.style.top = `${top}px`;
  }
  const firstEnabledButton = noteContextMenuButtons.find((button) => !button.disabled);
  if (firstEnabledButton) focusNoteContextMenuButton(firstEnabledButton);
}

noteContent.addEventListener("pointerdown", () => {
  selectionPointerActive = true;
  if (selectionToolbarMode) dismissSelectionFormatToolbar();
  else selectionToolbarDismissed = false;
});
noteContent.addEventListener("keydown", (event) => {
  if (!event.shiftKey
    || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"].includes(event.key)) return;
  selectionToolbarDismissed = true;
  window.clearTimeout(selectionToolbarSelectionTimeout);
  selectionToolbarSelectionTimeout = null;
});
document.addEventListener("pointerup", () => {
  selectionPointerActive = false;
}, true);
document.addEventListener("pointercancel", () => {
  selectionPointerActive = false;
}, true);
noteContent.addEventListener("pointerup", (event) => {
  contextMenuPointer = event.button === 2 || event.ctrlKey
    ? { x: event.clientX, y: event.clientY, time: performance.now() }
    : null;
  selectionToolbarDismissed = false;
});
// Deja que el navegador abra su menú contextual en el editor: ahí aparecen
// las sugerencias del corrector ortográfico del navegador.
cutSelectedText.addEventListener("click", cutContextText);
copySelectedText.addEventListener("click", copyContextText);
pasteIntoNote.addEventListener("click", pasteContextText);
formatSelectedText.addEventListener("click", () => {
  const range = contextMenuHasTextSelection && contextMenuRange
    ? contextMenuRange.cloneRange()
    : document.createRange();
  if (!contextMenuHasTextSelection) range.selectNodeContents(noteContent);
  closeNoteContextMenu(range);
  if (!range
    || !noteContent.contains(range.startContainer)
    || !noteContent.contains(range.endContainer)) return;
  openFormatDialog();
});
noteContextMenuItems.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  const button = event.target instanceof Element
    ? event.target.closest("button:not(:disabled)")
    : null;
  if (button && noteContextMenuItems.contains(button)) focusNoteContextMenuButton(button);
});
noteContextMenu.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopPropagation();
  closeNoteContextMenu(contextMenuRange?.cloneRange());
});
noteContextMenu.addEventListener("toggle", (event) => {
  if (event.newState === "closed" && !noteContextMenu.matches(":popover-open")) {
    contextMenuRange = null;
  }
});
noteContextMenuItems.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    window.setTimeout(() => {
      if (!noteContextMenuItems.contains(document.activeElement)
        && noteContextMenu.matches(":popover-open")) closeNoteContextMenu();
    });
    return;
  }
  const hasNativeFocusGroup = "focusGroup" in HTMLElement.prototype;
  if (hasNativeFocusGroup && !["Home", "End"].includes(event.key)) return;
  if (!hasNativeFocusGroup && !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const enabledButtons = noteContextMenuButtons.filter((button) => !button.disabled);
  const currentIndex = enabledButtons.indexOf(document.activeElement);
  if (currentIndex < 0) return;
  let nextIndex;
  if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % enabledButtons.length;
  else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + enabledButtons.length) % enabledButtons.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = enabledButtons.length - 1;
  else return;
  event.preventDefault();
  focusNoteContextMenuButton(enabledButtons[nextIndex]);
});

if (!("focusGroup" in HTMLElement.prototype)) {
  noteContextMenuItems.setAttribute("role", "menu");
  noteContextMenuButtons.forEach((button) => {
    button.setAttribute("role", "menuitem");
    button.tabIndex = -1;
  });
}

textColorPickerTrigger.addEventListener("pointerdown", (event) => {
  const range = getEditorSelectionRange();
  savedEditorSelection = range && !range.collapsed ? range.cloneRange() : null;
  event.preventDefault();
});
textColorPickerTrigger.addEventListener("click", openTextColorPalette);
const canvasTextColorPickerSlot = document.getElementById("canvasTextColorPickerSlot");
const canvasHighlightPickerSlot = document.getElementById("canvasHighlightPickerSlot");
const canvasFormatControls = Array.from(document.querySelectorAll(".canvas-format-control"));
const canvasFormatTrigger = document.getElementById("canvasFormatTrigger");

function syncCanvasFormatNavLayout() {
  if (!canvasFormatControls.length || !canvasFormatTrigger) return;
  const shouldCollapse = window.innerWidth <= 600;
  canvasFormatControls.forEach((control) => control.classList.toggle("is-collapsed", shouldCollapse));
  canvasFormatTrigger.classList.toggle("is-collapsed", shouldCollapse);
}

syncCanvasFormatNavLayout();
window.addEventListener("resize", syncCanvasFormatNavLayout);
window.addEventListener("orientationchange", syncCanvasFormatNavLayout);

function syncCanvasTextColorPicker() {
  if (!textColorPicker || !canvasTextColorPickerSlot || !formatColorField) return;
  if (fontSizeDialog.open) {
    formatColorField.append(textColorPicker);
  } else if (window.innerWidth > 600) {
    canvasTextColorPickerSlot.append(textColorPicker);
    textColorPicker.classList.add("canvas-format-nav__color-picker");
  } else {
    formatColorField.append(textColorPicker);
    textColorPicker.classList.remove("canvas-format-nav__color-picker");
  }
}

function syncCanvasHighlightPicker() {
  if (!highlightColorPicker || !canvasHighlightPickerSlot || !formatHighlightPickerSlot) return;
  if (fontSizeDialog.open) {
    formatHighlightPickerSlot.append(highlightColorPicker);
    highlightColorPicker.classList.remove("canvas-format-nav__color-picker");
  } else if (window.innerWidth > 600) {
    canvasHighlightPickerSlot.append(highlightColorPicker);
    highlightColorPicker.classList.add("canvas-format-nav__color-picker");
  } else {
    formatHighlightPickerSlot.append(highlightColorPicker);
    highlightColorPicker.classList.remove("canvas-format-nav__color-picker");
  }
}

syncCanvasTextColorPicker();
syncCanvasHighlightPicker();
window.addEventListener("resize", syncCanvasTextColorPicker);
window.addEventListener("resize", syncCanvasHighlightPicker);
syncTextColorPaletteContainer();
syncHighlightColorPaletteContainer();

resetTextColor.addEventListener("pointerdown", (event) => event.preventDefault());
resetTextColor.addEventListener("click", () => selectTextColor(""));
themeColorGrid.addEventListener("keydown", navigateTextColorGrid);
standardColorGrid.addEventListener("keydown", navigateTextColorGrid);
textColorInput.addEventListener("input", () => applyInlineStyle("color", textColorInput.value));
textColorInput.addEventListener("change", () => {
  closeTextColorPalette(true);
  finishFormatSheetIfOpen();
});
textColorPalette.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopPropagation();
  closeTextColorPalette(true);
});
textColorPalette.addEventListener("focusout", () => {
  window.setTimeout(() => {
    if (!textColorPicker.contains(document.activeElement) && !textColorPalette.contains(document.activeElement)) closeTextColorPalette();
  });
});
highlightColorPickerTrigger.addEventListener("pointerdown", (event) => {
  const range = getEditorSelectionRange();
  savedEditorSelection = range && !range.collapsed ? range.cloneRange() : null;
  event.preventDefault();
});
highlightColorPickerTrigger.addEventListener("click", openHighlightColorPalette);
resetHighlightColor.addEventListener("pointerdown", (event) => event.preventDefault());
resetHighlightColor.addEventListener("click", () => selectHighlightColor(""));
highlightThemeColorGrid.addEventListener("keydown", navigateTextColorGrid);
highlightStandardColorGrid.addEventListener("keydown", navigateTextColorGrid);
highlightColorInput.addEventListener("input", () => applyInlineStyle("background-color", highlightColorInput.value));
highlightColorInput.addEventListener("change", () => {
  closeHighlightColorPalette(true);
  finishFormatSheetIfOpen();
});
highlightColorPalette.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopPropagation();
  closeHighlightColorPalette(true);
});
highlightColorPalette.addEventListener("focusout", () => {
  window.setTimeout(() => {
    if (!highlightColorPicker.contains(document.activeElement)
      && !highlightColorPalette.contains(document.activeElement)) closeHighlightColorPalette();
  });
});
document.addEventListener("click", (event) => {
  if (!textColorPicker.contains(event.target) && !textColorPalette.contains(event.target)) closeTextColorPalette();
  if (!highlightColorPicker.contains(event.target) && !highlightColorPalette.contains(event.target)) closeHighlightColorPalette();
});
window.addEventListener("resize", positionTextColorPalette);
window.addEventListener("resize", positionHighlightColorPalette);
window.addEventListener("scroll", positionTextColorPalette, true);
window.addEventListener("scroll", positionHighlightColorPalette, true);
window.visualViewport?.addEventListener("resize", positionTextColorPalette);
window.visualViewport?.addEventListener("resize", positionHighlightColorPalette);
window.visualViewport?.addEventListener("scroll", positionTextColorPalette);
window.visualViewport?.addEventListener("scroll", positionHighlightColorPalette);
formatToolbar.querySelectorAll("[data-format-command]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    const range = getEditorSelectionRange();
    if (range && !range.collapsed) savedEditorSelection = range.cloneRange();
    event.preventDefault();
  });
  button.addEventListener("click", () => {
    applyToggleFormat(button.dataset.formatCommand);
    finishFormatSheetIfOpen();
  });
});
codeBlockActions.addEventListener("change", (event) => {
  const languageSelect = event.target instanceof HTMLSelectElement
    ? event.target.closest(".code-block-language-select")
    : null;
  if (!languageSelect || !canEditCurrentNoteContent()) return;

  const language = CODE_LANGUAGE_OPTIONS.find(({ value }) => value === languageSelect.value);
  const code = document.getElementById(languageSelect.dataset.codeLanguageTarget);
  if (!language || !(code instanceof HTMLElement) || code.tagName !== "CODE" || !noteContent.contains(code)) {
    setGlobalStatus("No se encontró el bloque de código para actualizar.", true);
    updateCodeBlockControls();
    return;
  }
  const codeBlock = code.closest("pre");
  if (!codeBlock) {
    setGlobalStatus("No se encontró el contenedor del bloque de código.", true);
    updateCodeBlockControls();
    return;
  }

  const selection = savedEditorSelection
    && noteContent.contains(savedEditorSelection.startContainer)
    && noteContent.contains(savedEditorSelection.endContainer)
    ? savedEditorSelection.cloneRange()
    : null;
  code.dataset.language = language.value;
  codeBlock.dataset.language = language.value;
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
  if (selection) {
    restoreEditorSelection(selection);
    saveEditorSelection();
  }
});
codeBlockActions.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("[data-code-delete-target]")
    : null;
  if (!button || button.disabled) return;
  if (noteContent.getAttribute("contenteditable") !== "true") return;
  const code = document.getElementById(button.dataset.codeDeleteTarget);
  const codeBlock = code?.closest("pre");
  if (!codeBlock) {
    setGlobalStatus("No se encontró el bloque de código para eliminarlo.", true);
    return;
  }
  deleteCodeBlock(codeBlock);
});

if (!("focusGroup" in HTMLElement.prototype)) {
  const toolbarItems = Array.from(formatToolbar.querySelectorAll("button"));
  toolbarItems.forEach((item, index) => {
    item.tabIndex = index === 0 ? 0 : -1;
  });
  formatToolbar.addEventListener("focusin", (event) => {
    if (!toolbarItems.includes(event.target)) return;
    toolbarItems.forEach((item) => {
      item.tabIndex = item === event.target ? 0 : -1;
    });
  });
  formatToolbar.addEventListener("keydown", (event) => {
    const rtl = getComputedStyle(formatToolbar).direction === "rtl";
    const steps = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const step = steps[event.key];
    const currentIndex = toolbarItems.indexOf(document.activeElement);
    let nextIndex = currentIndex;
    if (step) nextIndex = (currentIndex + step + toolbarItems.length) % toolbarItems.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = toolbarItems.length - 1;
    else return;
    event.preventDefault();
    toolbarItems[nextIndex].focus();
  });
}

function closeFormatDialog(saveChanges, restoreEditorFocus = true) {
  closeTextColorPalette();
  closeHighlightColorPalette();
  const contentChanged = noteContent.innerHTML !== pendingFormatContent;
  const selectionToRestore = saveChanges ? savedEditorSelection : pendingEditorSelection;
  if (saveChanges && contentChanged) scheduleNoteSave();
  if (!saveChanges && pendingFormatContent !== null) {
    setNoteContent(pendingStoredContent ?? "");
    updateNoteFindHighlights();
  }
  pendingFormatContent = null;
  pendingStoredContent = null;
  savedEditorSelection = selectionToRestore;
  pendingEditorSelection = null;
  selectionToolbarMode = false;
  noteWideFormatMode = false;
  formatStyleField.hidden = false;
  formatColorField.hidden = false;
  formatHighlightField.hidden = false;
  fontSizeDialogTitle.textContent = "Formato de texto";
  formatDialogDescription.textContent = "Elige la fuente, el tamaño, el estilo, el color y el resaltado del texto seleccionado.";
  fontSizeDialog.classList.remove("is-selection-toolbar");
  fontSizeDialog.style.removeProperty("left");
  fontSizeDialog.style.removeProperty("top");
  fontSizeDialog.close();
  syncTextColorPaletteContainer();
  syncHighlightColorPaletteContainer();
  syncCanvasTextColorPicker();
  syncCanvasHighlightPicker();
  updateNoteFormatSettings();
  if (restoreEditorFocus && currentNote()) {
    noteContent.focus({ preventScroll: true });
    restoreEditorSelection(savedEditorSelection);
  } else if (restoreEditorFocus) {
    settingsButton.focus();
  }
}

function dismissSelectionFormatToolbar() {
  if (!selectionToolbarMode) return;
  selectionToolbarDismissed = true;
  window.clearTimeout(selectionToolbarSelectionTimeout);
  selectionToolbarSelectionTimeout = null;
  const selection = window.getSelection();
  const selectionIsInEditor = Boolean(getEditorSelectionRange());
  closeFormatDialog(true, false);
  savedEditorSelection = null;
  if (selectionIsInEditor) selection?.removeAllRanges();
}

fontSizeDialog.addEventListener("click", (event) => {
  if (!selectionToolbarMode && event.target === fontSizeDialog) closeFormatDialog(true);
});
fontSizeDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  if (selectionToolbarMode) dismissSelectionFormatToolbar();
  else closeFormatDialog(true);
});
document.addEventListener("selectionchange", () => {
  const range = getEditorSelectionRange();
  updateNoteSelectionCount(range);
  updateCodeCaretStyle(range);
  if (range && !selectionToolbarDismissed) savedEditorSelection = range.cloneRange();
  else if (!range && selectionToolbarDismissed) savedEditorSelection = null;
  if (fontSizeDialog.open && selectionToolbarMode) {
    if (fontSizeDialog.contains(document.activeElement)) {
      updateFormatToolbarState();
      return;
    }
    if (!range || range.collapsed || !range.toString().trim()) {
      dismissSelectionFormatToolbar();
      return;
    }
    positionSelectionFormatToolbar(range);
  }
  if (fontSizeDialog.open) updateFormatToolbarState();
});
document.addEventListener("pointerdown", (event) => {
  if (!selectionToolbarMode
    || fontSizeDialog.contains(event.target)
    || noteContent.contains(event.target)) return;
  dismissSelectionFormatToolbar();
}, true);
document.addEventListener("focusin", (event) => {
  if (selectionToolbarMode
    && !fontSizeDialog.contains(event.target)
    && event.target !== noteContent) dismissSelectionFormatToolbar();
});
window.addEventListener("resize", () => {
  if (selectionToolbarMode) positionSelectionFormatToolbar();
});
window.addEventListener("scroll", () => {
  if (selectionToolbarMode) positionSelectionFormatToolbar();
}, true);
findInNote.addEventListener("click", openNoteFind);
formatActiveNote?.addEventListener("click", () => {
  if (formatActiveNote.disabled) return;
  openFormatDialog(false, true);
});
document.getElementById("canvasFormatTrigger")?.addEventListener("click", () => {
  if (!canEditCurrentNoteContent()) return;
  openFormatDialog(false, false);
});
noteContent.addEventListener("input", (event) => {
  if (event.isTrusted) syncNoteWideFormattingToTypedText();
});
document.addEventListener("click", (event) => {
  if (settingsMenu.hidden || event.target.closest(".settings-control")) return;
  settingsMenu.hidden = true;
  settingsButton.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsMenu.hidden) {
    settingsMenu.hidden = true;
    settingsButton.setAttribute("aria-expanded", "false");
    settingsButton.focus();
  }
});
initializeShareSelect("fontFamilySelect", "Predeterminada", NOTE_FONT_FAMILY_OPTIONS, (value) => {
  applyInlineStyle("font-family", value);
  finishFormatSheetIfOpen();
});
initializeShareSelect("fontSizeSelect", "16", NOTE_FONT_SIZE_OPTIONS, (value) => {
  applyInlineStyle("font-size", value);
  finishFormatSheetIfOpen();
});
initializeShareSelect("canvasFontFamily", "Predeterminada", NOTE_FONT_FAMILY_OPTIONS, (value) => {
  if (!canEditCurrentNoteContent()) return;
  const range = getEditorSelectionRange();
  noteWideFormatMode = !(range && !range.collapsed);
  applyInlineStyle("font-family", value);
});
initializeShareSelect("canvasFontSize", "16", NOTE_FONT_SIZE_OPTIONS, (value) => {
  if (!canEditCurrentNoteContent()) return;
  const range = getEditorSelectionRange();
  noteWideFormatMode = !(range && !range.collapsed);
  applyInlineStyle("font-size", value);
});
document.getElementById("canvasTextColor")?.addEventListener("input", (event) => {
  if (!canEditCurrentNoteContent()) return;
  const range = getEditorSelectionRange();
  noteWideFormatMode = !(range && !range.collapsed);
  applyInlineStyle("color", event.target.value);
  document.getElementById("canvasTextColorSwatch")?.style.setProperty("--current-color", event.target.value);
});
function setCanvasNoteStyle(property, enabledValue, disabledValue = "") {
  if (!canEditCurrentNoteContent()) return;
  const isEnabled = noteContent.style[property] === enabledValue;
  noteContent.style[property] = isEnabled ? disabledValue : enabledValue;
  noteContent.dispatchEvent(new Event("input", { bubbles: true }));
  updateNoteFormatSettings();
}

document.getElementById("canvasBold")?.addEventListener("click", () => {
  const range = getEditorSelectionRange();
  if (range && !range.collapsed) applyToggleFormat("bold");
  else setCanvasNoteStyle("fontWeight", "bold", "normal");
});
initializeShareSelect("shareUsername", "Selecciona un usuario", []);
initializeShareSelect("sharePermission", "Selecciona un permiso", [
  { value: "view", label: "Solo lectura" },
  { value: "edit", label: "Puede editar" },
]);
