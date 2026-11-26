/* timer.js -- Timer logic only, no DOM */
var App = App || {};

(function() {
  'use strict';

  /* callbacks set by UI */
  var onTick = null;      /* function(remaining, total, mode) */
  var onComplete = null;  /* function(mode, taskId, logged) */
  var tickInterval = null;

  function getDuration(mode) {
    var s = App.Store.getState().settings;
    switch (mode) {
      case 'focus':      return s.focusDuration * 60 * 1000;
      case 'shortBreak': return s.shortBreakDuration * 60 * 1000;
      case 'longBreak':  return s.longBreakDuration * 60 * 1000;
      default:           return 25 * 60 * 1000;
    }
  }

  function getNextMode(currentMode, sessionCount) {
    if (currentMode === 'focus') {
      return (sessionCount > 0 && sessionCount % 4 === 0) ? 'longBreak' : 'shortBreak';
    }
    return 'focus';
  }

  function start(mode, taskId) {
    var dur = getDuration(mode);
    App.Store.update(function(st) {
      st.timerState.mode = mode;
      st.timerState.running = true;
      st.timerState.paused = false;
      st.timerState.endTime = Date.now() + dur;
      st.timerState.remaining = null;
      st.timerState.totalDuration = dur;
      st.timerState.startedAt = Date.now();
      if (mode === 'focus' && taskId !== undefined) {
        st.timerState.taskId = taskId;
      }
    });
    startTicking();
  }

  function pause() {
    var st = App.Store.getState().timerState;
    if (!st.running || st.paused) { return; }
    var rem = Math.max(0, st.endTime - Date.now());
    App.Store.update(function(s) {
      s.timerState.paused = true;
      s.timerState.running = false;
      s.timerState.remaining = rem;
      s.timerState.endTime = null;
    });
    stopTicking();
  }

  function resume() {
    var st = App.Store.getState().timerState;
    if (!st.paused) { return; }
    var rem = st.remaining || getDuration(st.mode);
    App.Store.update(function(s) {
      s.timerState.paused = false;
      s.timerState.running = true;
      s.timerState.endTime = Date.now() + rem;
      s.timerState.remaining = null;
    });
    startTicking();
  }

  function reset() {
    stopTicking();
    var mode = App.Store.getState().timerState.mode;
    App.Store.update(function(s) {
      s.timerState.running = false;
      s.timerState.paused = false;
      s.timerState.endTime = null;
      s.timerState.remaining = null;
      s.timerState.totalDuration = null;
      s.timerState.startedAt = null;
    });
    if (onTick) { onTick(getDuration(mode), getDuration(mode), mode); }
  }

  function skip() {
    var st = App.Store.getState().timerState;
    var logged = false;
    if (st.mode === 'focus') {
      var total = st.totalDuration || getDuration('focus');
      var elapsed;
      if (st.running && st.endTime) {
        elapsed = total - Math.max(0, st.endTime - Date.now());
      } else if (st.paused && st.remaining != null) {
        elapsed = total - st.remaining;
      } else {
        elapsed = 0;
      }
      /* Log if at least 50% elapsed */
      if (elapsed >= total * 0.5) {
        logSession(st.taskId, elapsed);
        logged = true;
        App.Store.update(function(s) {
          s.timerState.sessionCount = (s.timerState.sessionCount || 0) + 1;
        });
      }
    }
    var newSt = App.Store.getState().timerState;
    var nextMode = getNextMode(st.mode, newSt.sessionCount);
    stopTicking();
    App.Store.update(function(s) {
      s.timerState.running = false;
      s.timerState.paused = false;
      s.timerState.endTime = null;
      s.timerState.remaining = null;
      s.timerState.totalDuration = null;
      s.timerState.startedAt = null;
      s.timerState.mode = nextMode;
    });
    if (onComplete) { onComplete(st.mode, st.taskId, logged); }
    if (onTick) { onTick(getDuration(nextMode), getDuration(nextMode), nextMode); }
  }

  function complete() {
    var st = App.Store.getState().timerState;
    var mode = st.mode;
    var taskId = st.taskId;
    var logged = false;
    stopTicking();

    if (mode === 'focus') {
      var total = st.totalDuration || getDuration('focus');
      logSession(taskId, total);
      logged = true;
      App.Store.update(function(s) {
        s.timerState.sessionCount = (s.timerState.sessionCount || 0) + 1;
      });
    }

    var newSt = App.Store.getState().timerState;
    var nextMode = getNextMode(mode, newSt.sessionCount);

    App.Store.update(function(s) {
      s.timerState.running = false;
      s.timerState.paused = false;
      s.timerState.endTime = null;
      s.timerState.remaining = null;
      s.timerState.totalDuration = null;
      s.timerState.startedAt = null;
      s.timerState.mode = nextMode;
    });

    if (onComplete) { onComplete(mode, taskId, logged); }
    if (onTick) { onTick(getDuration(nextMode), getDuration(nextMode), nextMode); }

    /* Auto-start if enabled */
    var settings = App.Store.getState().settings;
    if (settings.autoStart) {
      start(nextMode, taskId);
    }
  }

  function logSession(taskId, durationMs) {
    var now = new Date();
    var dateStr = getLocalDateString(now);
    var durationMin = Math.round(durationMs / 60000);

    /* Find subject from task */
    var subjectId = null;
    if (taskId) {
      var tasks = App.Store.getState().tasks;
      for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === taskId) {
          subjectId = tasks[i].subjectId;
          break;
        }
      }
    }

    App.Store.update(function(s) {
      s.sessions.push({
        id: generateId(),
        taskId: taskId || null,
        subjectId: subjectId,
        duration: durationMin,
        date: dateStr,
        timestamp: now.getTime(),
        completed: true
      });

      /* Increment completed pomodoros on the linked task */
      if (taskId) {
        for (var i = 0; i < s.tasks.length; i++) {
          if (s.tasks[i].id === taskId) {
            s.tasks[i].completedPomodoros = (s.tasks[i].completedPomodoros || 0) + 1;
            break;
          }
        }
      }
    });
  }

  /* ---- Tick loop ---- */

  function startTicking() {
    stopTicking();
    tick(); /* immediate first tick */
    tickInterval = setInterval(tick, 500);
  }

  function stopTicking() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  function tick() {
    var st = App.Store.getState().timerState;
    if (!st.running || !st.endTime) { return; }
    var remaining = Math.max(0, st.endTime - Date.now());
    var total = st.totalDuration || getDuration(st.mode);
    if (remaining <= 0) {
      complete();
      return;
    }
    if (onTick) { onTick(remaining, total, st.mode); }
  }

  /* ---- Resume on page load ---- */

  function resumeIfNeeded() {
    var st = App.Store.getState().timerState;
    if (st.running && st.endTime) {
      var remaining = st.endTime - Date.now();
      if (remaining <= 0) {
        /* Timer completed while page was closed */
        complete();
      } else {
        startTicking();
      }
    } else if (st.paused && st.remaining != null) {
      /* Show paused state */
      var total = st.totalDuration || getDuration(st.mode);
      if (onTick) { onTick(st.remaining, total, st.mode); }
    } else {
      /* Idle */
      var mode = st.mode || 'focus';
      if (onTick) { onTick(getDuration(mode), getDuration(mode), mode); }
    }
  }

  function setMode(mode) {
    var st = App.Store.getState().timerState;
    if (st.running || st.paused) { return; }
    App.Store.update(function(s) {
      s.timerState.mode = mode;
    });
    if (onTick) { onTick(getDuration(mode), getDuration(mode), mode); }
  }

  function setTask(taskId) {
    App.Store.update(function(s) {
      s.timerState.taskId = taskId || null;
    });
  }

  function isActive() {
    var st = App.Store.getState().timerState;
    return st.running || st.paused;
  }

  /* ---- Helpers ---- */

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  function getLocalDateString(d) {
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  App.Timer = {
    start: start,
    pause: pause,
    resume: resume,
    reset: reset,
    skip: skip,
    complete: complete,
    setMode: setMode,
    setTask: setTask,
    isActive: isActive,
    getDuration: getDuration,
    getNextMode: getNextMode,
    resumeIfNeeded: resumeIfNeeded,
    setOnTick: function(fn) { onTick = fn; },
    setOnComplete: function(fn) { onComplete = fn; },
    getLocalDateString: getLocalDateString,
    generateId: generateId
  };
})();
