// ── BOOT SEQUENCE — plays once per session ──────────────
(function () {
  var overlay = document.getElementById('bootOverlay');
  var linesEl = document.getElementById('bootLines');
  if (!overlay || !linesEl) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var played = sessionStorage.getItem('bootPlayed');

  if (reduced || played) {
    overlay.classList.add('hidden');
    return;
  }

  var script = [
    { text: '$ ssh saumya@portfolio.dev', pause: 260 },
    { text: 'Connecting… done.', dim: true, pause: 200 },
    { text: 'Loading profile… done.', dim: true, pause: 200 },
    { text: 'Welcome, Saumya S.', pause: 350 }
  ];

  document.body.style.overflow = 'hidden';
  var i = 0;

  function typeLine(line, callback) {
    var element = document.createElement('span');
    element.className = 'bl' + (line.dim ? ' dim' : '');
    linesEl.appendChild(element);

    var caret = document.createElement('span');
    caret.className = 'boot-caret';
    var position = 0;

    requestAnimationFrame(function () {
      element.classList.add('shown');
    });

    (function type() {
      element.textContent = line.text.slice(0, position);
      element.appendChild(caret);
      position++;

      if (position <= line.text.length) {
        setTimeout(type, 16);
      } else {
        caret.remove();
        setTimeout(callback, line.pause || 150);
      }
    })();
  }

  function next() {
    if (i >= script.length) {
      sessionStorage.setItem('bootPlayed', '1');
      overlay.classList.add('hidden');
      document.body.style.overflow = '';
      return;
    }

    typeLine(script[i++], next);
  }

  next();
})();

// ── SECTION LIST ─────────────────────────────────────────
var NAV_SECTIONS = [
  { id: 'home', path: '~/home', label: 'Home' },
  { id: 'about', path: '~/about', label: 'About' },
  { id: 'skills', path: '~/stack', label: 'Stack' },
  { id: 'projects', path: '~/builds', label: 'Builds' },
  { id: 'profiles', path: '~/profiles', label: 'Profiles' },
  { id: 'certifications', path: '~/certs', label: 'Certs' },
  { id: 'education', path: '~/education', label: 'Education' },
  { id: 'contact', path: '~/contact', label: 'Contact' }
];

// ── ROUTE BAR — visible animated top navigation ──────────
(function () {
  var navInner = document.querySelector('.nav-inner');
  var navActions = document.querySelector('.nav-actions');
  if (!navInner || !navActions) return;

  var style = document.createElement('style');
  style.textContent = `
    .route-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      margin: 0 auto;
      padding: 4px;
      border: 1px solid var(--border);
      background: rgba(18, 32, 58, .45);
      border-radius: 999px;
    }

    [data-theme="light"] .route-bar {
      background: rgba(255, 255, 255, .6);
    }

    .route-link {
      position: relative;
      padding: 6px 9px;
      color: var(--muted);
      font: 500 .67rem/1 var(--font-mono);
      letter-spacing: .01em;
      border-radius: 999px;
      transition: color .25s ease, background .25s ease;
      white-space: nowrap;
    }

    .route-link::before {
      content: '';
      display: inline-block;
      width: 5px;
      height: 5px;
      margin: 0 5px 1px 0;
      border: 1px solid currentColor;
      border-radius: 50%;
      vertical-align: middle;
      opacity: .55;
      transition: all .25s ease;
    }

    .route-link:hover {
      color: var(--text);
      background: var(--bg3);
    }

    .route-link.active {
      color: #06231F;
      background: var(--teal);
      font-weight: 700;
    }

    .route-link.active::before {
      background: currentColor;
      border-color: currentColor;
      box-shadow: 0 0 0 3px rgba(47, 198, 180, .22);
      opacity: 1;
      animation: routePulse 1.8s ease-in-out infinite;
    }

    @keyframes routePulse {
      50% { transform: scale(1.35); }
    }

    @media (max-width: 1080px) {
      .route-link {
        padding: 6px 7px;
        font-size: .62rem;
      }
    }

    @media (max-width: 850px) {
      .route-bar { display: none; }
    }
  `;
  document.head.appendChild(style);

  var routeBar = document.createElement('div');
  routeBar.className = 'route-bar';
  routeBar.setAttribute('aria-label', 'Portfolio sections');

  NAV_SECTIONS.forEach(function (section) {
    var link = document.createElement('a');
    link.href = '#' + section.id;
    link.className = 'route-link';
    link.dataset.route = section.id;
    link.textContent = section.label;
    routeBar.appendChild(link);
  });

  navInner.insertBefore(routeBar, navActions);

  function setActive(id) {
    var links = routeBar.querySelectorAll('.route-link');

    Array.prototype.forEach.call(links, function (link) {
      var active = link.dataset.route === id;
      link.classList.toggle('active', active);

      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    var visible = entries
      .filter(function (entry) { return entry.isIntersecting; })
      .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];

    if (visible) setActive(visible.target.id);
  }, {
    rootMargin: '-30% 0px -58% 0px',
    threshold: [0.1, 0.3, 0.6]
  });

  NAV_SECTIONS.forEach(function (section) {
    var element = document.getElementById(section.id);
    if (element) observer.observe(element);
  });
})();

