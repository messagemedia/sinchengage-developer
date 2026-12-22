/*
  Additions to the ReDoc page that its theme and template cannot express:
  quick-start cards in the intro panel, callout styling for notes and warnings, the support links,
  a Cmd/Ctrl+K (or "/") shortcut for the sidebar search, and correct deep-link
  scrolling below the header.

  ReDoc re-renders the page when it hydrates, so the DOM changes are re-applied
  from a MutationObserver and skipped when already present.
*/
(function () {
  'use strict';

  var CARDS = [
    ['#tag/Basic-Authentication', 'Authenticate', 'Sign requests with Basic or HMAC authentication.'],
    ['#tag/Messages', 'Send a message', 'Reach customers by SMS, MMS, RCS or text to speech.'],
    ['#tag/Webhooks-Management', 'Set up webhooks', 'Get replies and delivery reports as they happen.'],
    ['#section/AI-Integration', 'Build with AI', 'Give your coding assistant docs it can read.']
  ];

  function buildCards() {
    var nav = document.createElement('nav');
    nav.className = 'quick-start';
    nav.setAttribute('aria-label', 'Quick start');
    CARDS.forEach(function (card) {
      var link = document.createElement('a');
      link.className = 'quick-start__card';
      link.href = card[0];
      var title = document.createElement('strong');
      title.textContent = card[1];
      var text = document.createElement('span');
      text.textContent = card[2];
      link.appendChild(title);
      link.appendChild(text);
      nav.appendChild(link);
    });
    return nav;
  }

  // Style "Note: ..." and "Warning: ..." paragraphs as callouts. They are plain
  // paragraphs in the spec so that they still read well as Markdown.
  function markCallouts() {
    document.querySelectorAll('.api-content p:not(.callout)').forEach(function (p) {
      var match = /^\s*(note|warning|important)\s*[:,]/i.exec(p.textContent);
      if (match && !p.closest('td, button, .react-tabs__tab-panel')) {
        p.classList.add('callout', match[1].toLowerCase() === 'note' ? 'callout--info' : 'callout--warning');
      }
    });
  }

  var CONTACT_SUPPORT_URL = 'https://support.app.sinch.com/hc/en-us/articles/10765297401999-Contact-support';

  function enhance() {
    markCallouts();
    var info = document.querySelector('.api-info');
    if (!info) {
      return;
    }
    if (!info.querySelector('.quick-start')) {
      info.appendChild(buildCards());
    }
    // ReDoc prints the contact URL as its own link text.
    info.querySelectorAll('a[href^="https://support."]').forEach(function (link) {
      if (link.textContent === link.getAttribute('href')) {
        link.textContent = 'Help Centre';
        // OpenAPI allows one contact URL, so add the contact form link here.
        var item = link.parentElement;
        item.firstChild.textContent = ''; // ReDoc's "URL: " prefix
        var contact = item.cloneNode(true);
        contact.querySelector('a').href = CONTACT_SUPPORT_URL;
        contact.querySelector('a').textContent = 'Contact support';
        item.before(contact, ' ');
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

  // On a cold load the browser jumps to the #anchor itself, which puts the
  // heading under the sticky header. ReDoc scrolls again on hashchange, this
  // time allowing for scrollYOffset.
  window.addEventListener('load', function () {
    if (window.location.hash) {
      window.requestAnimationFrame(function () {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
    }
  });

  enhance();
  var scheduled = false;
  new MutationObserver(function () {
    if (scheduled) {
      return;
    }
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      enhance();
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
