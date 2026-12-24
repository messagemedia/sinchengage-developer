/*
  Animates what ReDoc does instantly: jumping to a heading, and opening,
  closing and scrolling the sidebar.

  ReDoc still does the navigation. This script lets it finish, reads where
  things ended up, puts them back and animates to the new state, all before the
  browser paints. If ReDoc's markup changes, the page falls back to jumping.

  Nothing is animated when the reader prefers reduced motion.
*/
(function () {
  'use strict';

  var root = document.getElementById('redoc');
  if (!root) {
    return;
  }
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  // Progress of an animation, 0 to 1. A slow frame (drawing a part of the page for
  // the first time can take a while) pauses the motion instead of skipping it.
  function progress(animation, now) {
    animation.elapsed += Math.min(now - (animation.last || now), 34);
    animation.last = now;
    return Math.min(1, animation.elapsed / animation.duration);
  }

  /* --- Page: glide to the heading --- */

  var glide = null; // { from, to, elapsed, duration } while the page is moving

  function glideStep(now) {
    if (!glide) {
      return;
    }
    var t = progress(glide, now);
    window.scrollTo(0, t === 1 ? glide.to : glide.from + (glide.to - glide.from) * easeOut(t));
    if (t === 1) {
      glide = null;
    } else {
      window.requestAnimationFrame(glideStep);
    }
  }

  // Run something that makes ReDoc jump, and animate the jump. The page is
  // hundreds of screens long, so for a far target only the last stretch is
  // animated: scrolling the whole way would be a slow blur.
  function glideAfter(from) {
    var to = window.scrollY;
    var distance = to - from;
    if (reducedMotion.matches || document.hidden || Math.abs(distance) < 2) {
      return;
    }
    var travel = Math.min(Math.abs(distance), window.innerHeight * 0.8);
    var idle = !glide;
    glide = {
      from: to - Math.sign(distance) * travel,
      to: to,
      elapsed: 0,
      duration: 280 + 220 * (travel / window.innerHeight)
    };
    window.scrollTo(0, glide.from);
    if (idle) {
      window.requestAnimationFrame(glideStep);
    }
  }

  // The reader always wins: stop as soon as they scroll, click or press a key.
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (type) {
    window.addEventListener(type, function () {
      glide = null;
    }, { capture: true, passive: true });
  });

  // ReDoc highlights each section the page passes. Hide the scroll events of a
  // glide from it, so the sidebar goes straight to the target. The last one gets
  // through, because the glide is over by then.
  window.addEventListener('scroll', function (event) {
    if (glide && event.target === document) {
      event.stopImmediatePropagation();
    }
  }, true);

  // Until ReDoc has started, a sidebar item is an ordinary link to its section.
  var started = false;
  root.addEventListener('click', function (event) {
    var item = !started && event.target.closest('.menu-content [data-item-id]');
    if (item && document.getElementById(item.getAttribute('data-item-id'))) {
      window.location.hash = item.getAttribute('data-item-id');
    }
  });

  // ReDoc jumps to the section in the URL when it starts. By then someone on a
  // slow connection may have scrolled away: put them back where they were.
  var readerScrolled = false;
  var readerPosition = 0;
  ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(function (type) {
    window.addEventListener(type, function () {
      readerScrolled = true;
    }, { passive: true });
  });
  window.addEventListener('hashchange', function () {
    readerScrolled = false;
  });
  window.addEventListener('scroll', function () {
    if (!started) {
      readerPosition = window.scrollY;
    }
  });

  // Sidebar items. ReDoc's own listeners are on this same element and were added
  // first, so by the time the second listener runs ReDoc has jumped.
  var before = 0;
  window.docsReady(function () {
    if (!root.hasAttribute('data-started')) {
      return; // ReDoc couldn't be loaded, so links stay ordinary links
    }
    started = true;
    if (window.location.hash) {
      if (readerScrolled) {
        window.scrollTo(0, readerPosition);
      } else {
        // Again, now that the page actions are in place above the section.
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    }
    ['click', 'keydown'].forEach(function (type) {
      root.addEventListener(type, function () {
        before = window.scrollY;
      }, true);
      root.addEventListener(type, function (event) {
        if (event.target.closest('.menu-content [role="menuitem"]')) {
          glideAfter(before);
        }
      });
    });
  });

  // Links to a section, anywhere on the page.
  document.addEventListener('click', function (event) {
    // composedPath, because the cards in the intro panel are in a shadow root.
    var link = event.composedPath().find(function (el) {
      return el.matches && el.matches('a[href^="#"]');
    });
    if (!started || !link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    var hash = link.getAttribute('href');
    var section = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!section) {
      return;
    }
    event.preventDefault();
    var from = window.scrollY;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
    window.dispatchEvent(new HashChangeEvent('hashchange')); // ReDoc jumps here
    glideAfter(from);
    // Tab and screen readers continue from the section, as with a normal link.
    var heading = section.querySelector('h1, h2') || section;
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  });

  /* --- Sidebar: open and close groups, keep the current item in view --- */

  var SIDEBAR_MS = 260;
  var EDGE = 48; // an item closer than this to the edge counts as out of view
  var ready = false;
  var heights = new Map(); // group's <ul> -> height on screen now
  var activeLabel = null;
  var scroller = null;
  var scrollTop = 0; // as last painted, before ReDoc changes it
  var motion = null;

  function findScroller() {
    if (!scroller || !scroller.isConnected) {
      scroller = document.querySelector('.menu-content .scrollbar-container');
    }
    return scroller;
  }

  function groupLists() {
    return Array.from(document.querySelectorAll('.menu-content [role="menuitem"] > ul')).filter(function (ul) {
      return !ul.previousElementSibling || !ul.previousElementSibling.classList.contains('-depth0');
    });
  }

  function isOpen(ul) {
    return ul.parentElement.getAttribute('aria-expanded') === 'true';
  }

  function setHeight(ul, height) {
    ul.style.display = height === null ? '' : 'block';
    ul.style.height = height === null ? '' : height + 'px';
    ul.style.overflow = height === null ? '' : 'hidden';
  }

  function offsetInScroller(el) {
    return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  }

  function settle() {
    if (motion) {
      motion.lists.forEach(function (item) {
        setHeight(item.ul, null);
      });
      motion = null;
    }
  }

  // Record the current state without animating.
  function remember() {
    groupLists().forEach(function (ul) {
      heights.set(ul, isOpen(ul) ? ul.offsetHeight : 0);
    });
    activeLabel = document.querySelector('.menu-content label.active');
    scrollTop = findScroller() ? scroller.scrollTop : 0;
  }

  function sidebarStep(now) {
    if (!motion) {
      return;
    }
    var t = progress(motion, now);
    var eased = easeOut(t);
    motion.lists.forEach(function (item) {
      var height = Math.round(item.from + (item.to - item.from) * eased);
      heights.set(item.ul, height);
      setHeight(item.ul, t === 1 ? null : height);
    });
    if (motion.label) {
      var y = motion.fromY + (motion.toY - motion.fromY) * eased;
      scroller.scrollTop = Math.round(offsetInScroller(motion.label) - y);
    }
    scrollTop = scroller.scrollTop;
    if (t < 1) {
      window.requestAnimationFrame(sidebarStep);
    } else {
      motion = null;
      scroller.dispatchEvent(new Event('scroll')); // resizes ReDoc's scrollbar
    }
  }

  function animateSidebar() {
    var label = document.querySelector('.menu-content label.active');
    var labelChanged = label !== activeLabel;
    var lists = groupLists();
    var moving = lists.filter(function (ul) {
      return ul.style.height || (isOpen(ul) ? !heights.get(ul) : heights.get(ul) > 0);
    });
    if (!labelChanged && !moving.length) {
      return;
    }
    if (!ready || reducedMotion.matches || document.hidden || !findScroller() || !scroller.clientHeight) {
      settle();
      remember();
      return;
    }

    // Full heights, then the layout as it will be when finished.
    moving.forEach(function (ul) {
      setHeight(ul, null);
    });
    var items = moving.map(function (ul) {
      return { ul: ul, from: heights.get(ul) || 0, to: isOpen(ul) ? ul.offsetHeight : 0 };
    });
    var finalOffset = label ? offsetInScroller(label) : 0;
    var maxScroll = scroller.scrollHeight - scroller.clientHeight;

    // Back to what was on screen.
    items.forEach(function (item) {
      setHeight(item.ul, item.from);
    });
    scroller.scrollTop = scrollTop;

    var idle = !motion;
    // Keep following the current item if a group is toggled halfway through.
    var follow = label && (labelChanged || (motion && motion.label));
    motion = { lists: items, elapsed: 0, duration: SIDEBAR_MS, label: follow ? label : null };
    if (follow) {
      // Hold the item still if it is in view, otherwise bring it to the middle.
      var viewHeight = scroller.clientHeight;
      var fromY = offsetInScroller(label) - scroller.scrollTop;
      var inView = fromY >= EDGE && fromY + label.offsetHeight <= viewHeight - EDGE;
      var target = finalOffset - (inView ? fromY : (viewHeight - label.offsetHeight) / 2);
      motion.fromY = fromY;
      motion.toY = finalOffset - Math.max(0, Math.min(maxScroll, target));
    }
    activeLabel = label;
    if (idle) {
      window.requestAnimationFrame(sidebarStep);
    }
  }

  window.addEventListener('scroll', function (event) {
    if (event.target === scroller) {
      scrollTop = scroller.scrollTop;
    }
  }, true);
  ['wheel', 'touchstart', 'pointerdown'].forEach(function (type) {
    root.addEventListener(type, function (event) {
      if (motion && event.target.closest('.menu-content')) {
        motion.label = null; // let go of the scroll position
      }
    }, { capture: true, passive: true });
  });

  // Runs after ReDoc updates the sidebar and before the browser paints.
  new MutationObserver(function (records) {
    if (records.some(function (record) { return record.target.closest('.menu-content'); })) {
      animateSidebar();
    }
  }).observe(root, { attributes: true, attributeFilter: ['class', 'aria-expanded'], subtree: true });

  // ReDoc settles on the section in the URL when it starts; don't animate that.
  window.docsReady(function () {
    window.setTimeout(function () {
      remember();
      ready = true;
    }, 300);
  });
})();
