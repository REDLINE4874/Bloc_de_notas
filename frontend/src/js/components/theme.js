function applyTheme() {
  document.documentElement.dataset.theme = "dark";
  document.documentElement.style.colorScheme = "dark";
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = "#292929";
  try { localStorage.setItem(THEME_STORAGE_KEY, "dark"); } catch (error) { /* El tema oscuro queda activo durante esta sesi?n. */ }
}

function initializeTheme() { applyTheme(); }
