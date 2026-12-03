// ── THEME ──────────────────────────────────
var html = document.documentElement;
var themeBtn = document.getElementById('themeToggle');
var themeIcon = themeBtn.querySelector('.theme-icon');
var savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
themeBtn.addEventListener('click', function() {
  var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
});

// ── SMOOTH SCROLL ──────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(function(link) {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    var t = document.querySelector(link.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  });
});

// ── NAVBAR SHADOW ──────────────────────────
var navbar = document.getElementById('navbar');
window.addEventListener('scroll', function() {
  navbar.style.boxShadow = window.scrollY > 40 ? '0 4px 24px rgba(0,0,0,.4)' : '';
});

// ── SCROLL REVEAL ──────────────────────────
var revealTargets = document.querySelectorAll(
  '.section-title,.about-grid,.skills-container,.project-card,' +
  '.profile-card,.cert-card,.timeline-item,.contact-layout,.skill-bars,.skill-group'
);
revealTargets.forEach(function(el) { el.classList.add('reveal'); });
var revealObs = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry, i) {
    if (entry.isIntersecting) {
      setTimeout(function() { entry.target.classList.add('visible'); }, i * 60);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach(function(el) { revealObs.observe(el); });

// ── COUNTERS ───────────────────────────────
var counterObs = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (!entry.isIntersecting) return;
    var el = entry.target;
    var target = parseInt(el.getAttribute('data-target'), 10);
    var count = 0;
    var timer = setInterval(function() {
      count = Math.min(count + Math.ceil(target / 30), target);
      el.textContent = count + '+';
      if (count >= target) clearInterval(timer);
    }, 50);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(function(el) { counterObs.observe(el); });

// ── SKILL BARS ─────────────────────────────
var barObs = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (!entry.isIntersecting) return;
    entry.target.style.width = entry.target.getAttribute('data-width') + '%';
    barObs.unobserve(entry.target);
  });
}, { threshold: 0.3 });
document.querySelectorAll('.bar-fill').forEach(function(el) { barObs.observe(el); });

// ── PROJECT FILTER ─────────────────────────
document.querySelectorAll('.filter-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var filter = btn.getAttribute('data-filter');
    document.querySelectorAll('.project-card').forEach(function(card) {
      card.classList.toggle('hidden', filter !== 'all' && card.getAttribute('data-cat') !== filter);
    });
  });
});

