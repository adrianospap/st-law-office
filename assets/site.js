{
  const d = document, root = d.documentElement, L = root.lang === 'en' ? 'en' : 'el';
  root.classList.remove('no-js');
  const T = {
    el: {
      req: 'Το πεδίο είναι υποχρεωτικό.', name: 'Συμπληρώστε το ονοματεπώνυμό σας.',
      email: 'Συμπληρώστε έγκυρη διεύθυνση email.', phone: 'Συμπληρώστε έγκυρο αριθμό τηλεφώνου.',
      msg: 'Το μήνυμα πρέπει να έχει τουλάχιστον 20 χαρακτήρες.', consent: 'Απαιτείται η συγκατάθεσή σας για την επεξεργασία των στοιχείων.',
      fix: 'Ελέγξτε τα πεδία που επισημαίνονται.', sending: 'Αποστολή…',
      ok: 'Ευχαριστούμε. Το μήνυμά σας παραλήφθηκε και θα επικοινωνήσουμε μαζί σας το συντομότερο.',
      fail: 'Η αποστολή δεν ολοκληρώθηκε. Δοκιμάστε ξανά ή επικοινωνήστε τηλεφωνικά.',
      demo: 'Η φόρμα είναι σωστά συμπληρωμένη. Η αποστολή θα ενεργοποιηθεί μόλις συνδεθεί η υπηρεσία παραλαβής μηνυμάτων — δεν στάλθηκε μήνυμα.',
      open: 'Άνοιγμα μενού', close: 'Κλείσιμο μενού'
    },
    en: {
      req: 'This field is required.', name: 'Please enter your full name.',
      email: 'Please enter a valid email address.', phone: 'Please enter a valid phone number.',
      msg: 'Your message should be at least 20 characters long.', consent: 'Your consent is required to process your details.',
      fix: 'Please review the highlighted fields.', sending: 'Sending…',
      ok: 'Thank you. Your message has been received and we will be in touch shortly.',
      fail: 'Your message could not be sent. Please try again or contact us by phone.',
      demo: 'The form is filled in correctly. Sending will be enabled once the message service is connected — no message was sent.',
      open: 'Open menu', close: 'Close menu'
    }
  }[L];

  /* sticky nav */
  const nav = d.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  const burger = d.querySelector('.burger'), drawer = d.querySelector('.drawer');
  const setMenu = open => {
    d.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? T.close : T.open);
    drawer.toggleAttribute('inert', !open);
    if (open) drawer.querySelector('a').focus({ preventScroll: true }); else burger.focus({ preventScroll: true });
  };
  if (burger && drawer) {
    drawer.setAttribute('inert', '');
    burger.addEventListener('click', () => setMenu(!d.body.classList.contains('menu-open')));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.body.classList.contains('menu-open')) setMenu(false); });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => d.body.classList.remove('menu-open')));
    d.querySelector('.scrim')?.addEventListener('click', () => setMenu(false));
  }

  /* reveal on scroll */
  const rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* hero parallax */
  const hb = d.querySelector('.hero img.bg');
  if (hb && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('scroll', () => { if (scrollY < innerHeight) hb.style.translate = '0 ' + (scrollY * .18) + 'px'; }, { passive: true });
  }

  /* insights filter */
  const chips = d.querySelectorAll('.chip');
  chips.forEach(c => c.addEventListener('click', () => {
    const k = c.dataset.cat;
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    d.querySelectorAll('[data-cat-item]').forEach(it => {
      const hit = k === 'all' || it.dataset.catItem === k;
      it.classList.toggle('dim', !hit);
      if (it.classList.contains('post')) it.hidden = !hit;
    });
  }));

  /* contact form */
  const f = d.querySelector('form.f');
  if (f) {
    const st = f.querySelector('.status');
    const rules = {
      name: v => v.trim().length >= 2 || T.name,
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || T.email,
      phone: v => !v.trim() || /^[+0-9 ()\-]{7,20}$/.test(v.trim()) || T.phone,
      message: v => v.trim().length >= 20 || T.msg
    };
    const check = el => {
      const box = el.closest('.fld,.check'); let r = true;
      if (el.type === 'checkbox') r = el.checked || T.consent;
      else if (rules[el.name]) r = rules[el.name](el.value);
      box.classList.toggle('bad', r !== true);
      const err = box.querySelector('.err'); if (err) err.textContent = r === true ? '' : r;
      el.setAttribute('aria-invalid', r !== true);
      return r === true;
    };
    const fields = [...f.querySelectorAll('input[name]:not(.hp input),textarea')].filter(el => el.name !== 'company_website');
    fields.forEach(el => {
      el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') check(el); });
      el.addEventListener('input', () => { if (el.closest('.bad')) check(el); });
      el.addEventListener('change', () => { if (el.type === 'checkbox') check(el); });
    });
    const show = (cls, txt) => { st.className = 'status show ' + cls; st.textContent = txt; };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const okAll = fields.map(check).every(Boolean);
      if (!okAll) { show('no', T.fix); f.querySelector('.bad input,.bad textarea')?.focus(); return; }
      if (f.company_website && f.company_website.value) return; // honeypot
      const ep = f.dataset.endpoint;
      if (!ep) { show('ok', T.demo); return; }
      const btn = f.querySelector('button[type=submit]'), lbl = btn.innerHTML;
      btn.disabled = true; btn.textContent = T.sending;
      try {
        const data = Object.fromEntries(new FormData(f)); delete data.company_website;
        data.lang = L; data.page = location.pathname;
        const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw 0;
        f.reset(); show('ok', T.ok);
      } catch (_) { show('no', T.fail); }
      btn.disabled = false; btn.innerHTML = lbl;
    });
  }

  /* cookie consent (GDPR): necessary always on, analytics opt-in */
  const KEY = 'dt_consent_v1', ck = d.querySelector('.cookie');
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify({ ...v, ts: new Date().toISOString() })); } catch (_) {} apply(v); };
  const apply = v => {
    root.dataset.analytics = v && v.analytics ? 'on' : 'off';
    /* Place analytics loader here, only when v.analytics === true. */
  };
  if (ck) {
    const an = ck.querySelector('#ck-analytics');
    const hide = () => ck.classList.remove('show', 'open');
    const prev = read();
    if (prev) apply(prev); else setTimeout(() => ck.classList.add('show'), 900);
    ck.querySelector('[data-ck=accept]').addEventListener('click', () => { save({ analytics: true }); hide(); });
    ck.querySelector('[data-ck=reject]').addEventListener('click', () => { save({ analytics: false }); hide(); });
    ck.querySelector('[data-ck=prefs]').addEventListener('click', () => ck.classList.toggle('open'));
    ck.querySelector('[data-ck=save]').addEventListener('click', () => { save({ analytics: an.checked }); hide(); });
    d.querySelectorAll('[data-open-cookies]').forEach(b => b.addEventListener('click', () => {
      const v = read(); an.checked = !!(v && v.analytics); ck.classList.add('show', 'open');
    }));
  }

  /* parallax photos + timeline draw */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pars = [...d.querySelectorAll('[data-par]')];
  const tl = d.querySelector('.timeline');
  let fill = null;
  if (tl) { fill = d.createElement('span'); fill.className = 'fill'; fill.setAttribute('aria-hidden', 'true'); tl.prepend(fill); }
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    if (!still) pars.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.par);
      el.style.setProperty('--py', off.toFixed(1) + 'px');
    });
    if (tl) {
      const r = tl.getBoundingClientRect(), mark = vh * 0.6;
      const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      tl.style.setProperty('--tl', still ? 1 : p.toFixed(3));
      tl.querySelectorAll('li').forEach(li => li.classList.toggle('lit', still || li.getBoundingClientRect().top + 14 < mark));
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();

  d.querySelectorAll('[data-year]').forEach(y => y.textContent = new Date().getFullYear());
}
