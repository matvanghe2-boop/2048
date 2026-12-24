/*!
 * Orbit — Fond ambiant (<orbit-ambient>)
 * Version 2.0.0 — fichier fabriqué par `npm run modules` dans le dépôt Orbit :
 * ne pas le modifier ici, la prochaine synchronisation l'écraserait.
 *
 * Web Component autonome, sans dépendance, sans asset externe, sans appel réseau.
 * Un canvas fixe, non interactif, dans l'accent du site : particules en orbite,
 * ou le fond propre à un thème. Passif : il ne capte jamais le clic ni le focus.
 *
 *   <script src="https://orbit-umber-sigma.vercel.app/orbit-ambient.js" defer></script>
 *   <orbit-ambient></orbit-ambient>
 *
 * À placer en premier enfant de <body>. C'est un ARRIÈRE-PLAN, jamais autre
 * chose : le canvas est verrouillé en z-index:-1 et pointer-events:none, il ne
 * peut donc structurellement pas passer devant un élément du site. Il n'y a
 * volontairement pas d'attribut pour remonter ce z-index.
 *
 * Corollaire : il n'est visible que si le fond de la page est peint sur <body>
 * ou <html>. Si un conteneur intermédiaire porte le fond (réflexe Tailwind
 * <div class="min-h-screen bg-slate-950">), il recouvre le canvas — la réponse
 * est de déplacer ce fond sur body, pas de faire remonter l'ambiant. Le
 * composant le détecte et le signale en console.
 *
 * Attributs (tous optionnels) :
 *   theme      — le fond du projet : gift (neige), music (notes), gaming (pixels),
 *                space (étoiles), travel (avions), finance (chandelles), video (lecture),
 *                study (signes), esport (symboles de manette), shopping (étiquettes),
 *                force (magnésie), coeur (cœurs), agenda (cases), media (lueurs) ;
 *                absent = celui de l'en-tête Orbit de la page ; default = particules en orbite
 *   accent     — couleur des particules, écrase la détection (sans variable de
 *                couleur sur le site, c'est celle du thème)
 *   accent-var — variable CSS du site à utiliser, ex. "--gold"
 *   density    — 0.2 à 3, quantité de particules              (défaut: 1)
 *   speed      — 0.2 à 3, vitesse de dérive                   (défaut: 1)
 *   opacity    — 0 à 1, intensité globale                     (défaut: .05)
 *   rings      — présent = ajoute deux grandes orbites très pâles
 *   blend      — mix-blend-mode du canvas, ex. "screen"       (défaut: normal)
 *
 * Le rendu est suspendu par le navigateur quand l'onglet passe en arrière-plan,
 * et se fige sur une image unique si le système demande un mouvement réduit.
 */
