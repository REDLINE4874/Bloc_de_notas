const appEntranceRoots = ["authScreen", "appShell"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function prepareAppEntrance(root) {
  if (root.hidden) return;

  const elements = [root, ...root.querySelectorAll("*")].filter((element) =>
    element instanceof HTMLElement
    && !element.closest("script, style")
    && !element.matches(".floating-label, [role='tooltip']")
    && !element.closest(".floating-label, [role='tooltip']")
    && !element.matches("#settingsMenu")
    && !element.closest("#settingsMenu")
    && !element.matches(".canvas-format-control")
    && !element.closest(".canvas-format-control")
  );

  elements.forEach((element, index) => {
    element.classList.remove("app-enter-element");
  });
  void root.offsetWidth;
  elements.forEach((element, index) => {
    element.style.setProperty("--app-enter-index", String(Math.min(index, 18)));
    element.classList.add("app-enter-element");
  });
}

appEntranceRoots.forEach(prepareAppEntrance);

const appEntranceObserver = new MutationObserver((records) => {
  records.forEach((record) => {
    if (record.type !== "attributes" || record.attributeName !== "hidden") return;
    const root = record.target;
    if (root instanceof HTMLElement && appEntranceRoots.includes(root)) {
      prepareAppEntrance(root);
    }
  });
});

appEntranceRoots.forEach((root) => {
  appEntranceObserver.observe(root, { attributes: true, attributeFilter: ["hidden"] });
});
