(function migratePersistedWebViewState() {
  var MIGRATION_KEY = "notas-app-webview-migration-v142";
  var MIGRATION_VALUE = "1";
  var isTauriRuntime = Boolean(
    window.__TAURI__
    || window.__TAURI_INTERNALS__
    || window.location.protocol === "tauri:"
    || window.location.hostname === "tauri.localhost"
    || window.location.hostname.endsWith(".tauri.localhost")
  );

  if (!isTauriRuntime) return;

  try {
    if (localStorage.getItem(MIGRATION_KEY) === MIGRATION_VALUE) return;
  } catch (_) {
    return;
  }

  var removals = [
    "notas-app-theme",
    "notas-app-developer-mode",
    "notas-app-profile",
    "background-color",
    "backgroundReset",
  ];

  removals.forEach(function (key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  });

  try {
    for (var index = localStorage.length - 1; index >= 0; index -= 1) {
      var key = localStorage.key(index);
      if (
        key
        && (
          key.indexOf("notas-app-draft-") === 0
          || key.indexOf("notas-app-open-tabs-") === 0
          || key.indexOf("notas-app-read-shared-notes-") === 0
        )
      ) {
        localStorage.removeItem(key);
      }
    }
  } catch (_) {}

  try {
    localStorage.setItem(MIGRATION_KEY, MIGRATION_VALUE);
  } catch (_) {}

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations()
      .then(function (registrations) {
        return Promise.all(registrations.map(function (registration) {
          return registration.unregister();
        }));
      })
      .catch(function () {});
  }

  if ("caches" in window) {
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) { return key.indexOf("notas-standalone-shell-") === 0; })
            .map(function (key) { return caches.delete(key); })
        );
      })
      .catch(function () {});
  }
})();
