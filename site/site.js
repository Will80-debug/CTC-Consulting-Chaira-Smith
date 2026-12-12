{
  const btn = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; }
    });
  }
  const y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
}
{
  /* scroll effects (index page sets html.fx when motion is allowed) */
  const root = document.documentElement;
  const fx = root.classList.contains('fx');

  /* #1 hero memo fills in */
  const memo = document.querySelector('.memo');
  if (memo && fx) {
    const nums = [...memo.querySelectorAll('[data-n]')];
    nums.forEach(el => { el.textContent = '0 / 5'; });
    setTimeout(() => {
      memo.classList.add('on');
      nums.forEach((el, i) => {
        const target = +el.dataset.n, start = performance.now() + 400 + i * 500;
        const tick = now => {
          const k = Math.min(Math.max((now - start) / 2200, 0), 1);
          el.textContent = Math.round(target * k) + ' / 5';
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, 350);
  }

  /* #2 pinned LLI Framework */
  const sc = document.querySelector('.fw-scroll');
  if (sc) {
    const steps = [...sc.querySelectorAll('.fw-step')];
    const panels = [...sc.querySelectorAll('.fw-panel')];
    const nodes = [...sc.querySelectorAll('.fw-node')];
    const hdr = document.querySelector('.hdr');
    const mq = matchMedia('(min-width:861px) and (min-height:620px)');
    let cur = -1, queued = false;
    const show = i => {
      if (i === cur) return;
      cur = i;
      steps.forEach((s, j) => s.classList.toggle('on', j === i));
      panels.forEach((p, j) => p.classList.toggle('on', j === i));
    };
    const update = () => {
      queued = false;
      if (!fx || !mq.matches) { sc.style.setProperty('--p', 1); return; }
      const h = hdr ? hdr.offsetHeight : 0;
      root.style.setProperty('--hdr', h + 'px');
      const r = sc.getBoundingClientRect();
      const total = r.height - (innerHeight - h);
      const p = Math.min(Math.max((h - r.top) / total, 0), 1);
      sc.style.setProperty('--p', p.toFixed(4));
      const i = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
      nodes.forEach((n, j) => n.classList.toggle('on', j <= i));
      show(i);
    };
    const req = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    mq.addEventListener && mq.addEventListener('change', req);
    update();
  }
}
{
  /* round 2: reading progress, stats count-up, quick check teaser */
  const root = document.documentElement;
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* logo underline = reading progress (every page) */
  if (motion && document.querySelector('.hdr .logo')) {
    root.classList.add('rp');
    let q = false;
    const read = () => {
      q = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      root.style.setProperty('--read', max > 0 ? Math.min(scrollY / max, 1).toFixed(4) : 1);
    };
    const req = () => { if (!q) { q = true; requestAnimationFrame(read); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    read();
  }

  /* stats count up when they scroll into view */
  const stats = [...document.querySelectorAll('.stats b')];
  if (motion && stats.length && 'IntersectionObserver' in window) {
    const parts = stats.map(el => {
      const m = el.textContent.match(/^([^\d]*)([\d.]+)(.*)$/);
      if (!m) return null;
      const dec = (m[2].split('.')[1] || '').length;
      el.textContent = m[1] + (0).toFixed(dec) + m[3];
      return { el, pre: m[1], n: parseFloat(m[2]), dec, post: m[3] };
    });
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      parts.forEach((p, i) => {
        if (!p) return;
        const start = performance.now() + i * 150;
        const tick = now => {
          const k = Math.min(Math.max((now - start) / 1800, 0), 1);
          const e = 1 - Math.pow(1 - k, 3);
          p.el.textContent = p.pre + (p.n * e).toFixed(p.dec) + p.post;
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    io.observe(stats[0].closest('.stats'));
  }

  /* quick check teaser */
  const qc = document.querySelector('.qc-card');
  if (qc) {
    const groups = [...qc.querySelectorAll('.qc-opts')];
    const res = qc.querySelector('.qc-res'), hint = qc.querySelector('.qc-hint'), reset = qc.querySelector('.qc-reset');
    const bar = qc.querySelector('.qc-bar i');
    const bands = [
      [5, 'Strong foundation', 'You have the basics funders look for. The full Quick Check shows where you can stand out, and any gaps a reviewer might still question.'],
      [3, 'Getting there', "You're partway ready. A few gaps could cost you points with reviewers. The full Quick Check pinpoints which ones to fix first."],
      [0, 'Building the basics', "Funders will likely have questions about your foundations. That's fixable: the full Quick Check gives you a prioritized place to start."]
    ];
    const calc = () => {
      if (groups.some(g => g.dataset.v === undefined)) return;
      const s = groups.reduce((t, g) => t + Number(g.dataset.v), 0);
      const b = bands.find(x => s >= x[0]);
      qc.querySelector('.qc-band').textContent = b[1];
      qc.querySelector('.qc-pts').textContent = s + ' of 6';
      qc.querySelector('.qc-msg').textContent = b[2];
      res.hidden = false; hint.hidden = true; reset.hidden = false;
      bar.style.width = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = (s / 6 * 100) + '%'; }));
    };
    groups.forEach(g => g.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
      g.dataset.v = btn.dataset.v;
      calc();
    }));
    reset.addEventListener('click', () => {
      groups.forEach(g => { delete g.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); });
      res.hidden = true; hint.hidden = false; reset.hidden = true; bar.style.width = '0';
      groups[0].querySelector('button').focus();
    });
  }
}

{
  /* round 3: inner-page effects */
  const fx = document.documentElement.classList.contains('fx');
  const onView = (el, fn, threshold = 0.35) => {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };

  /* sample documents fill in, numbers count up */
  document.querySelectorAll('.pa').forEach(card => {
    if (!fx) return;
    const nums = [...card.querySelectorAll('.m strong')].map(el => {
      const m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return null;
      el.textContent = '0' + m[2];
      return { el, n: +m[1], rest: m[2] };
    }).filter(Boolean);
    onView(card, () => {
      setTimeout(() => {
        card.classList.add('on');
        nums.forEach((p, i) => {
          const start = performance.now() + 300 + i * 300;
          const tick = now => {
            const k = Math.min(Math.max((now - start) / 1600, 0), 1);
            p.el.textContent = Math.round(p.n * (1 - Math.pow(1 - k, 3))) + p.rest;
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }, 250);
    }, 0.2);
  });

  /* funders: investment estimator */
  const est = document.querySelector('.est-card');
  if (est) {
    const money = v => '$' + v.toLocaleString('en-US');
    const tween = (el, to, fmt) => {
      const from = +(el.dataset.v || to); el.dataset.v = to;
      if (!fx || from === to) { el.textContent = fmt(to); return; }
      const t0 = performance.now();
      const tick = now => { const k = Math.min((now - t0) / 350, 1); el.textContent = fmt(Math.round(from + (to - from) * k)); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    const apps = est.querySelector('#est-apps'), grants = est.querySelector('#est-grants-in');
    const upApps = () => {
      const n = +apps.value;
      est.querySelector('#est-apps-out').textContent = n;
      est.querySelectorAll('.n-apps').forEach(b => b.textContent = n);
      tween(est.querySelector('#est-apps-total'), n * 500, money);
    };
    const upGrants = () => {
      const n = +grants.value, month = 3000 + Math.max(0, n - 15) * 150;
      est.querySelector('#est-grants-out').textContent = n;
      est.querySelectorAll('.n-grants').forEach(b => b.textContent = n);
      tween(est.querySelector('#est-grants-total'), month, v => money(v) + ' / month');
      est.querySelector('#est-grants-min').textContent = money(month * 6) + ' for the 6-month minimum';
    };
    apps.addEventListener('input', upApps); grants.addEventListener('input', upGrants);
    upApps(); upGrants();
    const tabs = [...est.querySelectorAll('[role=tab]')];
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    }));
  }

  /* about: signature writes itself */
  const sig = document.querySelector('.sig');
  if (sig && fx) {
    const go = () => onView(sig, () => sig.classList.add('on'), 0.6);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  }
}
