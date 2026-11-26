/* tasks.js -- Task and subject logic, filters, search */
var App = App || {};

(function() {
  'use strict';

  var PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

  /* ======== Subjects ======== */

  function addSubject(name, color) {
    if (!name || !name.trim()) { return null; }
    var id = App.Timer.generateId();
    var subject = { id: id, name: name.trim(), color: color || '#6c5ce7' };
    App.Store.update(function(s) {
      s.subjects.push(subject);
    });
    return subject;
  }

  function renameSubject(id, newName) {
    if (!newName || !newName.trim()) { return; }
    App.Store.update(function(s) {
      for (var i = 0; i < s.subjects.length; i++) {
        if (s.subjects[i].id === id) {
          s.subjects[i].name = newName.trim();
          break;
        }
      }
    });
  }

  function deleteSubject(id) {
    App.Store.update(function(s) {
      s.subjects = s.subjects.filter(function(sub) { return sub.id !== id; });
      /* Unassign tasks that belong to this subject */
      for (var i = 0; i < s.tasks.length; i++) {
        if (s.tasks[i].subjectId === id) {
          s.tasks[i].subjectId = null;
        }
      }
    });
  }

  function getSubjects() {
    return App.Store.getState().subjects;
  }

  function getSubjectById(id) {
    var subjects = App.Store.getState().subjects;
    for (var i = 0; i < subjects.length; i++) {
      if (subjects[i].id === id) { return subjects[i]; }
    }
    return null;
  }

  /* ======== Tasks ======== */

  function addTask(data) {
    var task = {
      id: App.Timer.generateId(),
      title: (data.title || '').trim(),
      subjectId: data.subjectId || null,
      priority: data.priority || 'medium',
      dueDate: data.dueDate || null,
      estimatedPomodoros: parseInt(data.estimatedPomodoros, 10) || 1,
      completedPomodoros: 0,
      done: false,
      order: Date.now(),
      createdAt: Date.now()
    };
    if (!task.title) { return null; }
    App.Store.update(function(s) {
      s.tasks.push(task);
    });
    return task;
  }

  function editTask(id, data) {
    App.Store.update(function(s) {
      for (var i = 0; i < s.tasks.length; i++) {
        if (s.tasks[i].id === id) {
          if (data.title !== undefined)      s.tasks[i].title = data.title.trim();
          if (data.subjectId !== undefined)   s.tasks[i].subjectId = data.subjectId || null;
          if (data.priority !== undefined)    s.tasks[i].priority = data.priority;
          if (data.dueDate !== undefined)     s.tasks[i].dueDate = data.dueDate || null;
          if (data.estimatedPomodoros !== undefined) {
            s.tasks[i].estimatedPomodoros = parseInt(data.estimatedPomodoros, 10) || 1;
          }
          break;
        }
      }
    });
  }

  function deleteTask(id) {
    App.Store.update(function(s) {
      s.tasks = s.tasks.filter(function(t) { return t.id !== id; });
    });
  }

  function toggleTask(id) {
    App.Store.update(function(s) {
      for (var i = 0; i < s.tasks.length; i++) {
        if (s.tasks[i].id === id) {
          s.tasks[i].done = !s.tasks[i].done;
          break;
        }
      }
    });
  }

  function reorderTasks(draggedId, targetId) {
    App.Store.update(function(s) {
      var draggedIdx = -1, targetIdx = -1;
      for (var i = 0; i < s.tasks.length; i++) {
        if (s.tasks[i].id === draggedId) draggedIdx = i;
        if (s.tasks[i].id === targetId)  targetIdx = i;
      }
      if (draggedIdx === -1 || targetIdx === -1) return;
      var item = s.tasks.splice(draggedIdx, 1)[0];
      /* Recalculate target index after removal */
      targetIdx = -1;
      for (var j = 0; j < s.tasks.length; j++) {
        if (s.tasks[j].id === targetId) { targetIdx = j; break; }
      }
      if (targetIdx === -1) {
        s.tasks.push(item);
      } else {
        s.tasks.splice(targetIdx, 0, item);
      }
      /* Update order values */
      for (var k = 0; k < s.tasks.length; k++) {
        s.tasks[k].order = k;
      }
    });
  }

  function moveTask(taskId, direction) {
    App.Store.update(function(s) {
      var idx = -1;
      for (var i = 0; i < s.tasks.length; i++) {
        if (s.tasks[i].id === taskId) { idx = i; break; }
      }
      if (idx === -1) return;
      var newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= s.tasks.length) return;
      var temp = s.tasks[idx];
      s.tasks[idx] = s.tasks[newIdx];
      s.tasks[newIdx] = temp;
      for (var k = 0; k < s.tasks.length; k++) {
        s.tasks[k].order = k;
      }
    });
  }

  /* ======== Filtering, searching, sorting ======== */

  function filterTasks(opts) {
    var tasks = App.Store.getState().tasks.slice();
    var today = App.Timer.getLocalDateString(new Date());

    /* Subject filter */
    if (opts.subject && opts.subject !== 'all') {
      tasks = tasks.filter(function(t) { return t.subjectId === opts.subject; });
    }

    /* Priority filter */
    if (opts.priority && opts.priority !== 'all') {
      tasks = tasks.filter(function(t) { return t.priority === opts.priority; });
    }

    /* Status filter */
    if (opts.status === 'active') {
      tasks = tasks.filter(function(t) { return !t.done; });
    } else if (opts.status === 'done') {
      tasks = tasks.filter(function(t) { return t.done; });
    }

    /* Today filter */
    if (opts.todayOnly) {
      tasks = tasks.filter(function(t) { return t.dueDate === today; });
    }

    /* Search */
    if (opts.search && opts.search.trim()) {
      var q = opts.search.trim().toLowerCase();
      tasks = tasks.filter(function(t) {
        return t.title.toLowerCase().indexOf(q) !== -1;
      });
    }

    /* Sort */
    if (opts.sort === 'priority') {
      tasks.sort(function(a, b) {
        return (PRIORITY_ORDER[a.priority] || 9) - (PRIORITY_ORDER[b.priority] || 9);
      });
    } else if (opts.sort === 'dueDate') {
      tasks.sort(function(a, b) {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
      });
    } else {
      /* Default: order field */
      tasks.sort(function(a, b) { return (a.order || 0) - (b.order || 0); });
    }

    return tasks;
  }

  function isOverdue(task) {
    if (!task.dueDate || task.done) return false;
    var today = App.Timer.getLocalDateString(new Date());
    return task.dueDate < today;
  }

  function getActiveTasks() {
    return App.Store.getState().tasks.filter(function(t) { return !t.done; });
  }

  App.Tasks = {
    addSubject: addSubject,
    renameSubject: renameSubject,
    deleteSubject: deleteSubject,
    getSubjects: getSubjects,
    getSubjectById: getSubjectById,
    addTask: addTask,
    editTask: editTask,
    deleteTask: deleteTask,
    toggleTask: toggleTask,
    reorderTasks: reorderTasks,
    moveTask: moveTask,
    filterTasks: filterTasks,
    isOverdue: isOverdue,
    getActiveTasks: getActiveTasks
  };
})();
