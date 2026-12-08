// Renders the public profile from the JSON embedded by the server.
(function () {
  'use strict';
  var data = JSON.parse(document.getElementById('profile-data').textContent);
  var I18N = window.ZC_I18N;
  var root = document.documentElement;
  var app = document.getElementById('app');

  if (data.settings && data.settings.accent) root.style.setProperty('--accent', data.settings.accent);

  // ---------- Language ----------
  var lang = (function () {
    try {
      var s = localStorage.getItem('zc-lang');
      if (s === 'en' || s === 'ms') return s;
    } catch (e) {}
    return (data.settings && data.settings.defaultLang) || 'en';
  })();

  // ---------- Theme ----------
  if (!root.dataset.theme && data.settings && data.settings.defaultTheme !== 'system') {
    root.dataset.theme = data.settings.defaultTheme;
  }
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('zc-theme', next); } catch (e) {}
  });

  // ---------- Helpers ----------
  function t(o) {
    if (!o) return '';
    return o[lang] || o.en || o.ms || '';
  }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') n.textContent = attrs[k];
        else if (k === 'class') n.className = attrs[k];
        else n.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var ICONS = {
    whatsapp: 'M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Zm4.6 12.4c-.2.6-1.1 1.1-1.6 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.6-.1 1.1Z',
    call: 'M6.6 3.5h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.5 6.5l1.3-1.9 4 1.4v2.6A2 2 0 0 1 18.4 19.5 15.9 15.9 0 0 1 4.5 5.6a2 2 0 0 1 2.1-2.1Z',
    email: 'M3.5 6.5h17v11h-17zM3.5 7l8.5 6.2L20.5 7',
    website: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Zm-8.5 8.5h17M12 3.5c2.3 2.3 3.4 5.2 3.4 8.5S14.3 18.2 12 20.5M12 3.5C9.7 5.8 8.6 8.7 8.6 12s1.1 6.2 3.4 8.5',
    linkedin: 'M5 9.5v9M5 5.6v.1M9.5 18.5v-9M9.5 13c0-2 1.3-3.6 3.3-3.6s3 1.4 3 3.6v5.5',
    instagram: 'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Zm4.5 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5-1.6v.1',
    save: 'M12 4v10m0 0-4-4m4 4 4-4M5 15.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-3.5',
  };
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', ICONS[name]);
    if (name === 'whatsapp') p.setAttribute('class', 'fill');
    svg.appendChild(p);
    return svg;
  }
  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }
  function section(label, body, idx) {
    return el('section', { class: 'sec' }, [
      el('h2', {}, [el('span', { class: 'idx', text: String(idx).padStart(2, '0') }), el('span', { text: label })]),
      body,
    ]);
  }

  // ---------- Render ----------
  function render() {
    var L = I18N[lang];
    root.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    });
    app.textContent = '';

    // Identity block
    var avatar = data.photo
      ? el('img', { class: 'avatar', src: data.photo, alt: data.name, width: '128', height: '128' })
      : el('div', { class: 'avatar avatar-mono', 'aria-hidden': 'true', text: initials(data.name) });

    var meta = el('div', { class: 'who' }, [
      el('h1', { text: data.name }),
      data.designation ? el('p', { class: 'role', text: t(data.designation) }) : null,
      data.organisation && t(data.organisation) ? el('p', { class: 'org', text: t(data.organisation) }) : null,
    ]);

    var status = null;
    if (data.availability) {
      var st = data.availability.status;
      var note = t(data.availability.note);
      status = el('p', { class: 'status status-' + st }, [
        el('span', { class: 'dot', 'aria-hidden': 'true' }),
        el('span', { text: L.status[st] + (note ? ' · ' + note : '') }),
      ]);
    }

    app.appendChild(el('div', { class: 'id-block' }, [avatar, meta, status]));

    // Contact actions
    var c = data.contact || {};
    var actions = [];
    if (c.whatsapp) actions.push(['whatsapp', 'https://wa.me/' + c.whatsapp.replace(/\D/g, ''), L.whatsapp, true]);
    if (c.phone) actions.push(['call', 'tel:' + c.phone.replace(/[^\d+]/g, ''), L.call]);
    if (c.email) actions.push(['email', 'mailto:' + c.email, L.email]);
    if (c.website) actions.push(['website', c.website, L.website, true]);
    if (c.linkedin) actions.push(['linkedin', c.linkedin, L.linkedin, true]);
    if (c.instagram) actions.push(['instagram', c.instagram, L.instagram, true]);

    if (data.saveContact) {
      app.appendChild(
        el('a', { class: 'btn-primary', href: lang === 'ms' ? 'vcard-ms.vcf' : 'vcard.vcf', download: '' }, [icon('save'), el('span', { text: L.save })])
      );
    }
    if (actions.length) {
      var grid = el('div', { class: 'actions' + (actions.length === 1 ? ' one' : '') });
      actions.forEach(function (a) {
        var attrs = { class: 'action', href: a[1] };
        if (a[3]) { attrs.target = '_blank'; attrs.rel = 'noopener noreferrer'; }
        grid.appendChild(el('a', attrs, [icon(a[0]), el('span', { text: a[2] })]));
      });
      app.appendChild(grid);
    }

    var n = 1;
    if (data.bio && t(data.bio)) {
      var bio = el('div', { class: 'bio' });
      t(data.bio).split(/\n{2,}/).forEach(function (para) { bio.appendChild(el('p', { text: para })); });
      app.appendChild(section(L.about, bio, n++));
    }
    if (data.fields && data.fields.length) {
      var chips = el('ul', { class: 'chips' });
      data.fields.forEach(function (f) { chips.appendChild(el('li', { text: t(f) })); });
      app.appendChild(section(L.fields, chips, n++));
    }
    if (data.experience && data.experience.length) {
      var list = el('ol', { class: 'xp' });
      data.experience.forEach(function (x) {
        list.appendChild(el('li', {}, [
          el('h3', { text: t(x.title) }),
          t(x.description) ? el('p', { text: t(x.description) }) : null,
        ]));
      });
      app.appendChild(section(L.experience, list, n++));
    }
    if (data.languages && data.languages.length) {
      var langs = el('ul', { class: 'chips chips-quiet' });
      data.languages.forEach(function (l) { langs.appendChild(el('li', { text: t(l) })); });
      app.appendChild(section(L.languages, langs, n++));
    }

    // Footer
    var share = document.getElementById('shareBtn');
    share.textContent = L.share;
    share.hidden = false;
    var upd = document.getElementById('updated');
    if (data.updatedAt) {
      var d = new Date(data.updatedAt);
      upd.textContent = L.updated + ' ' + d.toLocaleDateString(lang === 'ms' ? 'ms-BN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } else upd.textContent = '';
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.lang;
      try { localStorage.setItem('zc-lang', lang); } catch (e) {}
      render();
    });
  });

  document.getElementById('shareBtn').addEventListener('click', function () {
    var url = location.href.split('#')[0].split('?')[0];
    if (navigator.share) {
      navigator.share({ title: data.name, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () {
        var b = document.getElementById('shareBtn');
        b.textContent = I18N[lang].copied;
        setTimeout(function () { b.textContent = I18N[lang].share; }, 1800);
      });
    }
  });

  render();
})();
