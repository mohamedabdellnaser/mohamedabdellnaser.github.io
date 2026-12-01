/* Theme toggle and the video gallery */
(function () {
  if (location.hash === '#ads') location.hash = '#videos';
  var root = document.documentElement, btn = document.getElementById('theme');
  if (btn) btn.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : !window.matchMedia('(prefers-color-scheme: light)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* not persisted */ }
  });

  var grid = document.getElementById('reels'), ads = window.VIDEOS || [];
  if (!grid || !ads.length) return;
  var lang = grid.dataset.lang === 'en' ? 'en' : 'ar';
  var pick = function (v) { return !v ? '' : typeof v === 'string' ? v : (v[lang] || v.ar || v.en || ''); };
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.500z"/></svg>';
  grid.textContent = '';
  ads.forEach(function (ad) {
    var card = document.createElement('article');
    card.className = 'reel' + (ad.shape === 'wide' ? ' wide' : ad.shape === 'square' ? ' square' : '');
    var media = document.createElement('div'); media.className = 'reel-media';
    var title = pick(ad.title);
    if (ad.youtube && /^[\w-]{6,20}$/.test(ad.youtube)) {
      var img = document.createElement('img');
      img.src = ad.poster || 'https://i.ytimg.com/vi/' + ad.youtube + '/hqdefault.jpg'; img.alt = ''; img.loading = 'lazy';
      var play = document.createElement('button'); play.type = 'button'; play.className = 'reel-play';
      play.setAttribute('aria-label', (lang === 'en' ? 'Play: ' : 'تشغيل: ') + title);
      play.innerHTML = '<span>' + PLAY + '</span>';
      play.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + ad.youtube + '?autoplay=1&rel=0';
        f.title = title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        media.textContent = ''; media.appendChild(f);
      });
      media.appendChild(img); media.appendChild(play);
    } else if (ad.src) {
      var startVideo = function () {
        var v = document.createElement('video');
        v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('playsinline', ''); v.setAttribute('aria-label', title);
        if (ad.poster) v.poster = ad.poster;
        var list = [[ad.src, 'video/mp4']]; if (ad.webm) list.push([ad.webm, 'video/webm']);
        var failed = 0, shown = false;
        var fail = function (why) {
          if (shown) return; shown = true;
          var box = document.createElement('div'); box.className = 'reel-error';
          var m = document.createElement('p');
          m.textContent = lang === 'en' ? 'This browser could not play the video here.' : 'تعذّر تشغيل الفيديو داخل الصفحة في هذا المتصفح.';
          var a = document.createElement('a'); a.href = ad.src; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn sm';
          a.textContent = lang === 'en' ? 'Open the video' : 'افتح الفيديو مباشرة';
          var c = document.createElement('small'); c.textContent = why;
          box.appendChild(m); box.appendChild(a); box.appendChild(c);
          media.textContent = ''; media.appendChild(box);
        };
        list.forEach(function (it) {
          var so = document.createElement('source'); so.src = it[0]; so.type = it[1];
          so.addEventListener('error', function () { if (++failed >= list.length) fail('no playable source (' + (navigator.onLine ? 'format or network' : 'offline') + ')'); });
          v.appendChild(so);
        });
        v.addEventListener('error', function () { var e = v.error; fail('media error ' + (e ? e.code : '?') + (e && e.message ? ': ' + e.message : '')); });
        v.addEventListener('play', function () { document.querySelectorAll('.reel video').forEach(function (o) { if (o !== v) o.pause(); }); });
        media.textContent = ''; media.appendChild(v);
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () { /* the visible controls remain */ });
      };
      if (ad.poster) {
        var cover = document.createElement('img'); cover.src = ad.poster; cover.alt = ''; cover.loading = 'lazy';
        var go = document.createElement('button'); go.type = 'button'; go.className = 'reel-play';
        go.setAttribute('aria-label', (lang === 'en' ? 'Play: ' : 'تشغيل: ') + title);
        go.innerHTML = '<span>' + PLAY + '</span>';
        go.addEventListener('click', startVideo);
        media.appendChild(cover); media.appendChild(go);
      } else startVideo();
    } else return;
    card.appendChild(media);
    if (title || ad.note) {
      var info = document.createElement('div'); info.className = 'reel-info';
      if (title) { var h = document.createElement('h3'); h.textContent = title; info.appendChild(h); }
      if (ad.note) { var p = document.createElement('p'); p.textContent = pick(ad.note); info.appendChild(p); }
      card.appendChild(info);
    }
    grid.appendChild(card);
  });
})();