// ── VISITOR COUNTER & MODAL ─────────────────
function getBrowser() {
  var ua = navigator.userAgent;
  if (ua.indexOf('Edg') > -1)     return 'Microsoft Edge';
  if (ua.indexOf('Chrome') > -1)  return 'Google Chrome';
  if (ua.indexOf('Firefox') > -1) return 'Mozilla Firefox';
  if (ua.indexOf('Safari') > -1)  return 'Apple Safari';
  return 'Other Browser';
}
function getDevice() {
  if (/Mobi|Android/i.test(navigator.userAgent)) return 'Mobile';
  if (/Tablet|iPad/i.test(navigator.userAgent))  return 'Tablet';
  return 'Desktop';
}
function formatDate(iso) {
  if (!iso) return 'N/A';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

var now      = new Date().toISOString();
var stored   = localStorage.getItem('visitorData');
var visData  = stored ? JSON.parse(stored) : {};
var visits   = (visData.visits || 0) + 1;
var newData  = {
  visits:     visits,
  firstVisit: visData.firstVisit || now,
  lastVisit:  now,
  browser:    getBrowser(),
  device:     getDevice(),
  screen:     screen.width + ' x ' + screen.height,
  language:   navigator.language || 'N/A',
  timezone:   Intl.DateTimeFormat().resolvedOptions().timeZone || 'N/A'
};
localStorage.setItem('visitorData', JSON.stringify(newData));
document.getElementById('visitorCount').textContent = visits.toLocaleString();

var modal      = document.getElementById('visitorModal');
var modalClose = document.getElementById('modalClose');
var visitorBox = document.getElementById('visitorBox');

function openModal() {
  var d = JSON.parse(localStorage.getItem('visitorData') || '{}');
  document.getElementById('mv-total').textContent   = d.visits ? d.visits.toLocaleString() : '—';
  document.getElementById('mv-first').textContent   = formatDate(d.firstVisit);
  document.getElementById('mv-last').textContent    = formatDate(d.lastVisit);
  document.getElementById('mv-browser').textContent = d.browser   || '—';
  document.getElementById('mv-device').textContent  = d.device    || '—';
  document.getElementById('mv-screen').textContent  = d.screen    || '—';
  document.getElementById('mv-lang').textContent    = d.language  || '—';
  document.getElementById('mv-tz').textContent      = d.timezone  || '—';
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}
visitorBox.addEventListener('click', openModal);
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', function(e) { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeModal(); });

// ── CONTACT FORM → Web3Forms ───────────────
// Web3Forms delivers directly to your Gmail with zero backend.
// Get your free key at: https://web3forms.com → enter saumyageetha03@gmail.com
// Then replace REPLACE_WITH_YOUR_WEB3FORMS_KEY in index.html with the key you receive.

var form      = document.getElementById('contactForm');
var statusEl  = document.getElementById('formStatus');
var submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', function(e) {
  e.preventDefault();

  var accessKey = form.querySelector('[name="access_key"]').value;
  if (!accessKey || accessKey === 'REPLACE_WITH_YOUR_WEB3FORMS_KEY') {
    statusEl.textContent = '⚠️ Form not configured yet. Please email saumyageetha03@gmail.com directly.';
    statusEl.style.color = '#FF9A79';
    return;
  }

  submitBtn.textContent = 'Sending…';
  submitBtn.disabled    = true;
  statusEl.textContent  = '';

  var formData = new FormData(form);
  var xhr = new XMLHttpRequest();
  xhr.open('POST', 'https://api.web3forms.com/submit');
  xhr.setRequestHeader('Accept', 'application/json');
  xhr.onreadystatechange = function() {
    if (xhr.readyState !== XMLHttpRequest.DONE) return;
    var response = {};
    try { response = JSON.parse(xhr.responseText); } catch(err) {}
    if (xhr.status === 200 && response.success) {
      statusEl.textContent = '✅ Message sent! I will get back to you soon.';
      statusEl.style.color = '#00D4FF';
      form.reset();
    } else {
      statusEl.textContent = '⚠️ Could not send. Please email saumyageetha03@gmail.com directly.';
      statusEl.style.color = '#FF9A79';
    }
    submitBtn.textContent = 'Send Message 🚀';
    submitBtn.disabled    = false;
    setTimeout(function() { statusEl.textContent = ''; }, 6000);
  };
  xhr.send(formData);
});

// ── CERT LIGHTBOX ───────────────────────────────────────
var certLightbox     = document.getElementById('certLightbox');
var certLightboxImg  = document.getElementById('certLightboxImg');
var certLightboxClose = document.getElementById('certLightboxClose');

function openCert(src, alt) {
  certLightboxImg.src = src;
  certLightboxImg.alt = alt || 'Certificate';
  certLightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCert() {
  certLightbox.classList.remove('open');
  certLightboxImg.src = '';
  document.body.style.overflow = '';
}

document.querySelectorAll('.cert-card[data-cert]').forEach(function(card) {
  card.addEventListener('click', function() {
    openCert(card.getAttribute('data-cert'), card.querySelector('h3') ? card.querySelector('h3').textContent : '');
  });
  card.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
  });
});

certLightboxClose.addEventListener('click', closeCert);
certLightbox.addEventListener('click', function(e) { if (e.target === certLightbox) closeCert(); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeCert(); });

