/* stats.js -- Pure functions that compute statistics from session history */
var App = App || {};

(function() {
  'use strict';

  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function getLocalDateString(d) {
    return App.Timer.getLocalDateString(d);
  }

  function today() {
    return getLocalDateString(new Date());
  }

  /* Sum of focus minutes for sessions on a given date */
  function minutesForDate(sessions, dateStr) {
    var sum = 0;
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i].date === dateStr) {
        sum += sessions[i].duration || 0;
      }
    }
    return sum;
  }

  function focusToday(sessions) {
    return minutesForDate(sessions, today());
  }

  function focusThisWeek(sessions) {
    var sum = 0;
    var now = new Date();
    var dayOfWeek = now.getDay(); /* 0 = Sunday */
    var startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    for (var i = 0; i < sessions.length; i++) {
      var sessionDate = new Date(sessions[i].timestamp || sessions[i].date);
      if (sessionDate >= startOfWeek) {
        sum += sessions[i].duration || 0;
      }
    }
    return sum;
  }

  function focusAllTime(sessions) {
    var sum = 0;
    for (var i = 0; i < sessions.length; i++) {
      sum += sessions[i].duration || 0;
    }
    return sum;
  }

  /* Last 7 days: returns [{date, label, minutes}] */
  function last7Days(sessions) {
    var result = [];
    var d = new Date();
    for (var i = 6; i >= 0; i--) {
      var day = new Date(d);
      day.setDate(d.getDate() - i);
      var dateStr = getLocalDateString(day);
      result.push({
        date: dateStr,
        label: DAY_SHORT[day.getDay()],
        minutes: minutesForDate(sessions, dateStr)
      });
    }
    return result;
  }

  /* Minutes per subject: returns [{subjectId, name, color, minutes}] */
  function timePerSubject(sessions, subjects) {
    var map = {};
    for (var i = 0; i < sessions.length; i++) {
      var sid = sessions[i].subjectId || '_none';
      if (!map[sid]) { map[sid] = 0; }
      map[sid] += sessions[i].duration || 0;
    }

    var result = [];
    var subjectMap = {};
    for (var j = 0; j < subjects.length; j++) {
      subjectMap[subjects[j].id] = subjects[j];
    }

    var key;
    for (key in map) {
      if (!map.hasOwnProperty(key)) continue;
      var sub = subjectMap[key];
      result.push({
        subjectId: key,
        name: sub ? sub.name : 'Unassigned',
        color: sub ? sub.color : '#b2bec3',
        minutes: map[key]
      });
    }

    result.sort(function(a, b) { return b.minutes - a.minutes; });
    return result;
  }

  /* Most productive weekday name */
  function mostProductiveDay(sessions) {
    if (sessions.length === 0) return null;
    var totals = [0, 0, 0, 0, 0, 0, 0];
    for (var i = 0; i < sessions.length; i++) {
      var d = new Date(sessions[i].timestamp || sessions[i].date);
      var day = d.getDay();
      totals[day] += sessions[i].duration || 0;
    }
    var maxIdx = 0;
    for (var j = 1; j < 7; j++) {
      if (totals[j] > totals[maxIdx]) { maxIdx = j; }
    }
    if (totals[maxIdx] === 0) return null;
    return DAY_NAMES[maxIdx];
  }

  /* Streak: consecutive days with at least one session */
  function streak(sessions) {
    if (sessions.length === 0) return 0;

    /* Build set of unique dates with sessions */
    var dateSet = {};
    for (var i = 0; i < sessions.length; i++) {
      dateSet[sessions[i].date] = true;
    }

    var todayStr = today();
    var count = 0;
    var checkDate = new Date();

    /* If today has no session, start from yesterday.
       The user has not broken the streak yet if yesterday had a session. */
    if (!dateSet[todayStr]) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      var ds = getLocalDateString(checkDate);
      if (dateSet[ds]) {
        count++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return count;
  }

  /* Pomodoros completed today */
  function pomodorosToday(sessions) {
    var todayStr = today();
    var count = 0;
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i].date === todayStr) {
        count++;
      }
    }
    return count;
  }

  function formatMinutes(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60);
    var mins = m % 60;
    if (mins === 0) return h + 'h';
    return h + 'h ' + mins + 'm';
  }

  App.Stats = {
    focusToday: focusToday,
    focusThisWeek: focusThisWeek,
    focusAllTime: focusAllTime,
    last7Days: last7Days,
    timePerSubject: timePerSubject,
    mostProductiveDay: mostProductiveDay,
    streak: streak,
    pomodorosToday: pomodorosToday,
    formatMinutes: formatMinutes
  };
})();
