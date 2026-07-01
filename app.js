(function () {
  'use strict';

  var KEY = 'run-kira-v1';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }
  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  function formatLabel(key) {
    var p = key.split('-');
    return p[1] + '/' + p[2];
  }

  function calcStreak(entries) {
    if (!entries.length) return 0;
    var dates = Array.from(new Set(entries.map(function (e) { return e.date; }))).sort();
    var today = todayKey();
    var last = dates[dates.length - 1];
    var gap = Math.round((new Date(today) - new Date(last)) / 86400000);
    if (gap > 1) return 0;
    var streak = 1;
    for (var i = dates.length - 1; i > 0; i--) {
      var diff = Math.round((new Date(dates[i]) - new Date(dates[i - 1])) / 86400000);
      if (diff === 1) streak++;
      else break;
    }
    return streak;
  }

  /* ── starfield ── */
  (function initStars() {
    var sf = document.getElementById('starfield');
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('div');
      s.className = 'bg-star';
      var sz = Math.random() * 5 + 3;
      s.style.cssText = [
        'width:' + sz + 'px', 'height:' + sz + 'px',
        'left:' + (Math.random() * 100) + '%',
        'top:' + (Math.random() * 100) + '%',
        '--dur:' + (2 + Math.random() * 4) + 's',
        '--delay:-' + (Math.random() * 4) + 's'
      ].join(';');
      sf.appendChild(s);
    }
  })();

  /* ── burst animation ── */
  function burst() {
    var bc = document.getElementById('burst-container');
    var emojis = ['⭐', '✨', '🌟', '💫', '🌸', '✦'];
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    for (var i = 0; i < 18; i++) {
      (function () {
        var el = document.createElement('div');
        el.className = 'burst-star';
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        var angle = Math.random() * Math.PI * 2;
        var dist = 80 + Math.random() * 160;
        el.style.cssText = [
          'left:' + cx + 'px', 'top:' + cy + 'px',
          '--tx:' + (Math.cos(angle) * dist) + 'px',
          '--ty:' + (Math.sin(angle) * dist) + 'px',
          'animation-delay:' + (Math.random() * 0.2) + 's'
        ].join(';');
        bc.appendChild(el);
        setTimeout(function () { el.remove(); }, 1400);
      })();
    }
  }

  /* ── calendar ── */
  var calYear, calMonth;
  (function () {
    var now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
  })();

  function renderCal(entries) {
    var runDates = new Set(entries.map(function (e) { return e.date; }));
    var today = todayKey();

    var monthEl = document.getElementById('calMonth');
    monthEl.textContent = calYear + '年' + (calMonth + 1) + '月';

    var grid = document.getElementById('calGrid');
    grid.innerHTML = '';

    var dows = ['日', '月', '火', '水', '木', '金', '土'];
    dows.forEach(function (d) {
      var el = document.createElement('div');
      el.className = 'cal-dow';
      el.textContent = d;
      grid.appendChild(el);
    });

    var first = new Date(calYear, calMonth, 1).getDay();
    var days = new Date(calYear, calMonth + 1, 0).getDate();

    for (var i = 0; i < first; i++) {
      var blank = document.createElement('div');
      blank.className = 'cal-day empty';
      grid.appendChild(blank);
    }

    for (var d = 1; d <= days; d++) {
      var key = calYear + '-' + pad(calMonth + 1) + '-' + pad(d);
      var cell = document.createElement('div');
      cell.className = 'cal-day' + (runDates.has(key) ? ' has-run' : '') + (key === today ? ' today' : '');
      if (runDates.has(key)) {
        var star = document.createElement('div');
        star.className = 'cal-star';
        star.textContent = '⭐';
        cell.appendChild(star);
      } else {
        cell.textContent = d;
      }
      grid.appendChild(cell);
    }
  }

  document.getElementById('calPrev').addEventListener('click', function () {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCal(load());
  });
  document.getElementById('calNext').addEventListener('click', function () {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCal(load());
  });

  /* ── log list ── */
  function renderLog(entries) {
    var list = document.getElementById('logList');
    var sorted = entries.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 30);
    if (!sorted.length) {
      list.innerHTML = '<li class="log-empty">まだ記録がないよ〜！<br>最初の一歩を記録しよう✨</li>';
      return;
    }
    list.innerHTML = sorted.map(function (e) {
      var dist = e.dist ? e.dist + ' km' : '—';
      var time = e.time ? e.time + ' 分' : '—';
      var comment = e.comment ? '<div class="log-comment">' + esc(e.comment) + '</div>' : '';
      return '<li class="log-item">' +
        '<div class="log-top"><span class="log-date">📅 ' + formatLabel(e.date) + '</span><span class="log-weather">' + (e.weather || '☀️') + '</span></div>' +
        '<div class="log-stats"><span>🏃 ' + dist + '</span><span>⏱ ' + time + '</span></div>' +
        comment + '</li>';
    }).join('');
  }

  function esc(s) {
    var d = document.createElement('div'); d.textContent = s; return d.innerHTML;
  }

  /* ── streak / total ── */
  function renderStats(entries) {
    document.getElementById('streakNum').textContent = calcStreak(entries);
    document.getElementById('totalNum').textContent = entries.length;
  }

  /* ── today check ── */
  function checkToday(entries) {
    var today = todayKey();
    var exists = entries.some(function (e) { return e.date === today; });
    document.getElementById('alreadyToday').style.display = exists ? 'flex' : 'none';
  }

  /* ── full render ── */
  function render() {
    var entries = load();
    renderStats(entries);
    renderCal(entries);
    renderLog(entries);
    checkToday(entries);
  }

  /* ── form submit ── */
  document.getElementById('entryForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var dist = document.getElementById('distInput').value;
    var time = document.getElementById('timeInput').value;
    var weather = document.querySelector('input[name="weather"]:checked').value;
    var comment = document.getElementById('commentInput').value.trim();
    var today = todayKey();

    var entries = load().filter(function (en) { return en.date !== today; });
    entries.push({ date: today, dist: dist ? parseFloat(dist) : null, time: time ? parseInt(time) : null, weather: weather, comment: comment });
    save(entries);

    document.getElementById('distInput').value = '';
    document.getElementById('timeInput').value = '';
    document.getElementById('commentInput').value = '';

    var btn = document.getElementById('submitBtn');
    btn.textContent = '✨ えらい！記録したよ ✨';
    setTimeout(function () { btn.textContent = '⭐ 記録する ⭐'; }, 1800);

    burst();
    render();
  });

  /* ── edit button ── */
  document.getElementById('editBtn').addEventListener('click', function () {
    document.getElementById('alreadyToday').style.display = 'none';
  });

  /* ── reset ── */
  document.getElementById('resetBtn').addEventListener('click', function () {
    if (confirm('全部の記録を消します。本当にいい？')) {
      localStorage.removeItem(KEY);
      render();
    }
  });

  render();
})();
