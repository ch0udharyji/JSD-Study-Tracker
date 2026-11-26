/* storage.js -- localStorage read/write, schema version, export/import */
var App = App || {};

(function() {
  'use strict';

  var STORAGE_KEY = 'studyPlannerData';
  var CURRENT_SCHEMA = 1;

  var PALETTE = [
    '#6c5ce7', '#00b894', '#e17055', '#0984e3',
    '#f59e0b', '#e84393', '#00cec9', '#636e72'
  ];

  function getDefaults() {
    return {
      schemaVersion: CURRENT_SCHEMA,
      subjects: [],
      tasks: [],
      sessions: [],
      settings: {
        focusDuration: 25,
        shortBreakDuration: 5,
        longBreakDuration: 15,
        dailyGoal: 8,
        autoStart: false,
        soundEnabled: true,
        notificationsEnabled: false
      },
      timerState: {
        mode: 'focus',
        running: false,
        paused: false,
        endTime: null,
        remaining: null,
        taskId: null,
        sessionCount: 0,
        totalDuration: null,
        startedAt: null
      }
    };
  }

  function migrate(data) {
    if (!data || typeof data !== 'object') {
      return getDefaults();
    }
    /* Future migrations go here:
       if (data.schemaVersion < 2) { ... data.schemaVersion = 2; }
    */
    return data;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { return getDefaults(); }
      var data = JSON.parse(raw);
      data = migrate(data);
      /* Fill in any missing top-level keys from defaults */
      var defaults = getDefaults();
      var key;
      for (key in defaults) {
        if (defaults.hasOwnProperty(key) && data[key] === undefined) {
          data[key] = defaults[key];
        }
      }
      if (!data.settings) { data.settings = defaults.settings; }
      var sk;
      for (sk in defaults.settings) {
        if (defaults.settings.hasOwnProperty(sk) && data.settings[sk] === undefined) {
          data.settings[sk] = defaults.settings[sk];
        }
      }
      if (!data.timerState) { data.timerState = defaults.timerState; }
      return data;
    } catch (e) {
      return getDefaults();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      /* Storage full or unavailable -- silent fail */
    }
  }

  function exportData() {
    var data = load();
    return JSON.stringify(data, null, 2);
  }

  function importData(jsonString) {
    try {
      var data = JSON.parse(jsonString);
      if (!data || typeof data !== 'object') { return false; }
      if (!Array.isArray(data.subjects) || !Array.isArray(data.tasks) || !Array.isArray(data.sessions)) {
        return false;
      }
      data = migrate(data);
      data.schemaVersion = CURRENT_SCHEMA;
      save(data);
      return true;
    } catch (e) {
      return false;
    }
  }

  App.Storage = {
    load: load,
    save: save,
    exportData: exportData,
    importData: importData,
    PALETTE: PALETTE,
    getDefaults: getDefaults
  };
})();
