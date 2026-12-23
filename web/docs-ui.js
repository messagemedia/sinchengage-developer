/*
  Focuses the sidebar search on Cmd/Ctrl+K or "/", and styles "Note: ..." and
  "Warning: ..." paragraphs as callouts. They are plain
  paragraphs in the spec so that they still read well as Markdown.

  Only adds classes, which ReDoc ignores, so this doesn't wait for ReDoc. The
  observer covers text ReDoc adds later, such as expanded schemas.
*/
(function () {
  'use strict';

  function markCallouts() {
    document.querySelectorAll('.api-content p:not(.callout)').forEach(function (p) {
      var match = /^\s*(note|warning|important)\s*[:,]/i.exec(p.textContent);
      if (match && !p.closest('td, button, .react-tabs__tab-panel')) {
        p.classList.add('callout', match[1].toLowerCase() === 'note' ? 'callout--info' : 'callout--warning');
      }
    });
  }

  function isTyping(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }

  document.addEventListener('keydown', function (event) {
    var cmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    var slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !isTyping(event.target);
    if (!cmdK && !slash) {
      return;
    }
    var input = document.querySelector('.search-input');
    // Hidden behind the menu button on small screens: leave the key alone.
    if (!input || !input.offsetParent) {
      return;
    }
    event.preventDefault();
    input.focus();
    input.select();
  });

  markCallouts();
  var scheduled = false;
  new MutationObserver(function () {
    if (scheduled) {
      return;
    }
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      markCallouts();
    });
  }).observe(document.getElementById('redoc') || document.body, { childList: true, subtree: true });
})();
