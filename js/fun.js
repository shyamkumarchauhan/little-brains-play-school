/* ============================================
   Little Brains Play School - Playful extras
   - Welcome rhyme pop-up (once per visit) that can be sung aloud
   - Bouncy headings, floating balloons, click sparkles, scroll reveals
   Everything calm is kept for visitors who prefer reduced motion.
   ============================================ */
(function () {
  'use strict';

  var RHYME = [
    'Hello, hello, little friend, come and play,',
    'At Little Brains we learn and laugh all day!',
    'A, B, C and one, two, three,',
    'Paint a rainbow, climb a tree!',
    'Clap your hands and stamp your feet,',
    'Making friends is such a treat!'
  ];
  var LINE_COLORS = ['#FF6B6B', '#4ECDC4', '#FFA726', '#42A5F5', '#AB47BC', '#66BB6A'];
  // A cheerful little tune: four notes for each line (C major, original).
  var TUNE = [
    [523.25, 659.25, 783.99, 659.25],
    [587.33, 698.46, 880.00, 698.46],
    [659.25, 783.99, 1046.5, 783.99],
    [698.46, 880.00, 1046.5, 880.00],
    [783.99, 659.25, 523.25, 659.25],
    [523.25, 783.99, 1046.5, 1318.5]
  ];
  var SEEN_KEY = 'lb-rhyme-seen';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var audioCtx = null;
  var singing = false;
  var timers = [];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  // ---------------------------------------------------------- sounds
  function ctx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function chime(freq, when, dur) {
    var c = ctx();
    if (!c) return;
    var t = c.currentTime + (when || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.45));
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + (dur || 0.45) + 0.05);
  }

  function playLineTune(i) {
    TUNE[i % TUNE.length].forEach(function (f, n) { chime(f, n * 0.16, 0.4); });
  }

  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices();
    var prefs = [/en-IN/i, /en-GB/i, /en-US/i, /^en/i];
    for (var p = 0; p < prefs.length; p++) {
      for (var v = 0; v < voices.length; v++) {
        if (prefs[p].test(voices[v].lang) && /female|zira|heera|neerja|samantha|google/i.test(voices[v].name)) return voices[v];
      }
    }
    for (var q = 0; q < prefs.length; q++) {
      for (var w = 0; w < voices.length; w++) if (prefs[q].test(voices[w].lang)) return voices[w];
    }
    return null;
  }

  function stopSinging() {
    singing = false;
    timers.forEach(clearTimeout);
    timers = [];
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.querySelectorAll('.rhyme-line.singing').forEach(function (l) { l.classList.remove('singing'); });
    var btn = document.querySelector('.rhyme-sing');
    if (btn) btn.innerHTML = '&#127925; Sing it to me!';
  }

  function sing(lines, btn) {
    if (singing) { stopSinging(); return; }
    singing = true;
    btn.innerHTML = '&#9209; Stop singing';
    var hasSpeech = 'speechSynthesis' in window;
    var voice = pickVoice();

    function step(i) {
      if (!singing) return;
      lines.forEach(function (l) { l.classList.remove('singing'); });
      if (i >= lines.length) {
        [1046.5, 1318.5, 1568].forEach(function (f, n) { chime(f, n * 0.12, 0.6); });
        burst(document.querySelector('.rhyme-card'), 24);
        stopSinging();
        return;
      }
      lines[i].classList.add('singing');
      playLineTune(i);
      if (hasSpeech) {
        var u = new SpeechSynthesisUtterance(RHYME[i]);
        if (voice) u.voice = voice;
        u.rate = 0.92;
        u.pitch = 1.45;
        u.onend = function () { timers.push(setTimeout(function () { step(i + 1); }, 180)); };
        u.onerror = function () { timers.push(setTimeout(function () { step(i + 1); }, 1800)); };
        window.speechSynthesis.speak(u);
      } else {
        timers.push(setTimeout(function () { step(i + 1); }, 2200));
      }
    }
    if (hasSpeech) window.speechSynthesis.cancel();
    step(0);
  }

  // ---------------------------------------------------------- confetti / sparkles
  function burst(anchor, count) {
    if (reduceMotion || !anchor) return;
    var r = anchor.getBoundingClientRect();
    var colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#42A5F5', '#AB47BC', '#FFA726', '#EC407A'];
    for (var i = 0; i < count; i++) {
      var c = el('span', 'confetti-bit');
      c.style.left = (r.left + r.width / 2) + 'px';
      c.style.top = (r.top + r.height / 3) + 'px';
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', (Math.random() * 2 - 1) * (r.width * 0.6) + 'px');
      c.style.setProperty('--dy', (Math.random() * -1) * 260 - 40 + 'px');
      c.style.setProperty('--rot', Math.round(Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(c);
      setTimeout(c.remove.bind(c), 1600);
    }
  }

  function sparkle(x, y) {
    var symbols = ['⭐', '✨', '🎈', '💛', '🌟'];
    for (var i = 0; i < 5; i++) {
      var s = el('span', 'sparkle', symbols[Math.floor(Math.random() * symbols.length)]);
      var a = (Math.PI * 2 * i) / 5 + Math.random() * 0.6;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * 46 + 'px');
      s.style.setProperty('--dy', Math.sin(a) * 46 + 'px');
      document.body.appendChild(s);
      setTimeout(s.remove.bind(s), 900);
    }
  }

  // ---------------------------------------------------------- welcome rhyme
  function openRhyme() {
    if (document.querySelector('.rhyme-overlay')) return;
    var overlay = el('div', 'rhyme-overlay');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'rhymeTitle');

    var card = el('div', 'rhyme-card');
    card.appendChild(el('button', 'rhyme-close', '&times;')).setAttribute('aria-label', 'Close');
    card.appendChild(el('div', 'rhyme-mascot', '<img src="images/logo-mark.svg" alt="" width="96" height="96">'));
    var title = el('h2', 'rhyme-title', 'Welcome, Little Star!');
    title.id = 'rhymeTitle';
    card.appendChild(title);

    var list = el('div', 'rhyme-lines');
    var lines = RHYME.map(function (text, i) {
      var line = el('p', 'rhyme-line');
      line.textContent = text;
      line.style.setProperty('--d', (0.35 + i * 0.45) + 's');
      line.style.color = LINE_COLORS[i];
      list.appendChild(line);
      return line;
    });
    card.appendChild(list);

    var actions = el('div', 'rhyme-actions');
    var singBtn = el('button', 'btn btn-primary rhyme-sing', '&#127925; Sing it to me!');
    var playBtn = el('button', 'btn btn-secondary rhyme-go', "Let's Play! &#10145;");
    actions.appendChild(singBtn);
    actions.appendChild(playBtn);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    document.body.classList.add('rhyme-open');

    function close() {
      stopSinging();
      overlay.classList.add('closing');
      document.body.classList.remove('rhyme-open');
      setTimeout(function () { overlay.remove(); }, 350);
      document.removeEventListener('keydown', onKey);
      var reopen = document.querySelector('.rhyme-reopen');
      if (reopen) reopen.focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }

    singBtn.addEventListener('click', function () { sing(lines, singBtn); });
    playBtn.addEventListener('click', close);
    card.querySelector('.rhyme-close').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    singBtn.focus();
    setTimeout(function () { burst(card, 30); }, 250);
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode */ }
  }

  function addReopenButton() {
    var b = el('button', 'rhyme-reopen', '&#127925;');
    b.title = 'Sing our rhyme';
    b.setAttribute('aria-label', 'Open the Little Brains rhyme');
    b.addEventListener('click', openRhyme);
    document.body.appendChild(b);
  }

  // ---------------------------------------------------------- page animations
  function waveHeading(h) {
    if (!h || h.dataset.waved) return;
    h.dataset.waved = '1';
    h.setAttribute('aria-label', h.textContent);
    var i = 0;
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach(function (word, w) {
      var wspan = el('span', 'wave-word');
      wspan.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) {
        var s = el('span', 'wave-letter');
        s.textContent = ch;
        s.style.setProperty('--i', i++);
        wspan.appendChild(s);
      });
      h.appendChild(wspan);
      if (w < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
  }

  function heroBalloons() {
    var hero = document.querySelector('.hero, .page-header');
    if (!hero) return;
    var colors = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#AB47BC', '#42A5F5', '#FFA726'];
    for (var i = 0; i < 6; i++) {
      var b = el('span', 'float-balloon');
      b.setAttribute('aria-hidden', 'true');
      b.style.left = (6 + i * 16 + Math.random() * 6) + '%';
      b.style.setProperty('--c', colors[i]);
      b.style.animationDelay = (i * 1.7) + 's';
      b.style.animationDuration = (11 + Math.random() * 5) + 's';
      hero.appendChild(b);
    }
  }

  function revealOnScroll() {
    var items = document.querySelectorAll('.section-title, .about-image, .about-content, .insta-item, .insta-teaser');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (it) { it.classList.add('reveal'); io.observe(it); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    addReopenButton();

    if (!reduceMotion) {
      waveHeading(document.querySelector('.hero h1, .page-header h1'));
      heroBalloons();
      revealOnScroll();
      document.addEventListener('pointerdown', function (e) {
        if (e.target.closest('input, textarea, select, iframe, .rhyme-overlay')) return;
        sparkle(e.clientX, e.clientY);
      });
    }

    var seen = false;
    try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* ignore */ }
    if (!seen) setTimeout(openRhyme, 700);

    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  });
})();
