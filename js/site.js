// ---- Settings ---------------------------------------------------------
const CONFIG = {
  rate: 0.17,            // charged on the original advance for each six months
  email: 'info@redwoodfundinggroup.com',
  phone: '(201) 357-4124',
  // Address of a form service that accepts JSON (for example a Formspree form).
  // While empty, forms prepare an email for the visitor to send.
  formEndpoint: ''
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const usd = n => '$' + Math.round(n).toLocaleString('en-US');

// ---- Menu -------------------------------------------------------------
{
  const b = $('#menu'), n = $('#nav');
  if (b) b.onclick = () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; };
}

// ---- Tree-ring calculator ---------------------------------------------
if ($('#rings')) {
  const spans = ['0 to 6 months', '6 to 12 months', '12 to 18 months', '18 to 24 months', '24 to 30 months'];
  const core = 84, step = 27, cx = 250, cy = 250;
  // A slightly uneven closed curve, so the rings look grown and not machined.
  const ring = r => {
    let d = '';
    for (let a = 0; a < 360; a += 4) {
      const t = a * Math.PI / 180, q = r * (1 + .018 * Math.sin(3 * t + 1) + .012 * Math.sin(5 * t + 2.2));
      d += (a ? 'L' : 'M') + (cx + q * Math.cos(t)).toFixed(1) + ' ' + (cy + q * Math.sin(t)).toFixed(1);
    }
    return d + 'Z';
  };
  const draw = () => {
    const amt = +$('#amt').value, n = +$('#per').value, add = amt * CONFIG.rate;
    let s = '';
    for (let i = 5; i > n; i--) s += `<path d="${ring(core + step * i)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" stroke-dasharray="3 7"/>`;
    s += `<path d="${ring(core + step * n + 9)}" fill="#1f0806"/>`;
    for (let i = n; i > 0; i--) {
      s += `<path d="${ring(core + step * i)}" fill="${i % 2 ? '#d98b62' : '#c87650'}"/>`;
      s += `<path d="${ring(core + step * i - 9)}" fill="none" stroke="#7d3520" stroke-opacity=".35"/><path d="${ring(core + step * i - 18)}" fill="none" stroke="#7d3520" stroke-opacity=".2"/>`;
    }
    s += `<path d="${ring(core)}" fill="#f6d9c2"/>`;
    for (let i = 1; i <= n; i++) s += `<text x="${cx}" y="${cy - core - step * i + step / 2 + 5}" text-anchor="middle" font-size="16" fill="#2b0d08">+${usd(add)}</text>`;
    s += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="36" fill="#2b0d08">${usd(amt)}</text><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="17" fill="#5c211a">you receive</text>`;
    $('#rings').innerHTML = s;
    $('#amtOut').textContent = usd(amt); $('#perOut').textContent = spans[n - 1];
    $('#owe').textContent = usd(amt + add * n);
    $('#how').textContent = `${usd(amt)} + ${n} × ${usd(add)}`;
  };
  $('#amt').oninput = $('#per').oninput = draw; draw();
}

// ---- Compare another offer --------------------------------------------
if ($('#cmp')) {
  const run = () => {
    const v = id => Math.max(0, parseFloat($(id).value) || 0);
    const amt = v('#cAmt'), m = Math.min(120, Math.round(v('#cMon'))), r = v('#cRate') / 100, fee = v('#cFee');
    const them = $('#cComp').value === 'yes' ? (amt + fee) * (1 + r) ** m : (amt + fee) * (1 + r * m);
    const us = amt * (1 + CONFIG.rate * Math.max(1, Math.ceil(m / 6))), top = Math.max(us, them, 1);
    $('#usV').textContent = usd(us); $('#themV').textContent = usd(them);
    $('#usB').style.width = us / top * 100 + '%'; $('#themB').style.width = them / top * 100 + '%';
    const d = them - us;
    $('#verdict').textContent = Math.abs(d) < 1 ? 'The two offers cost about the same.' : d > 0 ? `With Redwood you would owe ${usd(d)} less.` : `The other offer would cost ${usd(-d)} less at this point. Our charge is added in six-month steps, so try a few different dates.`;
  };
  $$('#cmp input,#cmp select').forEach(e => e.oninput = run); run();
}

// ---- Forms ------------------------------------------------------------
const label = e => e.dataset.l || $(`label[for="${e.id}"]`)?.firstChild.textContent.trim() || e.name;
const showErr = (box, el, msg) => {
  const id = (el.id || el.name) + '-err', old = document.getElementById(id);
  old?.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby');
  if (msg) { const p = document.createElement('p'); p.className = 'err'; p.id = id; p.textContent = msg; box.append(p); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', id); }
};
function check(root) {
  let first;
  const seen = new Set();
  for (const e of $$('input,select,textarea', root)) {
    if (e.type === 'radio') { if (seen.has(e.name)) continue; seen.add(e.name); }
    const box = e.closest('.fld,fieldset'); if (!box) continue;
    let msg = '';
    if (e.type === 'radio') { if (e.required && !$(`[name="${e.name}"]:checked`, root)) msg = 'Please choose one.'; }
    else if (e.type === 'checkbox') { if (e.required && !e.checked) msg = 'Please tick this box to continue.'; }
    else if (e.required && !e.value.trim()) msg = `Please enter ${label(e).toLowerCase()}.`.replace('zip', 'ZIP');
    else if (e.type === 'email' && e.value && !/^\S+@\S+\.\S+$/.test(e.value.trim())) msg = 'This email address looks incomplete.';
    else if (e.type === 'tel' && e.value && e.value.replace(/\D/g, '').length < 10) msg = 'Please enter a full 10-digit number.';
    showErr(box, e, msg); if (msg) first ??= e;
  }
  first?.focus(); return !first;
}
function answers(form) {
  const out = [];
  for (const e of $$('input,select,textarea', form)) {
    if (e.name === 'website' || e.type === 'checkbox') continue;
    if (e.type === 'radio' && !e.checked) continue;
    if (e.value.trim()) out.push([e.type === 'radio' ? e.closest('fieldset').dataset.l : label(e), e.value.trim()]);
  }
  return out;
}
function dl(el, rows) {
  el.replaceChildren(...rows.flatMap(([k, v]) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return [a, b]; }));
}
async function send(form, subject) {
  if (form.website?.value) return;               // filled only by spam bots
  const rows = answers(form), done = $('#done'), btn = $('[type=submit]', form);
  const text = rows.map(r => r.join(': ')).join('\n');
  const show = (t, p, mail) => {
    form.classList.add('hide'); $('.prog')?.classList.add('hide'); done.classList.remove('hide');
    $('#doneT').textContent = t; $('#doneP').textContent = p; $('#doneMail').classList.toggle('hide', !mail); done.focus();
  };
  if (CONFIG.formEndpoint) {
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: subject, ...Object.fromEntries(rows) }) });
      if (!r.ok) throw 0;
      return show('We have it. Thank you.', `Someone will review your request and reply within 12 to 24 hours. Questions before then? Call ${CONFIG.phone}.`);
    } catch { btn.disabled = false; btn.textContent = 'Try again'; }
  }
  $('#mailto').href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; } catch { $('#copy').textContent = 'Copy the text below'; } };
  $('#doneTxt').textContent = text;
  show('One last step: send the email', `Nothing has been sent yet. Open the ready-made email and press send, or copy your answers and email them to ${CONFIG.email}.`, true);
}
if ($('#apply')) {
  const form = $('#apply'), steps = $$('.step', form); let at = 0;
  const go = (n, focus = true) => {
    at = n; steps.forEach((s, i) => s.classList.toggle('hide', i !== n));
    $$('.prog li').forEach((l, i) => { l.classList.toggle('on', i <= n); i === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
    if (n === 3) dl($('#review'), answers(form));
    if (focus) { $('h2', steps[n]).focus({ preventScroll: true }); $('.prog').scrollIntoView({ block: 'center' }); }
  };
  const lawyer = () => {
    const no = $('[name=lawyer]:checked')?.value === 'No';
    $('#noLaw').classList.toggle('hide', !no); $('[data-next]', steps[0]).disabled = no;
  };
  $$('[name=lawyer]').forEach(r => r.onchange = lawyer);
  $$('[data-next]', form).forEach(b => b.onclick = () => check(steps[at]) && go(at + 1));
  $$('[data-back]', form).forEach(b => b.onclick = () => go(at - 1));
  form.onsubmit = e => { e.preventDefault(); if (at < 3) { $('[data-next]', steps[at]).click(); return; } if (check(steps[3])) send(form, 'Funding application: ' + form.first.value + ' ' + form.last.value); };
  go(0, false);
}
if ($('#attorney')) $('#attorney').onsubmit = e => { e.preventDefault(); if (check(e.target)) send(e.target, 'Attorney request: ' + e.target.firm.value); };
