/*
  Search panel, opened from the header, with Cmd/Ctrl+K or with "/".
  It replaces ReDoc's sidebar search (disableSearch in redocly.yaml).

  Everything runs in the browser. The index is built the first time the panel
  opens, from the sidebar (names, order and links), the text on the page and
  the OpenAPI description ReDoc embeds in it (paths and field names).

  The panel is added to <body>, outside #redoc, so typing doesn't set off the
  observers that watch ReDoc's content.
*/
(function () {
  'use strict';

  var trigger = document.querySelector('.search-trigger');
  if (!trigger || !window.HTMLDialogElement) {
    return;
  }

  var MAX_RESULTS = 30;
  var RECENT_KEY = 'docs-search-recent';
  var MAX_RECENT = 5;
  var SUGGESTED = [
    'tag/Basic-Authentication',
    'tag/Messages/operation/SendMessages',
    'tag/Webhooks-Management/operation/CreateWebhook',
    'tag/Delivery-Reports/Delivery-report-error-codes',
    'section/Base-URI'
  ];
  var HELP_SEARCH_URL = 'https://support.app.sinch.com/hc/en-us/search?query=';

  /* --- Index --- */

  // `const __redoc_state` in the page is a global, but not a window property.
  function getSpec() {
    try {
      return __redoc_state.spec.data; // eslint-disable-line no-undef
    } catch (err) {
      return {};
    }
  }

  function resolve(spec, node) {
    if (!node || !node.$ref) {
      return node || {};
    }
    return node.$ref.replace(/^#\//, '').split('/').reduce(function (value, key) {
      return value && value[decodeURIComponent(key).replace(/~1/g, '/').replace(/~0/g, '~')];
    }, spec) || {};
  }

  // Property names of a schema, following $refs.
  function collectFields(spec, node, fields, seen) {
    if (!node || typeof node !== 'object' || seen.has(node)) {
      return;
    }
    seen.add(node);
    if (typeof node.$ref === 'string') {
      collectFields(spec, resolve(spec, node), fields, seen);
      return;
    }
    Object.keys(node.properties || {}).forEach(function (name) {
      fields.add(name);
      collectFields(spec, node.properties[name], fields, seen);
    });
    ['allOf', 'oneOf', 'anyOf'].forEach(function (key) {
      (node[key] || []).forEach(function (part) {
        collectFields(spec, part, fields, seen);
      });
    });
    collectFields(spec, node.items, fields, seen);
    collectFields(spec, node.additionalProperties, fields, seen);
  }

  function indexOperations(spec) {
    var operations = {};
    ['paths', 'webhooks'].forEach(function (group) {
      Object.keys(spec[group] || {}).forEach(function (path) {
        var item = spec[group][path];
        Object.keys(item).forEach(function (method) {
          var operation = item[method];
          if (!operation || !operation.operationId) {
            return;
          }
          var fields = new Set();
          var seen = new Set();
          (item.parameters || []).concat(operation.parameters || []).forEach(function (parameter) {
            fields.add(resolve(spec, parameter).name);
          });
          [operation.requestBody].concat(Object.values(operation.responses || {})).forEach(function (body) {
            Object.values(resolve(spec, body).content || {}).forEach(function (media) {
              collectFields(spec, media.schema, fields, seen);
            });
          });
          fields.delete(undefined);
          operations[operation.operationId] = {
            // Docs-only operations have keys such as /v1/messages#sms.
            path: group === 'paths' ? path.split('#')[0] : '',
            fields: Array.from(fields),
            // Markdown to plain text, near enough for matching and snippets.
            text: (operation.description || '')
              .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
              .replace(/[`*#>|]+/g, ' ')
          };
        });
      });
    });
    return operations;
  }

  function sectionText(id) {
    var section = document.getElementById(id);
    if (!section) {
      return '';
    }
    var walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, function (node) {
      return node.parentElement.closest('h1, h2, .llm-actions') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    });
    var parts = [];
    while (walker.nextNode()) {
      parts.push(walker.currentNode.nodeValue);
    }
    return parts.join(' ');
  }

  function buildIndex() {
    var operations = indexOperations(getSpec());
    var entries = [];
    document.querySelectorAll('.menu-content [data-item-id]').forEach(function (item) {
      var id = item.getAttribute('data-item-id');
      if (id.indexOf('group/') === 0) {
        return;
      }
      var parents = [];
      for (var up = item.parentElement.closest('[data-item-id]'); up; up = up.parentElement.closest('[data-item-id]')) {
        var name = up.getAttribute('aria-label');
        if (parents[0] !== name) { // the Contacts group holds only Contacts
          parents.unshift(name);
        }
      }
      var match = /operation\/([^/]+)$/.exec(id);
      var operation = match && operations[decodeURIComponent(match[1])];
      var badge = match && item.querySelector('.operation-type');
      var text = operation ? operation.text : match ? '' : sectionText(id);
      var entry = {
        id: id,
        isOperation: !!match,
        method: badge ? badge.textContent : '',
        title: item.getAttribute('aria-label'),
        parents: parents.join(' › '),
        path: operation ? operation.path : '',
        fields: operation ? operation.fields : [],
        text: text.replace(/\s+/g, ' ').trim()
      };
      entry.lower = {
        title: entry.title.toLowerCase(),
        parents: entry.parents.toLowerCase(),
        path: entry.path.toLowerCase(),
        method: entry.method.toLowerCase(),
        id: id.toLowerCase(),
        fields: entry.fields.map(function (field) { return field.toLowerCase(); }),
        text: entry.text.toLowerCase()
      };
      entries.push(entry);
    });
    return entries;
  }

  /* --- Matching --- */

  // Position of a word starting with `term`, or -1.
  function wordStart(text, term) {
    var at = text.indexOf(term);
    while (at > 0 && /[a-z0-9]/.test(text[at - 1])) {
      at = text.indexOf(term, at + 1);
    }
    return at;
  }

  function scoreTerm(entry, term) {
    var lower = entry.lower;
    var best = 0;
    if (wordStart(lower.title, term) !== -1) {
      best = 100;
    } else if (lower.title.indexOf(term) !== -1) {
      best = 60;
    } else if (lower.method === term || lower.path.indexOf(term) !== -1) {
      best = 40;
    } else if (wordStart(lower.parents, term) !== -1) {
      best = 25;
    }
    if (best < 50) {
      if (lower.fields.indexOf(term) !== -1) {
        best = 50;
      } else if (lower.fields.some(function (field) { return wordStart(field, term) !== -1; })) {
        best = Math.max(best, 20);
      } else if (wordStart(lower.text, term) !== -1) {
        best = Math.max(best, 12);
      } else if (term.length > 2 && (lower.id.indexOf(term) !== -1 || lower.text.indexOf(term) !== -1)) {
        best = Math.max(best, 4);
      }
    }
    return best;
  }

  function getTerms(query) {
    return query.toLowerCase().split(/\s+/).filter(Boolean);
  }

  function search(query) {
    var terms = getTerms(query);
    var phrase = terms.join(' ');
    return entries.map(function (entry, order) {
      var score = 0;
      var matched = []; // the terms as found in this entry
      for (var i = 0; i < terms.length; i++) {
        var term = terms[i];
        var points = scoreTerm(entry, term);
        if (!points && term.length > 3 && term.slice(-1) === 's') {
          term = term.slice(0, -1); // "webhooks" finds "webhook"
          points = scoreTerm(entry, term) * 0.9;
        }
        if (!points) {
          return null; // every word has to match something
        }
        score += points;
        matched.push(term);
      }
      score /= terms.length;
      if (entry.lower.title === phrase) {
        score += 60;
      } else if (entry.lower.title.indexOf(phrase) === 0) {
        score += 20;
      }
      return { entry: entry, terms: matched, score: score, order: order };
    }).filter(Boolean).sort(function (a, b) {
      return b.score - a.score || a.order - b.order;
    }).slice(0, MAX_RESULTS);
  }

  /* --- Recently opened pages, kept in this browser only --- */

  function getRecent() {
    try {
      var ids = JSON.parse(window.localStorage.getItem(RECENT_KEY));
      return Array.isArray(ids) ? ids : [];
    } catch (err) {
      return [];
    }
  }

  function addRecent(id) {
    try {
      var ids = [id].concat(getRecent().filter(function (other) { return other !== id; }));
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, MAX_RECENT)));
    } catch (err) { /* storage is blocked: no recent list */ }
  }

  /* --- Panel --- */

  var isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  if (!isMac) {
    document.querySelector('[data-search-shortcut]').textContent = 'Ctrl K';
  }

  var panel = document.createElement('dialog');
  panel.className = 'search-panel';
  panel.setAttribute('aria-label', 'Search the docs');
  panel.innerHTML =
    '<div class="search-panel__bar">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>' +
      '<input class="search-panel__input" type="text" inputmode="search" enterkeyhint="go" placeholder="Search endpoints, fields and guides" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus' +
      ' role="combobox" aria-label="Search the docs" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list">' +
      '<button class="search-panel__close" type="button" aria-label="Close search"><kbd>Esc</kbd><span>Close</span></button>' +
    '</div>' +
    '<div class="search-panel__results" id="search-results" role="listbox" aria-label="Results"></div>' +
    '<div class="search-panel__footer">' +
      '<span class="search-panel__keys"><kbd>↑</kbd> <kbd>↓</kbd> to move</span>' +
      '<span class="search-panel__keys"><kbd>↵</kbd> to open</span>' +
      '<span class="search-panel__status" role="status"></span>' +
    '</div>';
  document.body.appendChild(panel);

  var input = panel.querySelector('.search-panel__input');
  var list = panel.querySelector('.search-panel__results');
  var status = panel.querySelector('.search-panel__status');
  var entries = null;
  var options = [];
  var selected = -1;

  function element(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (text) {
      el.textContent = text;
    }
    return el;
  }

  // Append text with the matched words marked.
  function appendMarked(parent, text, terms) {
    var pattern = terms.map(function (term) {
      return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).sort(function (a, b) { return b.length - a.length; }).join('|');
    if (!pattern) {
      parent.append(text);
      return;
    }
    // split() with a capture group puts the matches at odd positions.
    text.split(new RegExp('(' + pattern + ')', 'gi')).forEach(function (part, i) {
      parent.append(i % 2 ? element('mark', '', part) : part);
    });
  }

  // Say why an entry matched when its title and path don't show it.
  function appendReason(main, entry, terms) {
    var hidden = terms.filter(function (term) {
      return term !== entry.lower.method && (entry.lower.title + ' ' + entry.lower.path + ' ' + entry.lower.parents).indexOf(term) === -1;
    });
    if (!hidden.length) {
      return;
    }
    var matches = entry.fields.filter(function (field) {
      return hidden.some(function (term) { return field.toLowerCase().indexOf(term) !== -1; });
    });
    // The exact field name first.
    matches.sort(function (a, b) {
      return hidden.indexOf(b.toLowerCase()) - hidden.indexOf(a.toLowerCase());
    });
    var detail = element('span', 'search-result__detail');
    if (matches.length) {
      detail.append(matches.length > 1 ? 'Fields: ' : 'Field: ');
      var code = element('code');
      appendMarked(code, matches.slice(0, 4).join(', '), hidden);
      detail.appendChild(code);
    } else {
      var at = entry.lower.text.indexOf(hidden[0]);
      if (at === -1) {
        return;
      }
      var start = at > 40 ? entry.text.indexOf(' ', at - 40) + 1 : 0;
      appendMarked(detail, (start ? '… ' : '') + entry.text.slice(start, at + 120), hidden);
    }
    main.appendChild(detail);
  }

  function buildOption(entry, terms) {
    // A plain link, so opening in a new tab works and smooth-nav.js animates it.
    var link = element('a', 'search-result');
    link.href = '#' + entry.id;
    link.id = 'search-result-' + options.length;
    link.tabIndex = -1;
    link.setAttribute('role', 'option');
    link.setAttribute('aria-selected', 'false');
    link.entry = entry;

    var main = element('span', 'search-result__main');
    var title = element('span', 'search-result__title');
    appendMarked(title, entry.title, terms);
    main.appendChild(title);
    if (entry.parents || entry.path) {
      var where = element('span', 'search-result__detail');
      where.append(entry.parents);
      if (entry.path) {
        where.append(' · ');
        var path = element('code');
        appendMarked(path, entry.path, terms);
        where.appendChild(path);
      }
      main.appendChild(where);
    }
    appendReason(main, entry, terms);
    link.appendChild(main);
    if (entry.method) {
      link.appendChild(element('span', 'search-result__method operation-type ' + entry.method, entry.method));
    }
    options.push(link);
    return link;
  }

  function appendGroup(name, group) {
    if (!group.length) {
      return;
    }
    var box = element('div');
    var heading = element('div', 'search-panel__heading', name);
    heading.id = 'search-heading-' + options.length;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', heading.id);
    box.appendChild(heading);
    group.forEach(function (result) {
      box.appendChild(buildOption(result.entry, result.terms));
    });
    list.appendChild(box);
  }

  function byIds(ids) {
    return ids.map(function (id) {
      return entries.find(function (entry) { return entry.id === id; });
    }).filter(Boolean).map(function (entry) {
      return { entry: entry, terms: [] };
    });
  }

  function select(index, scroll) {
    if (options[selected]) {
      options[selected].setAttribute('aria-selected', 'false');
    }
    selected = options.length ? (index + options.length) % options.length : -1;
    if (selected === -1) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    options[selected].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', options[selected].id);
    if (scroll) {
      options[selected].scrollIntoView({ block: 'nearest' });
    }
  }

  function render() {
    var query = input.value.trim();
    options = [];
    selected = -1;
    list.textContent = '';
    status.textContent = '';
    if (!query) {
      var recent = getRecent();
      appendGroup('Recently opened', byIds(recent));
      appendGroup('Suggested', byIds(SUGGESTED.filter(function (id) { return recent.indexOf(id) === -1; })));
    } else {
      var results = search(query);
      var groups = [
        { name: 'Endpoints', results: results.filter(function (r) { return r.entry.isOperation; }) },
        { name: 'Guides and overviews', results: results.filter(function (r) { return !r.entry.isOperation; }) }
      ].filter(function (group) {
        return group.results.length;
      }).sort(function (a, b) { // the group with the best match goes first
        return b.results[0].score - a.results[0].score;
      });
      groups.forEach(function (group) {
        appendGroup(group.name, group.results);
      });
      if (results.length) {
        status.textContent = results.length === MAX_RESULTS ? 'Top ' + MAX_RESULTS + ' results' :
          results.length + (results.length === 1 ? ' result' : ' results');
      } else {
        var empty = element('div', 'search-panel__empty');
        empty.appendChild(element('strong', '', 'No results for “' + query + '”'));
        empty.append('Try fewer words, or a field name such as callback_url. You can also ');
        var help = element('a', '', 'search the Help Centre');
        help.href = HELP_SEARCH_URL + encodeURIComponent(query);
        help.target = '_blank';
        help.rel = 'noopener';
        empty.append(help, '.');
        list.appendChild(empty);
        status.textContent = 'No results';
      }
    }
    list.scrollTop = 0;
    select(0);
  }

  function open() {
    if (panel.open) {
      return;
    }
    entries = entries || buildIndex();
    input.value = '';
    render();
    panel.showModal();
  }

  trigger.addEventListener('click', open);
  panel.querySelector('.search-panel__close').addEventListener('click', function () {
    panel.close();
  });
  input.addEventListener('input', render);

  input.addEventListener('keydown', function (event) {
    if (event.isComposing) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(selected + (event.key === 'ArrowDown' ? 1 : -1), true);
    } else if (event.key === 'Enter' && options[selected]) {
      event.preventDefault();
      options[selected].click();
    }
  });

  // mousemove, not mouseover: results moving under a still pointer don't count.
  list.addEventListener('mousemove', function (event) {
    var index = options.indexOf(event.target.closest('.search-result'));
    if (index !== -1 && index !== selected) {
      select(index);
    }
  });

  panel.addEventListener('click', function (event) {
    var link = event.target.closest('.search-result');
    if (link) {
      addRecent(link.entry.id);
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
        panel.close();
      }
    } else if (event.target === panel) { // the backdrop
      panel.close();
    }
  });

  // Keep the page still behind the panel, without the reflow overflow: hidden
  // would cause.
  panel.addEventListener('wheel', function (event) {
    if (!list.contains(event.target) || list.scrollHeight <= list.clientHeight) {
      event.preventDefault();
    }
  }, { passive: false });

  function isTyping(el) {
    return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  }

  document.addEventListener('keydown', function (event) {
    var cmdK = (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k';
    var slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping(event.target);
    if (!cmdK && !slash) {
      return;
    }
    event.preventDefault();
    if (cmdK && panel.open) {
      panel.close();
    } else {
      open();
    }
  });
})();