(function () {
  'use strict';
  var VERSION = '2.0.0';
  var THEMES = {
    default: '#6366F1', space: '#22D3EE', music: '#34D399', finance: '#F59E0B',
    media: '#A78BFA', travel: '#FB923C', video: '#FF0033', study: '#6366F1',
    gaming: '#F43F5E', esport: '#4C8DFF', gift: '#F472B6', shopping: '#FFD60A',
    force: '#D4A05A', coeur: '#C2603A', agenda: '#2DD4BF'
  };
  var TOILE = null;
  function parPixel(couleur) {
    try {
      if (!TOILE) {
        var c = document.createElement('canvas');
        c.width = c.height = 1;
        TOILE = c.getContext('2d', { willReadFrequently: true });
      }
      TOILE.clearRect(0, 0, 1, 1);
      TOILE.fillStyle = couleur;
      TOILE.fillRect(0, 0, 1, 1);
      var d = TOILE.getImageData(0, 0, 1, 1).data;
      return d[3] ? [d[0], d[1], d[2], d[3] / 255] : null;
    } catch (e) { return null; }
  }
  var PROBE = null;
  function toRGB(value) {
    if (!value) return null;
    var v = String(value).trim();
    if (!v || v === 'none' || v === 'transparent') return null;
    if (!PROBE) {
      PROBE = document.createElement('span');
      PROBE.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
    }
    PROBE.style.color = '';
    PROBE.style.color = v;
    if (!PROBE.style.color) return null; // valeur refusée = pas une couleur
    (document.body || document.documentElement).appendChild(PROBE);
    var computed = getComputedStyle(PROBE).color;
    PROBE.remove();
    var m = /^rgba?\(([^)]+)\)/.exec(computed);
    if (!m) return parPixel(computed);
    var p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  function luminance(rgb) {
    return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  }
  function rgba(c, a) {
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')';
  }
  var ACCENT_VARS = [
    '--orbit-header-accent', '--accent', '--accent-color', '--color-accent',
    '--primary', '--primary-color', '--color-primary', '--brand', '--brand-color',
    '--theme-color', '--ring', '--highlight'
  ];
  function trace(x, points, ferme) {
    x.beginPath();
    for (var i = 0; i < points.length; i += 2) x[i ? 'lineTo' : 'moveTo'](points[i], points[i + 1]);
    if (ferme) x.closePath();
  }
  function rond(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); }
  function carre(x, c, r) { x.beginPath(); x.roundRect(-c / 2, -c / 2, c, c, r); }
  function lettre(signe) {
    return function (x) {
      x.font = '800 .95px system-ui,sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(signe, 0, 0.04);
    };
  }
  function flocon(x) {
    x.lineWidth = 0.075;
    for (var i = 0; i < 3; i++) {
      x.save();
      x.rotate(i * Math.PI / 3);
      trace(x, [0, -0.46, 0, 0.46]); x.stroke();
      trace(x, [-0.13, -0.4, 0, -0.26, 0.13, -0.4]); x.stroke();
      trace(x, [-0.13, 0.4, 0, 0.26, 0.13, 0.4]); x.stroke();
      x.restore();
    }
  }
  function boule(x) { rond(x, 0, 0, 0.3); x.fill(); }
  function poudre(x) {
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 0.5);
    var c = x.fillStyle;
    g.addColorStop(0, c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = 0.6;
    x.fillStyle = g;
    rond(x, 0, 0, 0.5); x.fill();
  }
  function croche(x) {
    x.save(); x.translate(-0.12, 0.3); x.rotate(-0.35);
    x.beginPath(); x.ellipse(0, 0, 0.19, 0.14, 0, 0, Math.PI * 2); x.fill(); x.restore();
    x.lineWidth = 0.075;
    x.beginPath(); x.moveTo(0.06, 0.26); x.lineTo(0.06, -0.42); x.quadraticCurveTo(0.34, -0.36, 0.32, -0.04); x.stroke();
  }
  function doubleCroche(x) {
    [-0.26, 0.24].forEach(function (d) {
      x.beginPath(); x.ellipse(d - 0.08, 0.3, 0.14, 0.11, -0.3, 0, Math.PI * 2); x.fill();
    });
    x.lineWidth = 0.075; trace(x, [-0.21, 0.28, -0.21, -0.3, 0.29, -0.4, 0.29, 0.28]); x.stroke();
    x.lineWidth = 0.14; trace(x, [-0.21, -0.26, 0.29, -0.36]); x.stroke();
  }
  function etoile(x) {
    x.beginPath();
    for (var i = 0; i < 8; i++) {
      var r = i % 2 ? 0.12 : 0.48, a = i * Math.PI / 4;
      x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    x.closePath(); x.fill();
  }
  function coeur(x) {
    x.beginPath(); x.moveTo(0, 0.4);
    x.bezierCurveTo(-0.62, 0, -0.44, -0.46, -0.2, -0.4);
    x.bezierCurveTo(-0.06, -0.38, 0, -0.24, 0, -0.16);
    x.bezierCurveTo(0, -0.24, 0.06, -0.38, 0.2, -0.4);
    x.bezierCurveTo(0.44, -0.46, 0.62, 0, 0, 0.4);
    x.fill();
  }
  function etiquette(x) {
    trace(x, [-0.3, -0.2, 0, -0.46, 0.3, -0.2, 0.3, 0.46, -0.3, 0.46], true); x.fill();
    x.globalCompositeOperation = 'destination-out'; rond(x, 0, -0.18, 0.07); x.fill();
  }
  function avion(x) { trace(x, [0.48, 0, -0.42, -0.36, -0.22, 0, -0.42, 0.36], true); x.fill(); }
  function chandelle(x) {
    x.lineWidth = 0.06; trace(x, [0, -0.48, 0, 0.48]); x.stroke();
    x.beginPath(); x.roundRect(-0.15, -0.26, 0.3, 0.48, 0.05); x.fill();
  }
  function lecture(x) { trace(x, [-0.26, -0.36, 0.4, 0, -0.26, 0.36], true); x.fill(); }
  function pixel(x) { carre(x, 0.72, 0.1); x.fill(); }
  function cocheCase(x) {
    x.lineWidth = 0.08; carre(x, 0.76, 0.16); x.stroke();
    trace(x, [-0.18, 0.02, -0.04, 0.16, 0.2, -0.14]); x.stroke();
  }
  function caseVide(x) { x.lineWidth = 0.08; carre(x, 0.76, 0.16); x.stroke(); }
  function triangle(x) { x.lineWidth = 0.09; trace(x, [0, -0.38, 0.4, 0.32, -0.4, 0.32], true); x.stroke(); }
  function croix(x) { x.lineWidth = 0.1; trace(x, [-0.3, -0.3, 0.3, 0.3]); x.stroke(); trace(x, [0.3, -0.3, -0.3, 0.3]); x.stroke(); }
  function cercle(x) { x.lineWidth = 0.09; rond(x, 0, 0, 0.36); x.stroke(); }
  var FONDS = {
    default: null, // les particules en orbite d'origine
    space: { mouvement: 'scintille', formes: [boule, boule, etoile], t: [2, 9], n: 1.5, filante: true },
    music: { mouvement: 'monte', formes: [croche, doubleCroche], t: [12, 26], n: 0.5, v: 0.8, balance: 1.3 },
    finance: { mouvement: 'monte', formes: [chandelle, boule], t: [10, 24], n: 0.5, v: 0.6 },
    media: { mouvement: 'derive', formes: [poudre, poudre, cercle], t: [10, 46], n: 0.5 },
    travel: { mouvement: 'file', formes: [avion, boule, boule], t: [6, 18], n: 0.4 },
    video: { mouvement: 'monte', formes: [lecture], t: [8, 22], n: 0.45, v: 0.7 },
    study: { mouvement: 'monte', formes: [lettre('+'), lettre('×'), lettre('='), lettre('?'), lettre('π')], t: [12, 24], n: 0.5, v: 0.6 },
    gaming: { mouvement: 'monte', formes: [pixel], t: [5, 18], n: 0.7, v: 0.8, crans: true },
    esport: { mouvement: 'derive', formes: [triangle, croix, cercle, caseVide], t: [10, 24], n: 0.45, tourne: true },
    gift: { mouvement: 'chute', formes: [boule, boule, flocon], t: [4, 17], n: 1.2, balance: 1, tourne: true },
    shopping: { mouvement: 'chute', formes: [etiquette, lettre('%')], t: [12, 24], n: 0.4, v: 0.6, balance: 1.4 },
    force: { mouvement: 'monte', formes: [poudre], t: [8, 54], n: 0.7, v: 0.5, balance: 1.2 },
    coeur: { mouvement: 'monte', formes: [coeur], t: [8, 20], n: 0.45, v: 0.6, balance: 1.2 },
    agenda: { mouvement: 'derive', formes: [cocheCase, caseVide], t: [12, 22], n: 0.4 }
  };
  function sniff(el, accentVarAttr) {
    var bg = null;
    var roots = [document.body, document.documentElement];
    for (var i = 0; i < roots.length && !bg; i++) {
      if (!roots[i]) continue;
      var c = toRGB(getComputedStyle(roots[i]).backgroundColor);
      if (c && c[3] >= 0.1) bg = c;
    }
    if (!bg) bg = matchMedia('(prefers-color-scheme:dark)').matches ? [15, 23, 42, 1] : [255, 255, 255, 1];
    var scheme = luminance(bg) < 0.5 ? 'dark' : 'light';
    var accent = null;
    var style = getComputedStyle(el);
    var names = accentVarAttr ? [accentVarAttr].concat(ACCENT_VARS) : ACCENT_VARS;
    for (var j = 0; j < names.length; j++) {
      var a = toRGB(style.getPropertyValue(names[j]));
      if (a && a[3] > 0.5 && Math.abs(luminance(a) - luminance(bg)) > 0.15) { accent = a; break; }
    }
    return { scheme: scheme, accent: accent };
  }
  function num(v, fallback, min, max) {
    var n = parseFloat(v);
    if (!isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }
  class OrbitAmbient extends HTMLElement {
    static get version() { return VERSION; }
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._parts = [];
      this._raf = 0;
      this._t = 0;
    }
    connectedCallback() {
      this.shadowRoot.innerHTML =
        '<style>:host{position:fixed;inset:0;display:block;pointer-events:none;' +
          'z-index:-1}' +
        'canvas{display:block;width:100%;height:100%;' +
          'mix-blend-mode:' + (/^[a-z-]+$/.test(this.getAttribute('blend') || '') ?
            this.getAttribute('blend') : 'normal') + '}' +
        '</style><canvas></canvas>';
      this._canvas = this.shadowRoot.querySelector('canvas');
      this._ctx = this._canvas.getContext('2d');
      this._reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
      this._onResize = this.setup.bind(this);
      addEventListener('resize', this._onResize);
      this.setup();
    }
    disconnectedCallback() {
      this.stop();
      removeEventListener('resize', this._onResize);
    }
    setup() {
      var c = this._canvas;
      if (!c) return;
      var dpr = Math.min(2, devicePixelRatio || 1);
      var w = innerWidth, h = innerHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._w = w; this._h = h;
      var p = sniff(this, this.getAttribute('accent-var'));
      var forced = toRGB(this.getAttribute('accent'));
      this._rgb = forced || p.accent || toRGB(THEMES[this._theme()] || THEMES.default);
      this._alpha = num(this.getAttribute('opacity'), 0.05, 0, 1);
      this._speed = num(this.getAttribute('speed'), 1, 0.2, 3);
      var density = num(this.getAttribute('density'), 1, 0.2, 3);
      var count = Math.round(Math.min(90, (w * h) / 22000) * density);
      this._fond = FONDS[this._theme()] || null;
      this._parts = [];
      if (this._fond) {
        this._peupler(Math.round(count * this._fond.n), dpr);
        count = 0;
      }
      for (var i = 0; i < count; i++) {
        this._parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          a: Math.random() * Math.PI * 2,          // direction
          v: 0.06 + Math.random() * 0.22,          // px/ms de base
          curl: (Math.random() - 0.5) * 0.00055,   // courbure : d'où l'effet d'orbite
          r: 0.9 + Math.random() * 2.4,
          o: 0.25 + Math.random() * 0.75
        });
      }
      this.stop();
      if (this._reduced) this.draw(0); else this.start();
      if (!this._checked) { this._checked = true; setTimeout(this._warnIfCovered.bind(this), 800); }
    }
    _theme() {
      var entete = document.querySelector('orbit-header[theme]');
      return this.getAttribute('theme') || (entete && entete.getAttribute('theme'));
    }
    _peupler(count, dpr) {
      var f = this._fond, w = this._w, h = this._h;
      var couleur = 'rgb(' + this._rgb.slice(0, 3).join(',') + ')';
      var cote = Math.ceil(f.t[1] * dpr * 1.2);
      this._vignettes = f.formes.map(function (forme) {
        var c = document.createElement('canvas');
        c.width = c.height = cote;
        var x = c.getContext('2d');
        x.translate(cote / 2, cote / 2);
        x.scale(cote / 1.2, cote / 1.2);
        x.fillStyle = x.strokeStyle = couleur;
        x.lineCap = x.lineJoin = 'round';
        forme(x);
        return c;
      });
      for (var i = 0; i < count; i++) {
        var forme = i % f.formes.length;
        var g = Math.pow(Math.random(), 1.6); // beaucoup de petits, peu de grands
        this._parts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          t: f.t[0] + g * (f.t[1] - f.t[0]),
          f: forme,
          a: Math.random() * Math.PI * 2,
          v: (0.008 + 0.022 * (0.4 + g)) * (f.v || 1), // les grands, plus proches, vont plus vite
          p: Math.random() * Math.PI * 2,
          r: f.tourne ? (Math.random() - 0.5) * 0.0006 : 0,
          o: 0.35 + Math.random() * 0.65
        });
      }
    }
    _peindre(dt) {
      var ctx = this._ctx, w = this._w, h = this._h, f = this._fond;
      var m = f.t[1];
      var s = this._speed;
      for (var i = 0; i < this._parts.length; i++) {
        var p = this._parts[i];
        var alpha = p.o;
        var x = p.x, y = p.y, angle = 0;
        if (f.mouvement === 'chute' || f.mouvement === 'monte') {
          p.y += (f.mouvement === 'chute' ? 1 : -1) * p.v * dt * s;
          if (p.y > h + m) { p.y = -m; p.x = Math.random() * w; }
          if (p.y < -m) { p.y = h + m; p.x = Math.random() * w; }
          x = p.x + Math.sin(this._t * 0.0006 * s + p.p) * 14 * (f.balance || 0.4);
          y = p.y;
          if (f.crans) { x = Math.round(p.x / 6) * 6; y = Math.round(p.y / 6) * 6; }
          else if (f.balance) angle = Math.sin(this._t * 0.0008 * s + p.p) * 0.35;
        } else if (f.mouvement === 'scintille') {
          alpha *= 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this._t * 0.0011 * s + p.p));
        } else {
          p.x += Math.cos(p.a) * p.v * dt * s;
          p.y += Math.sin(p.a) * p.v * dt * s;
          if (p.x < -m) p.x = w + m; else if (p.x > w + m) p.x = -m;
          if (p.y < -m) p.y = h + m; else if (p.y > h + m) p.y = -m;
          x = p.x; y = p.y;
          if (f.mouvement === 'file') angle = p.a;
        }
        if (f.tourne) angle += p.p + this._t * p.r * s;
        ctx.save();
        ctx.globalAlpha = Math.min(1, this._alpha * alpha);
        ctx.translate(x, y);
        if (angle) ctx.rotate(angle);
        var c = p.t * 1.2;
        ctx.drawImage(this._vignettes[p.f], -c / 2, -c / 2, c, c);
        ctx.restore();
      }
      if (f.filante) this._filer();
    }
    _filer() {
      var q = (this._t % 9000) / 700;
      if (q > 1 || this._reduced) return;
      var ctx = this._ctx;
      var n = Math.floor(this._t / 9000);
      var x = this._w * (0.35 + 0.6 * ((n * 0.37) % 1)) - q * 260;
      var y = this._h * (0.08 + 0.3 * ((n * 0.61) % 1)) + q * 110;
      var g = ctx.createLinearGradient(x, y, x + 110, y - 46);
      var rgb = this._rgb.slice(0, 3).join(',');
      g.addColorStop(0, 'rgba(' + rgb + ',' + Math.min(1, this._alpha * 1.6 * Math.sin(q * Math.PI)).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 110, y - 46); ctx.stroke();
    }
    _warnIfCovered() {
      if (!this.isConnected || !document.body) return;
      var kids = document.body.children;
      for (var i = 0; i < kids.length; i++) {
        var el = kids[i];
        if (el === this || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
        var st = getComputedStyle(el);
        var c = toRGB(st.backgroundColor);
        if (!c || c[3] < 0.9) continue;
        var r = el.getBoundingClientRect();
        if (r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9) {
          console.warn('[orbit-ambient] <' + el.tagName.toLowerCase() + '> peint un fond ' +
            'opaque plein écran : il recouvre l\'ambiant, qui reste volontairement en ' +
            'arrière-plan. Déplacer ce background-color sur <body> pour le voir.');
          return;
        }
      }
    }
    start() {
      if (this._raf || this._reduced) return;
      this._last = performance.now();
      var loop = function (now) {
        var dt = Math.min(50, now - this._last); // un onglet regagné ne téléporte rien
        this._last = now;
        this._t += dt;
        this.draw(dt);
        this._raf = requestAnimationFrame(loop);
      }.bind(this);
      this._raf = requestAnimationFrame(loop);
    }
    stop() { if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; } }
    draw(dt) {
      var ctx = this._ctx, w = this._w, h = this._h;
      var rgb = this._rgb[0] + ',' + this._rgb[1] + ',' + this._rgb[2];
      ctx.clearRect(0, 0, w, h);
      if (this.hasAttribute('rings')) {
        var cx = w * 0.5, cy = h * 0.45;
        ctx.lineWidth = 1;
        for (var k = 0; k < 2; k++) {
          var rr = Math.min(w, h) * (0.36 + k * 0.22);
          ctx.strokeStyle = 'rgba(' + rgb + ',' + (this._alpha * 0.09).toFixed(3) + ')';
          ctx.beginPath();
          ctx.ellipse(cx, cy, rr, rr * 0.62, this._t * 0.00002 * this._speed + k, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (this._fond) { this._peindre(dt); return; }
      var parts = this._parts;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.a += p.curl * dt * this._speed;
        p.x += Math.cos(p.a) * p.v * dt * this._speed;
        p.y += Math.sin(p.a) * p.v * dt * this._speed;
        var m = 12;
        if (p.x < -m) p.x = w + m; else if (p.x > w + m) p.x = -m;
        if (p.y < -m) p.y = h + m; else if (p.y > h + m) p.y = -m;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        g.addColorStop(0, 'rgba(' + rgb + ',' + (this._alpha * p.o).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(' + rgb + ',' + (this._alpha * p.o * 0.9).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    refresh() { this.setup(); }
  }
  if (!customElements.get('orbit-ambient')) {
    customElements.define('orbit-ambient', OrbitAmbient);
  }
})();