// ── SCROLL SPY: pill text + navbar progress bar ──────────
(function () {
  var pillText = document.getElementById('pillText');
  var progress = document.getElementById('navbarProgress');

  var sections = NAV_SECTIONS
    .map(function (section) {
      return { path: section.path, element: document.getElementById(section.id) };
    })
    .filter(function (section) {
      return section.element;
    });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;

      var match = sections.filter(function (section) {
        return section.element === entry.target;
      })[0];

      if (match && pillText) pillText.textContent = match.path;
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(function (section) {
    observer.observe(section.element);
  });

  function updateProgress() {
    var height = document.documentElement.scrollHeight - window.innerHeight;
    var percent = height > 0 ? (window.scrollY / height) * 100 : 0;

    if (progress) {
      progress.style.width = Math.min(100, Math.max(0, percent)) + '%';
    }
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();

// ── COMMAND PALETTE ──────────────────────────────────────
(function () {
  var overlay = document.getElementById('cmdkOverlay');
  var input = document.getElementById('cmdkInput');
  var list = document.getElementById('cmdkList');
  var empty = document.getElementById('cmdkEmpty');
  var trigger = document.getElementById('cmdkTrigger');
  var pill = document.getElementById('sectionPill');

  if (!overlay || !input || !list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('.cmdk-item'));
  var selectedIndex = 0;

  function visibleItems() {
    return items.filter(function (item) {
      return item.style.display !== 'none';
    });
  }

  function setSelected(index) {
    var visible = visibleItems();

    visible.forEach(function (item) {
      item.classList.remove('selected');
    });

    if (!visible.length) return;

    selectedIndex = ((index % visible.length) + visible.length) % visible.length;
    visible[selectedIndex].classList.add('selected');
    visible[selectedIndex].scrollIntoView({ block: 'nearest' });
  }

  function filterItems() {
    var query = input.value.trim().toLowerCase();
    var hasVisible = false;

    items.forEach(function (item) {
      var text = (
        item.querySelector('.cmdk-cmd').textContent + ' ' +
        item.querySelector('.cmdk-label').textContent
      ).toLowerCase();

      var matches = text.indexOf(query) > -1;
      item.style.display = matches ? '' : 'none';

      if (matches) hasVisible = true;
    });

    empty.hidden = hasVisible;
    selectedIndex = 0;
    setSelected(0);
  }

  function goTo(id) {
    var section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  }

  function openPalette() {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    input.value = '';
    filterItems();
    document.body.style.overflow = 'hidden';

    setTimeout(function () {
      input.focus();
    }, 20);
  }

  function closePalette() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (trigger) trigger.addEventListener('click', openPalette);
  if (pill) pill.addEventListener('click', openPalette);

  overlay.addEventListener('click', function (event) {
    if (event.target === overlay) closePalette();
  });

  input.addEventListener('input', filterItems);

  items.forEach(function (item) {
    item.addEventListener('click', function () {
      goTo(item.getAttribute('data-target'));
      closePalette();
    });
  });

  document.addEventListener('keydown', function (event) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    var typing = tag === 'INPUT' || tag === 'TEXTAREA';

    if (overlay.classList.contains('open')) {
      if (event.key === 'Escape') {
        closePalette();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelected(selectedIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelected(selectedIndex - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();

        var visible = visibleItems();
        if (visible[selectedIndex]) {
          goTo(visible[selectedIndex].getAttribute('data-target'));
          closePalette();
        }
      }

      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
    } else if (event.key === '/' && !typing) {
      event.preventDefault();
      openPalette();
    }
  });
})();