/* ui.js -- Rendering and event handling */
var App = App || {};

(function() {
  'use strict';

  var APP_TITLE = 'JSD - Study Tracker';
  var currentView = 'tasks';
  var draggedTaskId = null;
  var selectedColor = '#6c5ce7';
  var filters = {
    subject: 'all',
    priority: 'all',
    status: 'all',
    search: '',
    sort: 'dueDate',
    todayOnly: false
  };

  /* Circumference of timer ring (r=120) */
  var CIRCUMFERENCE = 2 * Math.PI * 120;

  /* ======== Initialisation ======== */

  function init() {
    applyTheme(loadThemePref());
    bindNavigation();
    bindSubjectEvents();
    bindTaskEvents();
    bindTimerEvents();
    bindSettingsEvents();
    bindThemeEvents();
    bindKeyboardShortcuts();
    renderColorPalette();
    render();
  }

  /* ======== Theme ======== */

  function loadThemePref() {
    try { return localStorage.getItem('studyPlannerTheme') || 'system'; } catch(e) { return 'system'; }
  }

  function saveThemePref(pref) {
    try { localStorage.setItem('studyPlannerTheme', pref); } catch(e) { /* silent */ }
  }

  function applyTheme(pref) {
    var root = document.documentElement;
    if (pref === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else if (pref === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      /* System: follow prefers-color-scheme */
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
  }

  function bindThemeEvents() {
    var btns = document.querySelectorAll('.theme-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function() {
        var pref = this.getAttribute('data-theme');
        saveThemePref(pref);
        applyTheme(pref);
        /* Update active state */
        var all = document.querySelectorAll('.theme-btn');
        for (var j = 0; j < all.length; j++) {
          all[j].classList.toggle('active', all[j].getAttribute('data-theme') === pref);
        }
      });
    }

    /* Listen for OS theme changes when "system" is selected */
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function() {
        if (loadThemePref() === 'system') {
          applyTheme('system');
        }
      });
    }
  }

  /* ======== Navigation ======== */

  function switchView(view) {
    currentView = view;
    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) {
      views[i].classList.remove('active');
    }
    var target = document.getElementById('view-' + view);
    if (target) target.classList.add('active');

    var btns = document.querySelectorAll('.nav-btn');
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle('active', btns[j].getAttribute('data-view') === view);
    }
    render();
  }

  function bindNavigation() {
    var btns = document.querySelectorAll('.nav-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function(e) {
        switchView(this.getAttribute('data-view'));
      });
    }
  }

  /* ======== Full render ======== */

  function render() {
    if (currentView === 'tasks') {
      renderSubjects();
      renderFilterSubjects();
      renderTasks();
    } else if (currentView === 'timer') {
      renderTimerInfo();
      updateTaskSelector();
    } else if (currentView === 'stats') {
      renderStats();
    } else if (currentView === 'settings') {
      loadSettings();
    }
  }

  /* ======== Colour palette ======== */

  function renderColorPalette() {
    var container = document.getElementById('color-palette');
    if (!container) return;
    container.innerHTML = '';
    var palette = App.Storage.PALETTE;
    for (var i = 0; i < palette.length; i++) {
      var swatch = document.createElement('button');
      swatch.className = 'color-swatch' + (palette[i] === selectedColor ? ' selected' : '');
      swatch.style.backgroundColor = palette[i];
      swatch.setAttribute('data-color', palette[i]);
      swatch.setAttribute('type', 'button');
      swatch.setAttribute('aria-label', 'Colour ' + (i + 1));
      swatch.addEventListener('click', function() {
        selectedColor = this.getAttribute('data-color');
        var all = document.querySelectorAll('.color-swatch');
        for (var j = 0; j < all.length; j++) all[j].classList.remove('selected');
        this.classList.add('selected');
      });
      container.appendChild(swatch);
    }
  }

  /* ======== Subjects ======== */

  function renderSubjects() {
    var list = document.getElementById('subject-list');
    if (!list) return;
    list.innerHTML = '';
    var subjects = App.Tasks.getSubjects();

    if (subjects.length === 0) {
      list.innerHTML = '<p style="font-size:0.8rem;color:var(--text-muted);padding:0.5rem 0;">No subjects yet.</p>';
      return;
    }

    for (var i = 0; i < subjects.length; i++) {
      var sub = subjects[i];
      var item = document.createElement('div');
      item.className = 'subject-item';
      item.setAttribute('data-id', sub.id);

      var dot = document.createElement('span');
      dot.className = 'subject-color-dot';
      dot.style.backgroundColor = sub.color;

      var name = document.createElement('span');
      name.className = 'subject-name';
      name.textContent = sub.name;

      /* Double-click to rename */
      name.addEventListener('dblclick', (function(s) {
        return function() { startRenameSubject(s); };
      })(sub));

      var actions = document.createElement('span');
      actions.className = 'subject-actions';

      var renameBtn = document.createElement('button');
      renameBtn.className = 'btn-icon';
      renameBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
      renameBtn.title = 'Rename';
      renameBtn.addEventListener('click', (function(s) {
        return function(e) { e.stopPropagation(); startRenameSubject(s); };
      })(sub));

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-icon';
      deleteBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
      deleteBtn.title = 'Delete';
      deleteBtn.addEventListener('click', (function(s) {
        return function(e) { e.stopPropagation(); confirmDeleteSubject(s); };
      })(sub));

      actions.appendChild(renameBtn);
      actions.appendChild(deleteBtn);
      item.appendChild(dot);
      item.appendChild(name);
      item.appendChild(actions);
      list.appendChild(item);
    }
  }

  function startRenameSubject(sub) {
    showModal(
      '<h3>Rename Subject</h3>' +
      '<div class="form-group"><label for="rename-input">Name</label>' +
      '<input type="text" id="rename-input" value="' + escapeAttr(sub.name) + '"></div>' +
      '<div class="form-actions">' +
      '<button class="btn btn-primary" id="rename-save">Save</button>' +
      '<button class="btn btn-secondary modal-cancel">Cancel</button></div>'
    );
    var inp = document.getElementById('rename-input');
    if (inp) inp.focus();
    document.getElementById('rename-save').addEventListener('click', function() {
      var val = document.getElementById('rename-input').value;
      if (val.trim()) {
        App.Tasks.renameSubject(sub.id, val);
        hideModal();
      }
    });
  }

  function confirmDeleteSubject(sub) {
    var taskCount = App.Store.getState().tasks.filter(function(t) { return t.subjectId === sub.id; }).length;
    var msg = 'Delete subject "' + escapeHTML(sub.name) + '"?';
    if (taskCount > 0) {
      msg += ' Its ' + taskCount + ' task(s) will become unassigned.';
    }
    showConfirm(msg, function() {
      App.Tasks.deleteSubject(sub.id);
    });
  }

  function bindSubjectEvents() {
    var addBtn = document.getElementById('add-subject-btn');
    var nameInput = document.getElementById('new-subject-name');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        var name = nameInput.value.trim();
        if (name) {
          App.Tasks.addSubject(name, selectedColor);
          nameInput.value = '';
        }
      });
    }
    if (nameInput) {
      nameInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { addBtn.click(); }
      });
    }
  }

  /* ======== Tasks ======== */

  function renderFilterSubjects() {
    var select = document.getElementById('filter-subject');
    if (!select) return;
    var val = select.value;
    select.innerHTML = '<option value="all">All Subjects</option>';
    var subjects = App.Tasks.getSubjects();
    for (var i = 0; i < subjects.length; i++) {
      var opt = document.createElement('option');
      opt.value = subjects[i].id;
      opt.textContent = subjects[i].name;
      select.appendChild(opt);
    }
    select.value = val;
  }

  function renderTasks() {
    var list = document.getElementById('task-list');
    if (!list) return;
    list.innerHTML = '';

    var tasks = App.Tasks.filterTasks(filters);

    if (tasks.length === 0) {
      list.innerHTML = '<div class="task-empty">No tasks to show. Add a task to get started.</div>';
      return;
    }

    for (var i = 0; i < tasks.length; i++) {
      list.appendChild(createTaskElement(tasks[i], i, tasks.length));
    }
  }

  function createTaskElement(task, idx, total) {
    var div = document.createElement('div');
    div.className = 'task-item';
    if (task.done) div.classList.add('done');
    if (App.Tasks.isOverdue(task)) div.classList.add('overdue');
    div.setAttribute('draggable', 'true');
    div.setAttribute('data-task-id', task.id);
    div.setAttribute('tabindex', '0');

    /* Move buttons (keyboard fallback) */
    var moveBtns = document.createElement('div');
    moveBtns.className = 'task-move-btns';

    var upBtn = document.createElement('button');
    upBtn.className = 'move-btn';
    upBtn.innerHTML = '&#9650;';
    upBtn.title = 'Move up';
    upBtn.setAttribute('aria-label', 'Move task up');
    upBtn.disabled = idx === 0;
    upBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      App.Tasks.moveTask(task.id, -1);
    });

    var downBtn = document.createElement('button');
    downBtn.className = 'move-btn';
    downBtn.innerHTML = '&#9660;';
    downBtn.title = 'Move down';
    downBtn.setAttribute('aria-label', 'Move task down');
    downBtn.disabled = idx === total - 1;
    downBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      App.Tasks.moveTask(task.id, 1);
    });

    moveBtns.appendChild(upBtn);
    moveBtns.appendChild(downBtn);

    /* Checkbox */
    var checkbox = document.createElement('button');
    checkbox.className = 'task-checkbox' + (task.done ? ' checked' : '');
    checkbox.setAttribute('aria-label', task.done ? 'Mark as not done' : 'Mark as done');
    checkbox.addEventListener('click', function(e) {
      e.stopPropagation();
      App.Tasks.toggleTask(task.id);
    });

    /* Body */
    var body = document.createElement('div');
    body.className = 'task-body';

    var title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;

    var meta = document.createElement('div');
    meta.className = 'task-meta';

    /* Subject badge */
    if (task.subjectId) {
      var sub = App.Tasks.getSubjectById(task.subjectId);
      if (sub) {
        var subBadge = document.createElement('span');
        subBadge.className = 'badge-subject';
        subBadge.innerHTML = '<span class="badge-subject-dot" style="background-color:' + sub.color + '"></span> ' + escapeHTML(sub.name);
        meta.appendChild(subBadge);
      }
    }

    /* Priority badge */
    var priBadge = document.createElement('span');
    priBadge.className = 'task-badge badge-' + task.priority;
    priBadge.textContent = task.priority;
    meta.appendChild(priBadge);

    /* Due date */
    if (task.dueDate) {
      var dueSpan = document.createElement('span');
      dueSpan.textContent = 'Due: ' + task.dueDate;
      meta.appendChild(dueSpan);
    }

    /* Overdue badge */
    if (App.Tasks.isOverdue(task)) {
      var overdueBadge = document.createElement('span');
      overdueBadge.className = 'badge-overdue';
      overdueBadge.textContent = 'OVERDUE';
      meta.appendChild(overdueBadge);
    }

    body.appendChild(title);
    body.appendChild(meta);

    /* Pomodoro counter */
    var pomSpan = document.createElement('span');
    pomSpan.className = 'task-pomodoros';
    pomSpan.textContent = (task.completedPomodoros || 0) + ' / ' + task.estimatedPomodoros;
    pomSpan.title = 'Completed / Estimated pomodoros';

    /* Action buttons */
    var actions = document.createElement('div');
    actions.className = 'task-actions';

    var editBtn = document.createElement('button');
    editBtn.className = 'btn-icon';
    editBtn.title = 'Edit';
    editBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
    editBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      showTaskModal(task);
    });

    var delBtn = document.createElement('button');
    delBtn.className = 'btn-icon';
    delBtn.title = 'Delete';
    delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
    delBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      showConfirm('Delete task "' + escapeHTML(task.title) + '"?', function() {
        App.Tasks.deleteTask(task.id);
      });
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    /* Drag events */
    div.addEventListener('dragstart', function(e) {
      draggedTaskId = task.id;
      e.dataTransfer.setData('text/plain', task.id);
      e.dataTransfer.effectAllowed = 'move';
      this.classList.add('dragging');
    });
    div.addEventListener('dragend', function() {
      this.classList.remove('dragging');
      draggedTaskId = null;
      clearDropIndicators();
    });
    div.addEventListener('dragover', function(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      clearDropIndicators();
      if (draggedTaskId && draggedTaskId !== task.id) {
        var rect = this.getBoundingClientRect();
        if (e.clientY < rect.top + rect.height / 2) {
          this.classList.add('drop-above');
        } else {
          this.classList.add('drop-below');
        }
      }
    });
    div.addEventListener('dragleave', function() {
      this.classList.remove('drop-above', 'drop-below');
    });
    div.addEventListener('drop', function(e) {
      e.preventDefault();
      var fromId = e.dataTransfer.getData('text/plain');
      if (fromId && fromId !== task.id) {
        App.Tasks.reorderTasks(fromId, task.id);
      }
      clearDropIndicators();
    });

    div.appendChild(moveBtns);
    div.appendChild(checkbox);
    div.appendChild(body);
    div.appendChild(pomSpan);
    div.appendChild(actions);

    return div;
  }

  function clearDropIndicators() {
    var items = document.querySelectorAll('.task-item');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.remove('drop-above', 'drop-below');
    }
  }

  function showTaskModal(task) {
    var isEdit = !!task;
    var subjects = App.Tasks.getSubjects();
    var subjectOptions = '<option value="">No subject</option>';
    for (var i = 0; i < subjects.length; i++) {
      var sel = (isEdit && task.subjectId === subjects[i].id) ? ' selected' : '';
      subjectOptions += '<option value="' + subjects[i].id + '"' + sel + '>' + escapeHTML(subjects[i].name) + '</option>';
    }

    var html =
      '<h3>' + (isEdit ? 'Edit Task' : 'Add Task') + '</h3>' +
      '<div class="form-group"><label for="task-title-input">Title</label>' +
      '<input type="text" id="task-title-input" value="' + (isEdit ? escapeAttr(task.title) : '') + '" placeholder="Task title..."></div>' +
      '<div class="form-group"><label for="task-subject-input">Subject</label>' +
      '<select id="task-subject-input">' + subjectOptions + '</select></div>' +
      '<div class="form-group"><label for="task-priority-input">Priority</label>' +
      '<select id="task-priority-input">' +
      '<option value="high"' + (isEdit && task.priority === 'high' ? ' selected' : '') + '>High</option>' +
      '<option value="medium"' + ((!isEdit) || (isEdit && task.priority === 'medium') ? ' selected' : '') + '>Medium</option>' +
      '<option value="low"' + (isEdit && task.priority === 'low' ? ' selected' : '') + '>Low</option>' +
      '</select></div>' +
      '<div class="form-group"><label for="task-due-input">Due Date</label>' +
      '<input type="date" id="task-due-input" value="' + (isEdit && task.dueDate ? task.dueDate : '') + '"></div>' +
      '<div class="form-group"><label for="task-pom-input">Estimated Pomodoros</label>' +
      '<input type="number" id="task-pom-input" min="1" max="50" value="' + (isEdit ? task.estimatedPomodoros : 1) + '"></div>' +
      '<div class="form-actions">' +
      '<button class="btn btn-primary" id="task-save-btn">' + (isEdit ? 'Save' : 'Add') + '</button>' +
      '<button class="btn btn-secondary modal-cancel">Cancel</button></div>';

    showModal(html);
    document.getElementById('task-title-input').focus();

    document.getElementById('task-save-btn').addEventListener('click', function() {
      var data = {
        title: document.getElementById('task-title-input').value,
        subjectId: document.getElementById('task-subject-input').value || null,
        priority: document.getElementById('task-priority-input').value,
        dueDate: document.getElementById('task-due-input').value || null,
        estimatedPomodoros: document.getElementById('task-pom-input').value
      };
      if (!data.title.trim()) {
        document.getElementById('task-title-input').focus();
        return;
      }
      if (isEdit) {
        App.Tasks.editTask(task.id, data);
      } else {
        App.Tasks.addTask(data);
      }
      hideModal();
    });
  }

  function bindTaskEvents() {
    var searchInput = document.getElementById('task-search');
    var filterSubject = document.getElementById('filter-subject');
    var filterPriority = document.getElementById('filter-priority');
    var filterStatus = document.getElementById('filter-status');
    var sortBy = document.getElementById('sort-by');
    var filterToday = document.getElementById('filter-today');
    var addBtn = document.getElementById('show-add-task');

    if (searchInput) searchInput.addEventListener('input', function() { filters.search = this.value; renderTasks(); });
    if (filterSubject) filterSubject.addEventListener('change', function() { filters.subject = this.value; renderTasks(); });
    if (filterPriority) filterPriority.addEventListener('change', function() { filters.priority = this.value; renderTasks(); });
    if (filterStatus) filterStatus.addEventListener('change', function() { filters.status = this.value; renderTasks(); });
    if (sortBy) sortBy.addEventListener('change', function() { filters.sort = this.value; renderTasks(); });
    if (filterToday) filterToday.addEventListener('change', function() { filters.todayOnly = this.checked; renderTasks(); });
    if (addBtn) addBtn.addEventListener('click', function() { showTaskModal(null); });
  }

  /* ======== Timer ======== */

  function updateTimerDisplay(remainingMs, totalMs, mode) {
    var secs = Math.ceil(remainingMs / 1000);
    var mins = Math.floor(secs / 60);
    var s = secs % 60;
    var timeStr = String(mins).padStart(2, '0') + ':' + String(s).padStart(2, '0');

    var timeEl = document.getElementById('timer-time');
    if (timeEl) timeEl.textContent = timeStr;

    /* Ring progress */
    var progress = document.getElementById('timer-progress');
    if (progress) {
      var fraction = totalMs > 0 ? remainingMs / totalMs : 1;
      var offset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, fraction)));
      progress.setAttribute('stroke-dashoffset', offset);

      /* Color by mode */
      var cs = getComputedStyle(document.documentElement);
      var color = mode === 'focus' ? (cs.getPropertyValue('--accent').trim() || '#6c5ce7')
                : mode === 'shortBreak' ? (cs.getPropertyValue('--success').trim() || '#00b894')
                : '#0984e3';
      progress.setAttribute('stroke', color);
    }

    /* Mode label */
    var modeLabel = document.getElementById('timer-mode-label');
    if (modeLabel) {
      var labels = { focus: 'Focus', shortBreak: 'Short Break', longBreak: 'Long Break' };
      modeLabel.textContent = labels[mode] || mode;
    }

    /* Document title */
    var st = App.Store.getState().timerState;
    if (st.running || st.paused) {
      document.title = timeStr + ' - ' + (mode === 'focus' ? 'Focus' : mode === 'shortBreak' ? 'Break' : 'Long Break') + ' - ' + APP_TITLE;
    } else {
      document.title = APP_TITLE;
    }

    /* Update mode buttons */
    var modeBtns = document.querySelectorAll('.mode-btn');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle('active', modeBtns[i].getAttribute('data-mode') === mode);
    }
  }

  function renderTimerInfo() {
    var state = App.Store.getState();
    var sessions = state.sessions;
    var settings = state.settings;
    var ts = state.timerState;

    /* Session count */
    var countEl = document.getElementById('session-count');
    if (countEl) countEl.textContent = (ts.sessionCount || 0) % 4;

    /* Daily progress */
    var todayPom = App.Stats.pomodorosToday(sessions);
    var goal = settings.dailyGoal || 8;
    var progressFill = document.getElementById('daily-progress-fill');
    var progressText = document.getElementById('daily-progress-text');
    if (progressFill) progressFill.style.width = Math.min(100, (todayPom / goal) * 100) + '%';
    if (progressText) progressText.textContent = todayPom + ' / ' + goal;

    /* Streak */
    var streakEl = document.getElementById('streak-count');
    if (streakEl) {
      var s = App.Stats.streak(sessions);
      streakEl.textContent = s;
    }

    /* Button states */
    var startBtn = document.getElementById('timer-start');
    var pauseBtn = document.getElementById('timer-pause');
    if (startBtn && pauseBtn) {
      if (ts.running) {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'Pause';
      } else if (ts.paused) {
        startBtn.disabled = false;
        startBtn.textContent = 'Resume';
        pauseBtn.disabled = true;
      } else {
        startBtn.disabled = false;
        startBtn.textContent = 'Start';
        pauseBtn.disabled = true;
      }
    }

    /* Notification button */
    var notifBtn = document.getElementById('enable-notifications');
    if (notifBtn) {
      if ('Notification' in window && Notification.permission === 'granted') {
        notifBtn.textContent = 'Notifications Enabled';
        notifBtn.disabled = true;
      } else if ('Notification' in window && Notification.permission === 'denied') {
        notifBtn.textContent = 'Notifications Blocked';
        notifBtn.disabled = true;
      }
    }
  }

  function updateTaskSelector() {
    var select = document.getElementById('timer-task');
    if (!select) return;
    var currentVal = select.value || App.Store.getState().timerState.taskId || '';
    select.innerHTML = '<option value="">No task</option>';
    var tasks = App.Tasks.getActiveTasks();
    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i];
      var opt = document.createElement('option');
      opt.value = t.id;
      var subName = '';
      if (t.subjectId) {
        var sub = App.Tasks.getSubjectById(t.subjectId);
        if (sub) subName = ' [' + sub.name + ']';
      }
      opt.textContent = t.title + subName;
      select.appendChild(opt);
    }
    select.value = currentVal;
  }

  function bindTimerEvents() {
    /* Mode buttons */
    var modeBtns = document.querySelectorAll('.mode-btn');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function() {
        if (!App.Timer.isActive()) {
          App.Timer.setMode(this.getAttribute('data-mode'));
          renderTimerInfo();
        }
      });
    }

    /* Timer controls */
    var startBtn = document.getElementById('timer-start');
    var pauseBtn = document.getElementById('timer-pause');
    var resetBtn = document.getElementById('timer-reset');
    var skipBtn = document.getElementById('timer-skip');
    var taskSelect = document.getElementById('timer-task');

    if (startBtn) startBtn.addEventListener('click', function() {
      var ts = App.Store.getState().timerState;
      if (ts.paused) {
        App.Timer.resume();
      } else if (!ts.running) {
        var taskId = document.getElementById('timer-task').value || null;
        App.Timer.start(ts.mode, taskId);
      }
      renderTimerInfo();
    });

    if (pauseBtn) pauseBtn.addEventListener('click', function() {
      App.Timer.pause();
      renderTimerInfo();
    });

    if (resetBtn) resetBtn.addEventListener('click', function() {
      App.Timer.reset();
      renderTimerInfo();
    });

    if (skipBtn) skipBtn.addEventListener('click', function() {
      App.Timer.skip();
      renderTimerInfo();
    });

    if (taskSelect) taskSelect.addEventListener('change', function() {
      App.Timer.setTask(this.value || null);
    });

    /* Notification enable */
    var notifBtn = document.getElementById('enable-notifications');
    if (notifBtn) {
      notifBtn.addEventListener('click', function() {
        if ('Notification' in window) {
          Notification.requestPermission().then(function(perm) {
            if (perm === 'granted') {
              App.Store.update(function(s) { s.settings.notificationsEnabled = true; });
              notifBtn.textContent = 'Notifications Enabled';
              notifBtn.disabled = true;
            } else {
              notifBtn.textContent = 'Notifications Blocked';
              notifBtn.disabled = true;
            }
          });
        }
      });
    }

    /* Set up timer callbacks */
    App.Timer.setOnTick(function(remaining, total, mode) {
      updateTimerDisplay(remaining, total, mode);
    });

    App.Timer.setOnComplete(function(mode, taskId, logged) {
      /* Play beep */
      if (App.Store.getState().settings.soundEnabled) {
        playBeep();
      }
      /* Show notification */
      if (App.Store.getState().settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
        var title = mode === 'focus' ? 'Focus session complete!' : 'Break is over!';
        var body = mode === 'focus' ? 'Time for a break.' : 'Ready to focus again?';
        try { new Notification(title, { body: body }); } catch(e) { /* silent */ }
      }
      renderTimerInfo();
      /* Update tasks view if visible */
      if (currentView === 'tasks') renderTasks();
    });
  }

  /* ======== Sound ======== */

  function playBeep() {
    try {
      var audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      function beep(time, freq) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.25, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        osc.start(time);
        osc.stop(time + 0.35);
      }

      beep(audioCtx.currentTime, 880);
      beep(audioCtx.currentTime + 0.4, 880);
      beep(audioCtx.currentTime + 0.8, 1100);
    } catch(e) { /* silent */ }
  }

  /* ======== Statistics ======== */

  function renderStats() {
    var state = App.Store.getState();
    var sessions = state.sessions;
    var subjects = state.subjects;

    var todayEl = document.getElementById('stat-today');
    var weekEl = document.getElementById('stat-week');
    var allEl = document.getElementById('stat-all');
    var bestEl = document.getElementById('stat-best-day');

    if (todayEl) todayEl.textContent = App.Stats.formatMinutes(App.Stats.focusToday(sessions));
    if (weekEl)  weekEl.textContent = App.Stats.formatMinutes(App.Stats.focusThisWeek(sessions));
    if (allEl)   allEl.textContent = App.Stats.formatMinutes(App.Stats.focusAllTime(sessions));
    if (bestEl)  bestEl.textContent = App.Stats.mostProductiveDay(sessions) || '--';

    /* Charts */
    var weeklyData = App.Stats.last7Days(sessions);
    App.Charts.renderWeeklyChart('chart-weekly', weeklyData);

    var subjectData = App.Stats.timePerSubject(sessions, subjects);
    App.Charts.renderSubjectChart('chart-subjects', subjectData);
  }

  /* ======== Settings ======== */

  function loadSettings() {
    var settings = App.Store.getState().settings;
    setVal('setting-focus', settings.focusDuration);
    setVal('setting-short-break', settings.shortBreakDuration);
    setVal('setting-long-break', settings.longBreakDuration);
    setVal('setting-daily-goal', settings.dailyGoal);
    setChecked('setting-auto-start', settings.autoStart);
    setChecked('setting-sound', settings.soundEnabled);

    /* Sync theme buttons */
    var pref = loadThemePref();
    var btns = document.querySelectorAll('.theme-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-theme') === pref);
    }
  }

  function setVal(id, val) {
    var el = document.getElementById(id);
    if (el) el.value = val;
  }
  function setChecked(id, checked) {
    var el = document.getElementById(id);
    if (el) el.checked = !!checked;
  }

  function bindSettingsEvents() {
    var ids = ['setting-focus', 'setting-short-break', 'setting-long-break', 'setting-daily-goal'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) {
        el.addEventListener('change', saveSettings);
      }
    }
    var toggleIds = ['setting-auto-start', 'setting-sound'];
    for (var j = 0; j < toggleIds.length; j++) {
      var tel = document.getElementById(toggleIds[j]);
      if (tel) tel.addEventListener('change', saveSettings);
    }

    /* Export */
    var exportBtn = document.getElementById('export-data');
    if (exportBtn) {
      exportBtn.addEventListener('click', function() {
        var json = App.Storage.exportData();
        var blob = new Blob([json], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'study-planner-data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }

    /* Import */
    var importBtn = document.getElementById('import-data-btn');
    var importInput = document.getElementById('import-data');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', function() { importInput.click(); });
      importInput.addEventListener('change', function(e) {
        var file = e.target.files[0];
        if (!file) return;
        showConfirm('Importing data will replace all current data. Continue?', function() {
          var reader = new FileReader();
          reader.onload = function(ev) {
            var success = App.Storage.importData(ev.target.result);
            if (success) {
              App.Store.init();
              render();
              alert('Data imported successfully.');
            } else {
              alert('Invalid data file. Import failed.');
            }
          };
          reader.readAsText(file);
        });
        importInput.value = '';
      });
    }
  }

  function saveSettings() {
    App.Store.update(function(s) {
      s.settings.focusDuration = parseInt(document.getElementById('setting-focus').value, 10) || 25;
      s.settings.shortBreakDuration = parseInt(document.getElementById('setting-short-break').value, 10) || 5;
      s.settings.longBreakDuration = parseInt(document.getElementById('setting-long-break').value, 10) || 15;
      s.settings.dailyGoal = parseInt(document.getElementById('setting-daily-goal').value, 10) || 8;
      s.settings.autoStart = document.getElementById('setting-auto-start').checked;
      s.settings.soundEnabled = document.getElementById('setting-sound').checked;
    });
  }

  /* ======== Keyboard shortcuts ======== */

  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
      /* Disabled while typing in an input, select, or textarea */
      var tag = document.activeElement.tagName.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      /* Only active on timer view */
      if (currentView !== 'timer') return;

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        var ts = App.Store.getState().timerState;
        if (ts.running) {
          App.Timer.pause();
        } else if (ts.paused) {
          App.Timer.resume();
        } else {
          var taskId = document.getElementById('timer-task').value || null;
          App.Timer.start(ts.mode, taskId);
        }
        renderTimerInfo();
      } else if (e.key === 'r' || e.key === 'R') {
        App.Timer.reset();
        renderTimerInfo();
      } else if (e.key === 's' || e.key === 'S') {
        App.Timer.skip();
        renderTimerInfo();
      }
    });
  }

  /* ======== Modal ======== */

  function showModal(html) {
    var overlay = document.getElementById('modal-overlay');
    var content = document.getElementById('modal-content');
    if (!overlay || !content) return;
    content.innerHTML = html;
    overlay.classList.remove('hidden');

    /* Cancel buttons */
    var cancelBtns = content.querySelectorAll('.modal-cancel');
    for (var i = 0; i < cancelBtns.length; i++) {
      cancelBtns[i].addEventListener('click', hideModal);
    }

    /* Close on overlay click */
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) hideModal();
    });
  }

  function hideModal() {
    var overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function showConfirm(message, onConfirm) {
    showModal(
      '<p class="confirm-text">' + message + '</p>' +
      '<div class="form-actions">' +
      '<button class="btn btn-danger" id="confirm-yes">Confirm</button>' +
      '<button class="btn btn-secondary modal-cancel">Cancel</button></div>'
    );
    document.getElementById('confirm-yes').addEventListener('click', function() {
      hideModal();
      onConfirm();
    });
  }

  /* ======== Helpers ======== */

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  App.UI = {
    init: init,
    render: render,
    switchView: switchView,
    updateTimerDisplay: updateTimerDisplay,
    renderTimerInfo: renderTimerInfo,
    playBeep: playBeep
  };
})();