// ── FUTURE MODE: visual theme + placement features ──────
(function () {
  var futureStyle = document.createElement('style');

  futureStyle.textContent = `
    :root {
      --bg: #080613;
      --bg2: #100a28;
      --bg3: #19113a;
      --surface: rgba(22, 14, 54, .78);
      --card-bg: rgba(19, 12, 47, .7);
      --border: rgba(174, 145, 255, .22);
      --teal: #b39aff;
      --teal-dim: #8067e9;
      --amber: #58dcff;
      --text: #f7f5ff;
      --muted: #b9b1d6;
    }

    [data-theme="light"] {
      --bg: #f7f5ff;
      --bg2: #eeeaff;
      --bg3: #e1dafb;
      --surface: rgba(255,255,255,.82);
      --card-bg: rgba(255,255,255,.76);
      --border: rgba(76,49,152,.16);
      --teal: #6747c5;
      --teal-dim: #5134aa;
      --amber: #087eae;
      --text: #171029;
      --muted: #685f82;
    }

    body {
      background:
        radial-gradient(circle at 10% 10%, rgba(126,87,255,.25), transparent 28rem),
        radial-gradient(circle at 90% 20%, rgba(71,210,255,.14), transparent 27rem),
        var(--bg);
    }

    .cursor-glow {
      position: fixed;
      width: 320px;
      height: 320px;
      pointer-events: none;
      z-index: -1;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(129,91,255,.16), transparent 68%);
      transform: translate(-50%, -50%);
      transition: left .12s linear, top .12s linear;
    }

    .availability-panel {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 26px;
      max-width: 530px;
    }

    .availability-card {
      flex: 1 1 145px;
      min-width: 145px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: rgba(17, 11, 42, .56);
      backdrop-filter: blur(12px);
    }

    [data-theme="light"] .availability-card {
      background: rgba(255,255,255,.62);
    }

    .availability-card small {
      display: block;
      margin-bottom: 3px;
      color: var(--muted);
      font: .65rem var(--font-mono);
      letter-spacing: .08em;
      text-transform: uppercase;
    }

    .availability-card strong {
      color: var(--text);
      font-size: .8rem;
    }

    .availability-live {
      color: #6fffd2 !important;
    }

    .availability-live::before {
      content: "";
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 6px;
      border-radius: 50%;
      background: #6fffd2;
      box-shadow: 0 0 12px #6fffd2;
      animation: availabilityPulse 1.6s infinite;
    }

    @keyframes availabilityPulse {
      50% { opacity: .35; transform: scale(.7); }
    }

    .future-top {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 95;
      width: 46px;
      height: 46px;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: var(--surface);
      color: var(--teal);
      box-shadow: 0 12px 30px rgba(0,0,0,.28);
      opacity: 0;
      transform: translateY(14px);
      pointer-events: none;
      transition: all .25s ease;
    }

    .future-top.show {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .future-top:hover {
      background: var(--teal);
      color: #110b2a;
      transform: translateY(-3px);
    }

    @media (max-width: 700px) {
      .cursor-glow { display: none; }
      .availability-panel { justify-content: center; }
      .future-top { right: 16px; bottom: 76px; }
    }
  `;

  document.head.appendChild(futureStyle);

  // Soft cursor glow on desktop
  if (!window.matchMedia('(pointer: coarse)').matches) {
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    window.addEventListener('mousemove', function (event) {
      glow.style.left = event.clientX + 'px';
      glow.style.top = event.clientY + 'px';
    });
  }

  // Placement-focused hero status cards
  var heroSocial = document.querySelector('.hero-social');
  if (heroSocial) {
    var panel = document.createElement('div');
    panel.className = 'availability-panel';
    panel.innerHTML = `
      <div class="availability-card">
        <small>Status</small>
        <strong class="availability-live">Open to internships</strong>
      </div>
      <div class="availability-card">
        <small>Portfolio</small>
        <strong>${document.querySelectorAll('.project-card').length} projects built</strong>
      </div>
      <div class="availability-card">
        <small>Local time</small>
        <strong id="futureTime">Loading…</strong>
      </div>
    `;
    heroSocial.insertAdjacentElement('afterend', panel);

    function updateTime() {
      var time = document.getElementById('futureTime');
      if (time) {
        time.textContent = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit'
        }) + ' IST';
      }
    }

    updateTime();
    setInterval(updateTime, 30000);
  }

  // Back-to-top button
  var topButton = document.createElement('button');
  topButton.className = 'future-top';
  topButton.type = 'button';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.innerHTML = '↑';
  document.body.appendChild(topButton);

  topButton.addEventListener('click', function () {
    document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    topButton.classList.toggle('show', window.scrollY > 650);
  }, { passive: true });
})();