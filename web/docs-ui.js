/*
  Styles "Note: ..." and "Warning: ..." paragraphs as callouts. They are plain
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
