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
/* round 4: request forms (replace mailto links) */
{
  const TO = 'chiara@lliconsultinggroup.com';
  const AJAX = 'https://formsubmit.co/ajax/' + TO;
  const POST = 'https://formsubmit.co/' + TO;

  const base = [
    ['name', 'Your name', 'text', 1, 'name'],
    ['email', 'Email', 'email', 1, 'email'],
    ['phone', 'Phone', 'tel', 0, 'tel'],
  ];
  const org = ['organization', 'Organization', 'text', 1, 'organization'];
  const title = ['title', 'Your title', 'text', 0, 'organization-title'];
  const msg = (l, req) => ['message', l || 'How can we help?', 'area', req ? 1 : 0];

  const FORMS = {
    consult: {
      h: 'Book a funder consultation',
      p: 'Tell us a little about your funding cycle. Chiara will reply within two business days to schedule a brief call.',
      f: [...base, org, title,
        ['service', 'Which service are you interested in?', ['Applicant Review Desk', 'Grants Management Desk', 'Founding Partner Program', 'Not sure yet'], 1],
        ['volume', 'Applicants per cycle or grants in your portfolio', 'text', 0],
        ['timeline', 'When is your next funding cycle?', 'text', 0],
        msg('Anything else we should know?')],
    },
    founding: {
      h: 'Apply for a Founding Partnership',
      p: 'Pilot one review cycle or 90 days of grants management at a founding rate, in exchange for structured feedback and a testimonial.',
      f: [...base, org, title,
        ['pilot', 'Which pilot would you like?', ['One application review cycle', '90 days of grants management', 'Not sure yet'], 1],
        ['volume', 'Expected applicants or active grants', 'text', 1],
        ['timeline', 'Preferred start date', 'text', 0],
        msg('Why is your organization a good fit for a founding partnership?', 1),
        ['agree', 'We are willing to provide structured feedback and a testimonial at the end of the pilot.', 'check', 1]],
    },
    scorecard: {
      h: 'Request the full Funding Readiness Scorecard',
      p: 'LLI reviews your documents against 41 criteria and delivers a scorecard and prioritized action plan.',
      f: [...base, org, title,
        ['budget', 'Annual operating budget', ['Under $250K', '$250K–$1M', '$1M–$5M', 'Over $5M'], 0],
        ['deadline', 'Upcoming grant deadline (if any)', 'text', 0],
        msg('What are you hoping to get funded?')],
    },
    grants: {
      h: 'Grants management support',
      p: 'Tell us about the grants you are managing now and where you need help.',
      f: [...base, org, title,
        ['grants', 'Number of active grants', 'text', 0],
        ['funders', 'Main funders (foundation, government, corporate…)', 'text', 0],
        msg('Where do you need support?', 1)],
    },
    advisory: {
      h: 'Custom advisory inquiry',
      p: 'Custom engagements are scoped and quoted for your needs.',
      f: [...base, org, title, msg('Describe the project or challenge', 1)],
    },
    recruit: {
      h: 'Discuss a role',
      p: 'Light recruitment support is a flat $5,500 per role. Tell us about the role and we will scope the search with you on one call.',
      f: [...base, org, title,
        ['role', 'Role you are hiring for', 'text', 1],
        ['timeline', 'Target start date', 'text', 0],
        ['decider', 'Who will make the final hiring decision?', 'text', 0],
        msg('Anything else about the role?')],
    },
    packet: {
      h: 'Request the recruitment packet',
      p: 'We will email you the full Child Care Center Director recruitment packet.',
      f: [...base, ['location', 'City and state', 'text', 0], msg('Questions about the role?')],
    },
    apply: {
      h: 'Apply: Child Care Center Director',
      p: 'Submit your application below. Your résumé goes directly to LLI Consulting Group.',
      file: 1,
      f: [...base,
        ['location', 'City and state', 'text', 1],
        ['current_role', 'Current or most recent role', 'text', 1],
        ['experience', 'Years of early childhood leadership experience', ['Less than 2', '2–4', '5–9', '10 or more'], 1],
        ['attachment', 'Résumé (PDF or Word, up to 5 MB)', 'file', 1],
        msg('Cover note: why this role?')],
    },
    general: {
      h: 'Contact LLI Consulting Group',
      p: 'Send us a message and Chiara will get back to you within two business days.',
      f: [...base, ['organization', 'Organization', 'text', 0, 'organization'],
        ['topic', 'Topic', ['Funder services', 'Organization services', 'Recruitment', 'Speaking or partnership', 'Other'], 0],
        msg('Your message', 1)],
    },
  };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const field = ([n, l, t, req, ac]) => {
    const r = req ? ' required' : '', star = req ? ' <span class="req" aria-hidden="true">*</span>' : '';
    const id = 'lf-' + n, a = ac ? ` autocomplete="${ac}"` : '';
    if (t === 'check') return `<label class="lf-check full"><input type="checkbox" name="${n}" value="Yes"${r}><span>${esc(l)}${star}</span></label>`;
    if (t === 'area') return `<label class="full" for="${id}"><span>${esc(l)}${star}</span><textarea id="${id}" name="${n}" rows="4"${r}></textarea></label>`;
    if (Array.isArray(t)) return `<label class="full" for="${id}"><span>${esc(l)}${star}</span><select id="${id}" name="${n}"${r}><option value="">Choose one</option>${t.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`;
    if (t === 'file') return `<label class="full" for="${id}"><span>${esc(l)}${star}</span><input id="${id}" type="file" name="${n}" accept=".pdf,.doc,.docx"${r}></label>`;
    const full = (n === 'email' || n === 'role' || n === 'volume' || n === 'current_role') ? ' class="full"' : '';
    return `<label${full} for="${id}"><span>${esc(l)}${star}</span><input id="${id}" type="${t}" name="${n}"${a}${r}></label>`;
  };

  let dlg, lastFocus;
  const close = () => { if (!dlg) return; dlg.classList.remove('open'); document.documentElement.classList.remove('lf-lock'); setTimeout(() => { dlg.remove(); dlg = null; lastFocus && lastFocus.focus(); }, 200); };

  const open = (key) => {
    const F = FORMS[key] || FORMS.general;
    if (dlg) dlg.remove();
    lastFocus = document.activeElement;
    dlg = document.createElement('div');
    dlg.className = 'lf';
    dlg.innerHTML = `<div class="lf-back" data-x></div>
      <div class="lf-box" role="dialog" aria-modal="true" aria-labelledby="lf-h">
        <button type="button" class="lf-x" data-x aria-label="Close">×</button>
        <p class="kick">LLI Consulting Group</p>
        <h2 id="lf-h">${esc(F.h)}</h2>
        <p class="lf-p">${esc(F.p)}</p>
        <form novalidate ${F.file ? `action="${POST}" method="POST" enctype="multipart/form-data" target="lf-frame"` : ''}>
          <div class="lf-grid">${F.f.map(field).join('')}</div>
          <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="lf-hp" aria-hidden="true">
          <p class="lf-err" role="alert"></p>
          <div class="lf-act"><button class="btn" type="submit">Submit</button><span class="lf-note">Goes directly to Chiara Smith. We never share your information.</span></div>
        </form>
        <div class="lf-done" hidden tabindex="-1"><div class="lf-tick" aria-hidden="true">✓</div><h2>Thank you!</h2><p>Your ${esc(F.h.toLowerCase().startsWith('apply') ? 'application' : 'request')} was sent to LLI Consulting Group. Chiara will reply to <b class="lf-mail"></b> within two business days.</p><button type="button" class="btn line" data-x>Close</button></div>
      </div>`;
    document.body.appendChild(dlg);
    document.documentElement.classList.add('lf-lock');
    requestAnimationFrame(() => dlg.classList.add('open'));
    dlg.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', close));
    const form = dlg.querySelector('form'), err = dlg.querySelector('.lf-err'), btn = form.querySelector('button[type=submit]');
    form.addEventListener('input', e => { const l = e.target.closest('label.bad'); if (l) l.classList.remove('bad'); });
    form.addEventListener('change', e => { const l = e.target.closest('label.bad'); if (l) l.classList.remove('bad'); });
    setTimeout(() => form.querySelector('input,select,textarea').focus(), 60);

    const done = () => {
      dlg.querySelector('.lf-mail').textContent = form.email.value.trim();
      form.hidden = true; dlg.querySelector('.lf-p').hidden = true;
      const d = dlg.querySelector('.lf-done'); d.hidden = false; d.focus();
    };
    const fail = () => {
      btn.disabled = false; btn.textContent = 'Submit';
      err.innerHTML = 'Something went wrong sending your message. Please try again in a moment.';
    };

    form.addEventListener('submit', e => {
      err.textContent = '';
      const bad = [...form.querySelectorAll('[required]')].filter(el => el.type === 'checkbox' ? !el.checked : !el.value.trim());
      const em = form.email.value.trim();
      form.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
      bad.forEach(el => el.closest('label').classList.add('bad'));
      if (bad.length) { e.preventDefault(); err.textContent = 'Please complete the highlighted fields.'; bad[0].focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { e.preventDefault(); form.email.closest('label').classList.add('bad'); err.textContent = 'Please enter a valid email address.'; form.email.focus(); return; }
      const file = form.attachment && form.attachment.files[0];
      if (file && file.size > 5 * 1024 * 1024) { e.preventDefault(); err.textContent = 'Please attach a file under 5 MB.'; return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      const subject = `${F.h}: ${(form.organization && form.organization.value.trim()) || form.name.value.trim()}`;
      if (F.file) {
        /* regular POST into a hidden frame so the résumé can be attached */
        const add = (n, v) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; form.appendChild(i); };
        add('_subject', subject); add('_replyto', em); add('_captcha', 'false'); add('_template', 'table'); add('_next', location.origin + '/sent.html'); add('page', location.href);
        let fr = document.querySelector('iframe[name=lf-frame]');
        if (!fr) { fr = document.createElement('iframe'); fr.name = 'lf-frame'; fr.hidden = true; document.body.appendChild(fr); }
        let ok = false;
        fr.onload = () => { if (!ok) { ok = true; done(); } };
        setTimeout(() => { if (!ok) fail(); }, 30000);
        return; /* let the browser submit */
      }
      e.preventDefault();
      const data = {};
      new FormData(form).forEach((v, k) => { if (k !== '_honey') data[k] = v; });
      if (form._honey.value) { done(); return; }
      Object.assign(data, { _subject: subject, _replyto: em, _template: 'table', _captcha: 'false', form: F.h, page: location.href });
      fetch(AJAX, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(r => r.json().then(j => { if (!r.ok || String(j.success) === 'false') throw 0; done(); }))
        .catch(fail);
    });
  };

  document.addEventListener('keydown', e => {
    if (!dlg) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...dlg.querySelectorAll('button,input:not(.lf-hp),select,textarea,[tabindex="-1"].lf-done')].filter(x => !x.closest('[hidden]') && !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* any form link, and any leftover mailto link, opens a form instead of an email app */
  const SUBJ = [[/founding/i, 'founding'], [/consult/i, 'consult'], [/scorecard|readiness/i, 'scorecard'], [/grants/i, 'grants'], [/advisory/i, 'advisory'], [/recruit/i, 'recruit'], [/application/i, 'apply'], [/packet/i, 'packet']];
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-form], a[href^="mailto:"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    let key = a.dataset.form;
    if (!key) { const s = decodeURIComponent((a.href.split('subject=')[1] || '')); key = (SUBJ.find(([r]) => r.test(s)) || [0, 'general'])[1]; }
    e.preventDefault();
    open(key);
  });
  const q = new URLSearchParams(location.search).get('form');
  if (q && FORMS[q]) open(q);
  window.lliOpenForm = open;
}
