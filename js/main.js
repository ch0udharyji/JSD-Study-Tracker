/* main.js -- Startup */
var App = App || {};

(function() {
  'use strict';

  function boot() {
    /* 1. Load persisted data into the store */
    App.Store.init();

    /* 2. Initialise the UI (binds events, renders initial view) */
    App.UI.init();

    /* 3. Subscribe to store changes so the UI stays in sync */
    App.Store.subscribe(function() {
      App.UI.render();
    });

    /* 4. Resume the timer if it was running before the page closed */
    App.Timer.resumeIfNeeded();

    /* 5. Update timer info on the timer view */
    App.UI.renderTimerInfo();
  }

  /* Run after all deferred scripts have executed and the DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
