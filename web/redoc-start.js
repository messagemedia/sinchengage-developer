/*
  Starts ReDoc once its script has arrived. scripts/prepare-html.mjs makes that
  script load in the background, so the page can be read before then.

  ReDoc expects its HTML exactly as built. Scripts that change it, or that rely
  on ReDoc's own listeners, wait for docsReady(callback).
*/
(function () {
  'use strict';

  var root = document.getElementById('redoc');
  var bundle = document.getElementById('redoc-bundle');
  var waiting = [];
  var ready = false;

  window.docsReady = function (callback) {
    if (ready) {
      callback();
    } else {
      waiting.push(callback);
    }
  };

  function finish() {
    if (ready) {
      return;
    }
    ready = true;
    root.setAttribute('data-ready', '');
    waiting.forEach(function (callback) {
      callback();
    });
  }

  function start() {
    // When ReDoc has taken over the page it moves the sidebar below the header.
    // That is the first thing it changes, and the sign that it is done.
    var observer = new MutationObserver(function () {
      var menu = root.querySelector('.menu-content');
      if (menu && menu.style.top !== '0px') {
        observer.disconnect();
        finish();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true });
    // From here ReDoc allows for the header itself when it scrolls to a section.
    root.setAttribute('data-started', '');
    window.Redoc.hydrate(__redoc_state, root); // eslint-disable-line no-undef
  }

  if (window.Redoc) {
    start();
  } else if (bundle) {
    bundle.addEventListener('load', start);
    bundle.addEventListener('error', finish); // the page still works as a document
  }
})();
