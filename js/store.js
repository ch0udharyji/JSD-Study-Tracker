/* store.js -- Single state object, update function, subscribe/notify */
var App = App || {};

(function() {
  'use strict';

  var state = null;
  var listeners = [];

  function init() {
    state = App.Storage.load();
  }

  function getState() {
    return state;
  }

  function setState(newState) {
    state = newState;
    App.Storage.save(state);
    notify();
  }

  function update(updater) {
    if (typeof updater === 'function') {
      updater(state);
    }
    App.Storage.save(state);
    notify();
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function unsubscribe() {
      listeners = listeners.filter(function(l) { return l !== fn; });
    };
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      listeners[i](state);
    }
  }

  /* Save just the timer state without triggering a full re-render.
     Timer ticks call this frequently and we do not want to redraw
     every component on each tick. */
  function saveTimerState() {
    App.Storage.save(state);
  }

  App.Store = {
    init: init,
    getState: getState,
    setState: setState,
    update: update,
    subscribe: subscribe,
    notify: notify,
    saveTimerState: saveTimerState
  };
})();
