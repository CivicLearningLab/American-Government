/* Philadelphia 1787: screens, sidebar, messages, announcements, teacher tools. */
{
const H = P87.hub, ST = P87.ST, V = P87.VOTES;
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let S = H.load();
let meId = null; try { meId = sessionStorage.getItem('p1787-me'); } catch (e) {}
const LIVE = H.kind === 'live';
if (LIVE) { meId = null; try { if (H.hasToken() && !H.isTeacher()) meId = localStorage.getItem('cls-me-' + H.room) || null; } catch (e) {} }
const me = () => S.players[meId];
const save = (fn) => { S = H.update(fn); };
const setMe = (id) => { meId = id; try { sessionStorage.setItem('p1787-me', id); if (LIVE) { if (id) localStorage.setItem('cls-me-' + H.room, id); else localStorage.removeItem('cls-me-' + H.room); } } catch (e) {} };

/* ---------- small builders ---------- */
const fig = (k, cls = '') => { const i = P87.IMG[k]; return `<figure class="fig ${cls}"><img src="${i[0]}" alt="${esc(i[1])}"><figcaption>${esc(i[2])} <span class="cr">${esc(i[3])}</span></figcaption></figure>`; };
const quote = (text, who, work, date, img) => `<div class="src${img ? ' withimg' : ''}">${img ? `<img src="${P87.IMG[img][0]}" alt="${esc(P87.IMG[img][1])}">` : ''}<div><div class="srclab">Original source · ${esc(date)}</div><blockquote>“${text}”</blockquote><div class="srcby">${esc(who)}, <i>${esc(work)}</i>, ${esc(date)}</div></div></div>`;
const say = (t) => `<p class="say">${t}</p>`;
/* Teacher video slots. Put the recorded file's address in P87.VIDEOS (data.js) and it plays here. */
const video = (k) => { const v = P87.VIDEOS[k]; return v.src ? `<figure class="vid"><video controls preload="metadata" src="${esc(v.src)}"></video><figcaption>${esc(v.title)}</figcaption></figure>` : `<div class="vid slot"><b>${esc(v.title)}</b><span>${esc(v.plan)}</span></div>`; };
const code = (step, i) => { let h = 7; for (const c of 'p87' + step + '-' + i) h = (h * 131 + c.charCodeAt(0)) >>> 0; return 'P' + String(step).padStart(2, '0') + h.toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(3, 'X').slice(-3); };
const stName = (id) => (ST[id] ? ST[id].name : id);
const pname = (id) => (id === 'npc:washington' ? 'George Washington' : S.players[id] ? S.players[id].name : (S.messages.find((m) => m.from === id) || {}).fn || 'A delegate who left');
const optLabel = (vote, c) => { const o = (V[vote].opts || []).find((x) => x.id === c); return o ? o.label : c; };

/* ---------- floor plan of the Assembly Room ---------- */
const SEAT = { NH: [0, 0], MA: [1, 0], RI: [2, 0], CT: [3, 0], NY: [4, 0], NJ: [0.5, 1], PA: [1.5, 1], DE: [2.5, 1], MD: [3.5, 1], VA: [0.5, 2], NC: [1.5, 2], SC: [2.5, 2], GA: [3.5, 2] };
function floorPlan(opts = {}) {
  const W = 1000, tw = 170, th = 96;
  const pos = (id) => { const [c, r] = SEAT[id]; return [60 + c * 190, 150 + r * 150]; };
  const blocColor = (id) => {
    const ps = Object.values(S.players).filter((p) => p.state === id && p.data.bloc);
    const b = ps.length ? ps[0].data.bloc : (opts.blocs ? P87.BLOCS.find((x) => x.members.includes(id)).id : null);
    return b ? P87.BLOCS.find((x) => x.id === b).color : null;
  };
  let lines = '';
  if (opts.blocs) P87.BLOCS.forEach((b) => {
    const ids = P87.STATES.filter((s) => { const c = blocColor(s.id); return c === b.color; }).map((s) => s.id);
    for (let i = 1; i < ids.length; i++) { const [x1, y1] = pos(ids[i - 1]), [x2, y2] = pos(ids[i]); lines += `<path d="M${x1 + tw / 2} ${y1 + th / 2} Q ${(x1 + x2) / 2 + tw / 2} ${(y1 + y2) / 2 + th / 2 - 60} ${x2 + tw / 2} ${y2 + th / 2}" stroke="${b.color}" stroke-width="5" fill="none" stroke-dasharray="10 7" opacity=".75"/>`; }
  });
  const tables = Object.keys(SEAT).map((id) => {
    const [x, y] = pos(id);
    if (id === 'RI') return `<g><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" class="t-empty"/><text x="${x + tw / 2}" y="${y + 40}" class="t-ab">RI</text><text x="${x + tw / 2}" y="${y + 66}" class="t-nm">stayed home</text></g>`;
    const ps = Object.values(S.players).filter((p) => p.state === id);
    const t = opts.tally ? opts.tally.by[id] : null;
    const fill = blocColor(id) || '';
    const who = ps.length > 2 ? ps.length + ' delegates' + (ps.some((p) => p.id === meId) ? ' ★' : '') : ps.length ? ps.map((p) => p.name + (p.id === meId ? ' ★' : '')).join(', ') : 'Computer: ' + ST[id].delegates[0].split(' ').slice(-1)[0];
    let tag = '';
    if (opts.issue) { const p = ps.find((q) => q.data.rank); if (p) tag = P87.ISSUES.find((i) => i.id === p.data.rank[0]).label; }
    if (t) tag = t === 'absent' ? 'absent' : t === 'divided' ? 'divided' : t === 'waiting' ? 'voting…' : optLabel(opts.vote, t);
    if (!tag && ST[id].late && opts.late && !ps.length) tag = 'arrives in July';
    return `<g class="tb${ps.some((p) => p.id === meId) ? ' mine' : ''}${ps.length ? '' : ' npc'}"><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="10" ${fill ? `style="fill:${fill}"` : ''}/><text x="${x + tw / 2}" y="${y + 32}" class="t-ab">${id}</text><text x="${x + tw / 2}" y="${y + 56}" class="t-nm">${esc(who.length > 22 ? who.slice(0, 21) + '…' : who)}</text>${tag ? `<text x="${x + tw / 2}" y="${y + 80}" class="t-tag">${esc(tag.length > 26 ? tag.slice(0, 25) + '…' : tag)}</text>` : ''}</g>`;
  }).join('');
  const pres = S.game.presiding ? pname(S.game.presiding) : 'President’s chair';
  return `<svg class="plan" viewBox="0 0 ${W} 600" role="img" aria-label="Floor plan of the Assembly Room with a table for each state"><rect x="10" y="10" width="980" height="580" rx="16" class="room"/><rect x="380" y="30" width="240" height="70" rx="8" class="dais"/><text x="500" y="62" class="t-ab small">Presiding officer</text><text x="500" y="86" class="t-nm light">${esc(pres)}</text>${lines}${tables}<text x="500" y="585" class="t-nm">Doors (locked during debate) · Rhode Island’s table stays empty</text></svg>`;
}

function tallyBlock(vote, t) {
  const opts = V[vote].opts || [];
  const max = t.personal ? Math.max(1, t.total) : 12;
  const rows = opts.map((o) => { const n = t.counts[o.id] || 0; return `<div class="bar"><span class="bl">${esc(o.label)}</span><span class="bt"><i style="width:${(n / max) * 100}%"></i></span><b>${n}</b></div>`; }).join('');
  const div = Object.values(t.by).filter((c) => c === 'divided').length, ab = Object.values(t.by).filter((c) => c === 'absent').length;
  if (t.personal) return `<div class="tally">${rows}<p class="note">${t.total} classmates voted as themselves.</p></div>`;
  return `<div class="tally">${rows}<p class="note">${div ? div + ' divided (not counted). ' : ''}${ab ? ab + ' absent. ' : ''}${t.winner ? 'Result: <b>' + esc(optLabel(vote, t.winner)) + '</b>' : '<b>Deadlock.</b> No option has a majority of the states voting.'}</p></div>`;
}

/* Animate other states' votes arriving one by one. */
function liveTally(el, vote, after) {
  save((s) => P87.botsCatchUp(s, vote));
  const t = P87.tally(S, vote);
  const order = P87.STATES.map((s) => s.id);
  const shown = { by: {}, counts: {}, winner: null };
  let i = 0;
  el.innerHTML = `<div class="live"><div class="planwrap"></div><div class="tw"></div></div>`;
  const draw = () => { $('.planwrap', el).innerHTML = floorPlan({ tally: shown, vote }); $('.tw', el).innerHTML = tallyBlock(vote, { by: shown.by, counts: shown.counts, winner: i >= order.length ? t.winner : null }) ; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = () => {
    if (i < order.length) { const id = order[i++]; shown.by[id] = t.by[id]; const c = t.by[id]; if (!['divided', 'absent', 'waiting'].includes(c)) shown.counts[c] = (shown.counts[c] || 0) + 1; draw(); setTimeout(tick, reduce ? 0 : 280); }
    else { draw(); after && after(t); }
  };
  tick();
}

function voteButtons(vote, onPick, opts) {
  const mine = P87.myVote(S, meId, vote);
  return `<div class="opts" data-vote="${vote}">${(opts || V[vote].opts).map((o) => `<button class="opt${mine === o.id ? ' on' : ''}" data-c="${esc(o.id)}"><b>${esc(o.label)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</button>`).join('')}</div>`;
}
function bindVote(el, vote, cb) {
  $$('.opts[data-vote="' + vote + '"] .opt', el).forEach((b) => b.addEventListener('click', () => {
    $$('.opts[data-vote="' + vote + '"] .opt', el).forEach((x) => x.classList.toggle('on', x === b));
    save((s) => P87.castVote(s, meId, vote, b.dataset.c));
    cb && cb(b.dataset.c);
  }));
}
const ELECTORS = `<div class="whybox"><p><b>Why electors?</b> The delegates saw a problem with each simple answer.</p><ul><li><b>Congress picks:</b> the president would owe his job to Congress and could not check it.</li><li><b>The people pick directly:</b> news traveled slowly, and most voters would only know candidates from their own state. Big states would always win.</li><li><b>The compromise, electors:</b> each state gets electors equal to its House seats plus its two senators, so it copies the Great Compromise. Each state legislature decides how its electors are chosen. Together the electors are called the Electoral College.</li></ul></div>`;
// Stable shuffle: the same list always comes out in the same mixed order.
function mix(arr, seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const out = arr.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out;
}
function recap(el, done, qs) {
  let ok = 0;
  el.innerHTML = qs.map((q, n) => `<div class="mc" data-n="${n}"><p class="q">${esc(q[0])}</p><div class="row">${mix(q[1].map((a, i) => [a, i]), q[0]).map(([a, i]) => `<button class="chip" data-i="${i}">${esc(a)}</button>`).join('')}</div><p class="fb"></p></div>`).join('');
  $$('.mc', el).forEach((m) => { const q = qs[m.dataset.n]; let got = false; $$('.chip', m).forEach((b) => b.addEventListener('click', () => {
    if (got) return; const right = +b.dataset.i === q[2]; b.classList.add(right ? 'ok' : 'no');
    $('.fb', m).textContent = right ? q[3] : 'Not quite. Try another.';
    if (right) { got = true; if (++ok === qs.length) done(); }
  })); });
}
function postBox(el, kind, prompt, starters, done, min = 10) {
  const mine = S.posts.find((p) => p.pid === meId && p.kind === kind);
  el.innerHTML = `<label class="lab" for="pb-${kind}">${esc(prompt)}</label><div class="row starters">${starters.map((s) => `<button class="chip">${esc(s)}</button>`).join('')}</div><textarea id="pb-${kind}" maxlength="140" rows="2" placeholder="One sentence, 140 characters at most">${esc(mine ? mine.text : '')}</textarea><div class="row"><span class="note cnt">0/140</span><button class="btn post">${mine ? 'Update' : 'Post'}</button></div><div class="posts"></div>`;
  const ta = $('textarea', el), cnt = $('.cnt', el);
  const upd = () => { cnt.textContent = ta.value.length + '/140'; };
  ta.addEventListener('input', upd); upd();
  $$('.starters .chip', el).forEach((b) => b.addEventListener('click', () => { ta.value = b.textContent + ' '; ta.focus(); upd(); }));
  const list = () => { $('.posts', el).innerHTML = S.posts.filter((p) => p.kind === kind).slice(-8).reverse().map((p) => `<div class="post"><b>${esc(pname(p.pid))}</b> <span class="st">${esc(S.players[p.pid] ? S.players[p.pid].state : '')}</span> ${esc(p.text)}</div>`).join(''); };
  list(); el._list = list;
  if (mine) done();
  $('.post', el).addEventListener('click', () => {
    const t = ta.value.trim(); if (t.length < min) { cnt.textContent = 'Write a little more.'; return; }
    save((s) => { s.posts = s.posts.filter((p) => !(p.pid === meId && p.kind === kind)); s.posts.push({ id: P87.uid(), pid: meId, kind, text: P87.clean(t), at: Date.now() }); });
    $('.post', el).textContent = 'Update'; list(); done();
  });
}
/* Click-to-place board (works with a mouse, a finger or a keyboard; dragging works too). */
function placeBoard(el, items, zoneLabel, onChange, initial = []) {
  const inZone = new Set(initial);
  el.innerHTML = `<div class="board"><div class="pool" aria-label="Choices"></div><div class="zone" aria-label="${esc(zoneLabel)}"><div class="zl">${esc(zoneLabel)}</div><div class="zi"></div></div></div>`;
  const draw = () => {
    const card = (it) => `<button class="tile" draggable="true" data-id="${it.id}">${esc(it.text)}</button>`;
    $('.pool', el).innerHTML = mix(items, zoneLabel).filter((i) => !inZone.has(i.id)).map(card).join('') || '<p class="note">Every card is on the table.</p>';
    $('.zi', el).innerHTML = items.filter((i) => inZone.has(i.id)).map(card).join('') || '<p class="note">Tap or drag cards here.</p>';
    $$('.tile', el).forEach((b) => {
      b.addEventListener('click', () => { inZone.has(b.dataset.id) ? inZone.delete(b.dataset.id) : inZone.add(b.dataset.id); draw(); onChange([...inZone]); });
      b.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', b.dataset.id));
    });
  };
  const z = $('.zone', el), p = $('.pool', el);
  [[z, true], [p, false]].forEach(([n, add]) => { n.addEventListener('dragover', (e) => e.preventDefault()); n.addEventListener('drop', (e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); add ? inZone.add(id) : inZone.delete(id); draw(); onChange([...inZone]); }); });
  draw(); onChange([...inZone]);
}

/* ---------- The Hall: one shared feed of speeches ---------- */
const posLabel = (topic, id) => { const p = P87.FLOOR[topic].pos.find((x) => x.id === id); return p ? p.label : ''; };
const spName = (x) => (S.players[x.pid] ? S.players[x.pid].name : x.fn || 'A delegate');
function speechCard(x, opts = {}) {
  const mine = x.pid === meId; const h = x.hear.includes(meId), o = x.order.includes(meId);
  const reps = (S.speeches || []).filter((r) => r.re === x.id && !r.hidden);
  return `<article class="speech${mine ? ' mine' : ''}" data-id="${x.id}"><div class="sp-h"><span class="av">${esc(x.st || '?')}</span><span><b>${esc(spName(x))}</b>${mine ? ' (you)' : ''}${opts.topic ? `<small> · ${esc(P87.FLOOR[x.topic].label)}</small>` : ''}${x.pos ? `<span class="pos">${esc(posLabel(x.topic, x.pos))}</span>` : ''}</span></div><p class="why">${esc(x.why)}</p><div class="row sp-a">${mine ? `<span class="note">${x.hear.length} agree · ${x.order.length} disagree</span>` : `<button class="chip rx${h ? ' on' : ''}" data-k="hear" title="Agree">Hear, hear! (agree) <b>${x.hear.length}</b></button><button class="chip rx no${o ? ' on' : ''}" data-k="order" title="Disagree">I object (disagree) <b>${x.order.length}</b></button><button class="chip ans">Answer</button>`}</div>${reps.map((r) => `<div class="reply"><b>${esc(spName(r))}</b> <small>${esc(r.st || '')}</small> ${esc(r.why)}</div>`).join('')}<div class="ansbox" hidden><input maxlength="140" placeholder="Answer in one sentence" aria-label="Answer ${esc(spName(x))}"><button class="btn sm go">Answer</button></div></article>`;
}
function bindSpeeches(root, after) {
  $$('.speech', root).forEach((c) => {
    const id = c.dataset.id;
    $$('.rx', c).forEach((b) => b.addEventListener('click', () => { save((s) => P87.react(s, meId, id, b.dataset.k)); after && after(); }));
    const a = $('.ans', c); if (a) a.addEventListener('click', () => { $('.ansbox', c).hidden = false; $('.ansbox input', c).focus(); });
    const g = $('.ansbox .go', c); if (g) g.addEventListener('click', () => { const t = $('.ansbox input', c).value.trim(); if (t.length < 5) return; $('.ansbox', c).hidden = true; document.activeElement.blur(); const sp = S.speeches.find((x) => x.id === id); save((s) => P87.speak(s, meId, sp.topic, null, t, id)); after && after(); });
  });
}
/* Rise to speak: position + reason, then react to at least two classmates. */
function speakBox(el, topic, done) {
  const F = P87.FLOOR[topic];
  save((s) => { const bots = Object.values(s.players).filter((p) => p.bot); bots.slice(0, Math.min(5, bots.length)).forEach((b) => P87.botSpeak(s, b, topic)); });
  const mineSp = () => (S.speeches || []).find((x) => x.pid === meId && x.topic === topic && !x.re);
  let pos = mineSp() ? mineSp().pos : null;
  el.innerHTML = `<div class="rise"><p class="lab">Rise to speak · ${esc(F.label)}</p><p class="q big">${esc(F.q)}</p><p class="lab">Your position</p><div class="row rpos">${F.pos.map((p) => `<button class="chip${pos === p.id ? ' on' : ''}" data-p="${p.id}">${esc(p.label)}</button>`).join('')}</div><label class="lab" for="why-${topic}">Your reason</label><textarea id="why-${topic}" maxlength="140" rows="2" placeholder="Because…">${esc(mineSp() ? mineSp().why : 'Because ')}</textarea><div class="row"><button class="btn rs">${mineSp() ? 'Speak again' : 'Rise and speak'}</button><span class="note rnote"></span></div></div><h3>In the Hall</h3><p class="note">React to at least two classmates. Cheer the arguments that are strong, even when you disagree with them.</p><div class="sfeed"></div>`;
  const check = () => { const me1 = mineSp(); const reacted = (S.speeches || []).filter((x) => x.topic === topic && x.pid !== meId && (x.hear.includes(meId) || x.order.includes(meId))).length; const others = (S.speeches || []).filter((x) => x.topic === topic && x.pid !== meId && !x.re).length;
    $('.rnote', el).textContent = me1 ? `Spoken. Reactions given: ${Math.min(reacted, 2)} of 2.` : ''; if (me1 && reacted >= Math.min(2, others)) done(); };
  const list = () => { const sps = (S.speeches || []).filter((x) => x.topic === topic && !x.re && !x.hidden).sort((x, y) => y.hear.length - x.hear.length || y.at - x.at); $('.sfeed', el).innerHTML = sps.map((x) => speechCard(x)).join('') || '<p class="note">Nobody has spoken yet. Be the first.</p>'; bindSpeeches($('.sfeed', el), () => { list(); check(); }); };
  $$('.rpos .chip', el).forEach((b) => b.addEventListener('click', () => { pos = b.dataset.p; $$('.rpos .chip', el).forEach((x) => x.classList.toggle('on', x === b)); }));
  $('.rs', el).addEventListener('click', () => { const t = $('textarea', el).value.trim(); if (!pos) return ($('.rnote', el).textContent = 'Choose a position first.'); if (t.length < 15) return ($('.rnote', el).textContent = 'Give a reason in a sentence.'); save((s) => { P87.speak(s, meId, topic, pos, t); P87.event(s, 'speech', me().name + ' (' + me().state + ') rises to speak: ' + posLabel(topic, pos) + '.'); }); $('.rs', el).textContent = 'Speak again'; list(); check(); });
  list(); check();
  el._live = () => { if (!el.contains(document.activeElement) || document.activeElement.tagName === 'BUTTON') { list(); } check(); };
}

function sealsView(p) {
  const st = P87.sealStatus(S, p);
  return `<div class="seals">${st.map((s) => `<div class="sealc${s.earned ? ' got' : ''}"><div class="wx">${s.earned ? '✓' : s.n + '/' + s.of}</div><b>${esc(s.name)}</b><small>${esc(s.need)} · ${s.pts} points</small>${s.earned ? '<span class="lk got">Earned</span>' : '<span class="lk">Not yet</span>'}</div>`).join('')}</div>`;
}

/* ---------- the 12 steps ---------- */
const STEPS = [
  { n: 1, t: 'Arrive in Philadelphia', l: 'Lesson 10', screens: [
    { t: 'The doors close', r(el, done) {
      el.innerHTML = `${video('intro')}<div class="hero">${fig('indhall')}<div>${say('It is May 1787. Delegates from twelve states are arriving at the Pennsylvania State House in Philadelphia. Congress asked them to fix the Articles of Confederation. Many of them have bigger plans.')}<p>You are one of those delegates. For the next two weeks this class <b>is</b> the Convention. You will vote for your state, make deals, and decide whether to sign what you build.</p><p class="note">Rhode Island never sent anyone, so its table stays empty. Computer delegates sit at any table without a student, and they vote the way their state really voted in 1787.</p></div></div>`;
      done();
    } },
    { t: 'Your timeline', r(el, done) {
      const rows = STEPS.map((s) => `<tr><td><b>${s.n}</b></td><td>${esc(s.t)}</td><td>${esc(s.l)}</td><td>${wday(openT(s.n))}</td><td>${nextWin(s.n) ? 'When step ' + nextWin(s.n) + ' opens (' + wday(closeT(s.n)) + ')' : 'When the game ends (' + wday(closeT(s.n)) + ')'}</td></tr>`).join('');
      el.innerHTML = `${say('The whole Convention moves together. You sign in every other day, on class days. Each time, two steps open together, and they close when the next pair opens.')}<div class="rule"><b>The rule:</b> finish both steps before the next pair opens. After a step closes, you can still read it, but your votes, speeches and choices no longer count, and you lose the seals that step would have earned.</div><div class="scroll"><table class="tl"><thead><tr><th>Step</th><th>What happens</th><th>Lesson</th><th>Opens</th><th>Closes</th></tr></thead><tbody>${rows}</tbody></table></div><p class="note">The bar on the left counts down to when each step opens and closes.</p>`;
      done();
    } },
    { t: 'Draw your state', r(el, done) {
      const draw = () => {
        const p = me(); const s = ST[p.state];
        el.querySelector('.card-out').innerHTML = `<div class="statecard"><div class="seal">${s.id}</div><div><h3>${esc(s.name)}</h3><p>${s.size === 'large' ? 'A large state' : s.size === 'small' ? 'A small state' : 'A middle-sized state'} in the ${s.region}. Population in 1790: <b>${s.pop.toLocaleString()}</b>.</p><p class="note">Delegates who really came: ${esc(s.delegates.join(', '))}.${s.late ? ' They arrived late, in July.' : ''}</p></div></div>`;
        done();
      };
      el.innerHTML = `${say('Every delegate speaks for a state, not for themselves. Draw your state. Large states get a second delegate when the class is big enough.')}<div class="deck">${P87.STATES.map((s) => `<span class="mini">${s.id}</span>`).join('')}</div><button class="btn big drawbtn">Draw a state</button><div class="card-out"></div>`;
      if (me().state) { $('.drawbtn', el).remove(); draw(); return; }
      $('.drawbtn', el).addEventListener('click', (e) => {
        e.target.disabled = true; const minis = $$('.mini', el); let k = 0;
        const iv = setInterval(() => { minis.forEach((m, i) => m.classList.toggle('hot', i === k % minis.length)); k++; }, 70);
        setTimeout(() => { clearInterval(iv); save((s) => { s.players[meId].state = P87.drawState(s); s.players[meId].data.bloc = P87.BLOCS.find((b) => b.members.includes(s.players[meId].state)).id; P87.event(s, 'join', s.players[meId].name + ' takes a seat for ' + stName(s.players[meId].state) + '.'); }); minis.forEach((m) => m.classList.toggle('hot', m.textContent === me().state)); e.target.remove(); draw(); }, 1300);
      });
    } },
    { t: 'Meet your people', r(el, done) {
      const s = ST[me().state]; const icons = ['Merchant', 'Farmer', 'Frontier', 'Enslaved people'];
      el.innerHTML = `${say(`Your legislature sent you to speak for the people of ${esc(s.name)}. Tap each card to meet them.`)}<div class="flips">${s.people.map((p, i) => `<button class="flip" data-i="${i}"><span class="fr">${icons[i]}</span><span class="bk">${esc(p)}</span></button>`).join('')}</div><p class="note">The census of 1790 counted ${s.enslaved.toLocaleString()} enslaved people in ${esc(s.name)}. Keep them in mind when the Convention decides who counts.</p>`;
      const seen = new Set();
      $$('.flip', el).forEach((b) => b.addEventListener('click', () => { b.classList.add('open'); seen.add(b.dataset.i); if (seen.size === 4) done(); }));
    } },
    { t: 'Your sealed orders', r(el, done) {
      const s = ST[me().state];
      el.innerHTML = `${say('Before you left home, your state legislature gave you instructions. Keep them secret. Each goal that ends up in the final Constitution earns your state a victory point.')}<button class="wax" aria-label="Break the seal">Break the seal</button><div class="letter" hidden><p class="lab">From the Legislature of ${esc(s.name)}</p>${s.goals.map((g) => { const G = P87.GOALS[g]; return `<p class="goal${G.sensitive ? ' sens' : ''}">${esc(G.text)}${G.sensitive ? '<span>Your legislature’s 1787 instruction. You play it as history, and it earns no points.</span>' : ''}</p>`; }).join('')}</div>`;
      const open = () => { $('.wax', el).remove(); $('.letter', el).hidden = false; save((x) => (x.players[meId].data.opened = true)); done(); };
      if (me().data.opened) open(); else $('.wax', el).addEventListener('click', open);
    } },
    { t: 'The room fills', r(el, done) {
      el.innerHTML = `${say('This is the Assembly Room. Watch the tables fill as your classmates take their seats.')}<div class="planwrap">${floorPlan({ late: true })}</div>${fig('assembly', 'small')}`;
      el._live = () => { $('.planwrap', el).innerHTML = floorPlan({ late: true }); };
      done();
    } }
  ] },
  { n: 2, t: 'State briefing', l: 'Lesson 11 (Home)', screens: [
    { t: 'Quick recap', r(el, done) { recap(el, done, [['Where does the Convention meet?', ['Faneuil Hall in Boston', 'The State House in Philadelphia', 'Federal Hall in New York'], 1, 'Right. Today we call it Independence Hall.'], ['Which state sent no delegates?', ['Delaware', 'Georgia', 'Rhode Island'], 2, 'Right. Rhode Island stayed home.']]); } },
    { t: 'Rank the issues', r(el, done) {
      const rank = me().data.rank || P87.ISSUES.map((i) => i.id);
      el.innerHTML = `${say('Six big questions will come up this summer. Rank them for your state, most important first. Use your secret goals as a guide.')}<ol class="rank"></ol><button class="btn lock">Lock my ranking</button>`;
      let moved = null;
      const draw = () => {
        $('.rank', el).innerHTML = rank.map((id, i) => { const it = P87.ISSUES.find((x) => x.id === id); return `<li class="${id === moved ? 'moved' : ''}"><span class="rn">${i + 1}</span><span class="rt"><b>${esc(it.label)}</b><small>${esc(it.blurb)}</small></span><span class="mv"><button class="chip up" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(it.label)} up">↑</button><button class="chip dn" data-i="${i}" ${i === rank.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(it.label)} down">↓</button></span></li>`; }).join('');
        const mv = (i, j) => { moved = rank[i]; [rank[i], rank[j]] = [rank[j], rank[i]]; draw(); const b = $(`.rank li:nth-child(${j + 1}) .${j < i ? 'up' : 'dn'}`, el); (b && !b.disabled ? b : $(`.rank li:nth-child(${j + 1}) button:not([disabled])`, el)).focus(); };
        $$('.up', el).forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; if (i > 0) mv(i, i - 1); }));
        $$('.dn', el).forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; if (i < rank.length - 1) mv(i, i + 1); }));
      };
      draw();
      $('.lock', el).addEventListener('click', () => { save((s) => (s.players[meId].data.rank = rank.slice())); $('.lock', el).textContent = 'Locked. You can still change it.'; done(); });
      if (me().data.rank) done();
    } },
    { t: 'Rise to speak', r(el, done) {
      const top = P87.ISSUES.find((i) => i.id === (me().data.rank || ['rep'])[0]);
      el.innerHTML = `${say(`Your top issue is <b>${esc(top.label)}</b>. Every delegate opens the Convention with a short speech in the Hall. Say what your state needs and why, then react to your classmates.`)}<div class="pb"></div>`;
      speakBox($('.pb', el), 'pitch', done); el._live = $('.pb', el)._live;
    } },
    { t: 'Around the room', r(el, done) { el.innerHTML = `${say('Each table now shows its top issue.')}<div class="planwrap">${floorPlan({ issue: true, late: true })}</div>`; el._live = () => { $('.planwrap', el).innerHTML = floorPlan({ issue: true, late: true }); }; done(); } }
  ] },
  { n: 3, t: 'Presiding officer and blocs', l: 'Lesson 12', screens: [
    { t: 'Elect a president of the Convention', r(el, done) {
      const cands = [{ id: 'npc:washington', label: 'George Washington', sub: 'Virginia (computer delegate)' }].concat(Object.values(S.players).map((p) => ({ id: p.id, label: p.name + (p.id === meId ? ' (you)' : ''), sub: stName(p.state) })));
      el.innerHTML = `<div class="hero">${fig('washington', 'small')}<div>${say('First, the Convention needs a presiding officer. The winner holds the gavel, calls the votes and breaks ties on procedure. In 1787 the delegates chose George Washington without opposition. This is a secret ballot.')}</div></div>${voteButtons('presiding', null, cands)}<div class="res"></div>`;
      const show = () => {
        save((s) => P87.botsCatchUp(s, 'presiding'));
        const c = {}; S.votes.filter((v) => v.v === 'presiding').forEach((v) => (c[v.c] = (c[v.c] || 0) + 1));
        const npcTables = P87.STATES.filter((s) => !Object.values(S.players).some((p) => p.state === s.id)).length;
        c['npc:washington'] = (c['npc:washington'] || 0) + npcTables;
        const win = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
        save((s) => { if (s.game.presiding !== win) { s.game.presiding = win; P87.event(s, 'result', pname(win) + ' is elected presiding officer.'); } });
        $('.res', el).innerHTML = `<div class="tally">${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="bar"><span class="bl">${esc(pname(k))}</span><span class="bt"><i style="width:${Math.min(100, n * 6)}%"></i></span><b>${n}</b></div>`).join('')}<p class="note">Computer delegates (one per empty table) all voted for Washington.</p><p><b>${esc(pname(win))}</b> holds the gavel.${win === meId ? ' You can post one announcement per debate from the sidebar.' : ''}</p></div>`;
        done();
      };
      bindVote(el, 'presiding', show);
      if (P87.myVote(S, meId, 'presiding')) show();
    } },
    { t: 'Your bloc', r(el, done) {
      const mine = ST[me().state];
      const myB = P87.BLOCS.find((b) => b.members.includes(mine.id));
      save((s) => Object.values(s.players).forEach((p) => { if (p.state) p.data.bloc = P87.BLOCS.find((b) => b.members.includes(p.state)).id; }));
      el.innerHTML = `${say(`The first big fight is large states against small states, so every state starts in one of two blocs. ${esc(mine.name)} is in the <b>${esc(myB.name.toLowerCase())}</b>. Your bloc’s color shows on the floor plan and beside your speeches.`)}<div class="two">${P87.BLOCS.map((b) => `<div class="side${b.id === myB.id ? ' mineb' : ''}" style="--bc:${b.color}"><h3>${esc(b.name)}${b.id === myB.id ? ' (yours)' : ''}</h3><p><b>${esc(b.pitch)}</b></p><ul>${b.wants.map((w) => `<li>${esc(w)}</li>`).join('')}</ul><p class="note">${b.members.map((id) => esc(ST[id].name)).join(', ')}</p></div>`).join('')}</div><div class="planwrap">${floorPlan({ blocs: true })}</div>`;
      el._live = () => { $('.planwrap', el).innerHTML = floorPlan({ blocs: true }); };
      done();
    } }
  ] },
  { n: 4, t: 'Two plans', l: 'Lesson 13 (Home)', screens: [
    { t: 'Quick recap', r(el, done) { recap(el, done, [['Who holds the gavel at our Convention?', [pname(S.game.presiding || 'npc:washington'), 'Rhode Island', 'The King'], 0, 'Right. The presiding officer calls the votes.'], ['What were the two blocs fighting about first?', ['Taxes on tea', 'How states are represented', 'Where to build the capital'], 1, 'Right. Large states and small states disagree about representation.']]); } },
    { t: 'The Virginia Plan', r(el, done) {
      el.innerHTML = `${say('On May 29, Virginia’s delegates opened with a plan James Madison had worked on for months. It started politely, then proposed something new: votes in the national legislature based on population or wealth.')}${quote('Resolved that the Articles of Confederation ought to be so corrected & enlarged as to accomplish the objects proposed by their institution; namely, common defence, security of liberty and general welfare.', 'Edmund Randolph, presenting Madison’s plan', 'The Virginia Plan, Resolution 1', 'May 29, 1787', 'madison')}${quote('Resolved therefore that the rights of suffrage in the National Legislature ought to be proportioned to the Quotas of contribution, or to the number of free inhabitants.', 'Edmund Randolph, presenting Madison’s plan', 'The Virginia Plan, Resolution 2', 'May 29, 1787', 'madison')}<p class="note">“Rights of suffrage” means votes. “Proportioned to the number of free inhabitants” means more people, more votes.</p>`;
      done();
    } },
    { t: 'The New Jersey Plan', r(el, done) {
      el.innerHTML = `${say('On June 15, the small states answered. Their plan kept the Congress of the Articles, where every state had one vote, and gave it new powers to tax and regulate trade.')}<div class="hero">${fig('articles', 'small')}<div>${quote('Resolved that the articles of Confederation ought to be so revised, corrected & enlarged, as to render the federal Constitution adequate to the exigencies of Government, & the preservation of the Union.', 'The New Jersey delegation', 'The New Jersey Plan, Resolution 1', 'June 15, 1787')}<p class="note">“Exigencies” means urgent needs. This plan repairs the Articles instead of replacing them.</p></div></div>`;
      done();
    } },
    { t: 'Choose and argue', r(el, done) {
      el.innerHTML = `${say('Two things to do on this screen.')}<h3 class="todo"><span>1</span> Vote: click the plan your state backs</h3>${voteButtons('plan')}<div class="res"></div><h3 class="todo"><span>2</span> Rise to speak for your plan in the Hall</h3><div class="pb"></div>`;
      let voted = !!P87.myVote(S, meId, 'plan'), posted = false;
      const fin = () => { if (voted && posted) { const t = P87.tally(S, 'plan'); $('.res', el).innerHTML = `<h3>Plan scoreboard</h3><div class="planwrap">${floorPlan({ tally: t, vote: 'plan' })}</div>${tallyBlock('plan', t)}<p class="real">${esc(V.plan.real)}</p>`; done(); } };
      if (voted) $$('.todo', el)[0].classList.add('did');
      bindVote(el, 'plan', () => { voted = true; $$('.todo', el)[0].classList.add('did'); save((s) => P87.botsCatchUp(s, 'plan')); fin(); });
      speakBox($('.pb', el), 'plan', () => { posted = true; $$('.todo', el)[1].classList.add('did'); fin(); }); el._live = $('.pb', el)._live;
    } }
  ] },
  { n: 5, t: 'Debate 1: Representation', l: 'Lesson 14', screens: [
    { t: 'The doors are locked', r(el, done) {
      announceOnce('d1', 'The doors are locked. Debate begins.');
      el.innerHTML = `${say('The hottest fight of the summer. Should big states get more votes in Congress, or should every state be equal? Read both sides, then rise to speak before the vote.')}<div class="two"><div class="side" style="--bc:${P87.BLOCS[0].color}"><h3>The large states say</h3><p>Congress makes laws for people, not for states. If Virginia has ten times as many people as Delaware, Virginians should not have one-tenth the voice.</p></div><div class="side" style="--bc:${P87.BLOCS[1].color}"><h3>The small states say</h3><p>States joined the Union as equals. If votes follow population, three or four big states could outvote everyone else on every question.</p></div></div><div class="pb"></div>`;
      speakBox($('.pb', el), 'rep', done); el._live = $('.pb', el)._live;
    } },
    { t: 'Vote: the Senate', r(el, done) {
      el.innerHTML = `${say('Everyone agrees the House will be based on population. The fight is over the Senate. Cast your state’s vote. One state, one vote.')}${voteButtons('senate')}<div class="res"></div>`;
      const show = () => liveTally($('.res', el), 'senate', (t) => { $('.res', el).insertAdjacentHTML('beforeend', `<p class="real">${t.winner ? 'The vote passed, but the losing side threatens to walk out. The Convention sends the question to a Grand Committee anyway.' : '<b>Deadlock.</b> The Convention sends the question to a Grand Committee, one delegate from each bloc.'}</p><p class="real">${esc(V.senate.real)}</p>`); done(); });
      bindVote(el, 'senate', show);
      if (P87.myVote(S, meId, 'senate')) show();
    } },
    { t: 'The Grand Committee', r(el, done) {
      el.innerHTML = `${say('You represent your bloc on the Grand Committee. Put terms on the compromise table until both sides accept. Watch the two meters.')}${quote('the proportion of suffrage in the 1st branch should be according to the respective numbers of free inhabitants; and that in the second branch or Senate, each State should have one vote and no more.', 'Roger Sherman of Connecticut', 'Records of the Federal Convention (Madison’s notes)', 'June 11, 1787', 'sherman')}<div class="meters"><div><span>Large states</span><span class="m"><i class="mL"></i></span><b class="vL"></b></div><div><span>Small states</span><span class="m"><i class="mS"></i></span><b class="vS"></b></div></div><div class="pboard"></div><p class="real st"></p>`;
      placeBoard($('.pboard', el), P87.TERMS, 'Compromise table', (ids) => {
        const L = ids.reduce((n, id) => n + P87.TERMS.find((t) => t.id === id).L, 0), Sm = ids.reduce((n, id) => n + P87.TERMS.find((t) => t.id === id).S, 0);
        const pct = (v) => Math.max(0, Math.min(100, (v / 5) * 100));
        $('.mL', el).style.width = pct(L) + '%'; $('.mS', el).style.width = pct(Sm) + '%';
        $('.vL', el).textContent = L >= 4 ? 'Accepts' : 'Not yet'; $('.vS', el).textContent = Sm >= 2 ? 'Accepts' : 'Not yet';
        const ok = L >= 4 && Sm >= 2;
        $('.st', el).innerHTML = ok ? '<b>Both sides accept.</b> The real committee reported almost exactly this on July 5: House seats by population, one for every 40,000 people, tax bills starting in the House, and an equal vote for each state in the Senate.' : '';
        if (ok) { save((s) => { s.players[meId].data.termsAccepted = ids; }); done(); }
      }, me().data.termsAccepted || []);
    } },
    { t: 'Vote: the Great Compromise', r(el, done) {
      el.innerHTML = `${say('The committee’s report comes to the floor. Review what it says, then accept it or reject it.')}<h3>The Great Compromise</h3><p>Also called the Connecticut Compromise, after Roger Sherman and Oliver Ellsworth of Connecticut. It gave each side one house of Congress.</p><div class="two"><div class="side" style="--bc:${P87.BLOCS[0].color}"><h3>The House of Representatives</h3><p><b>Win for the large states</b></p><ul><li>Seats based on each state’s population</li><li>One member for every 40,000 people (lowered to 30,000 on the last day of the Convention)</li><li>Members elected directly by the people</li><li>Every bill to raise taxes or spend money must start here</li></ul></div><div class="side" style="--bc:${P87.BLOCS[1].color}"><h3>The Senate</h3><p><b>Win for the small states</b></p><ul><li>Every state gets an equal vote, no matter its size</li><li>Senators chosen by their state legislatures, which gave state governments a direct voice in Congress</li><li>A law must pass both houses, so neither side can win alone</li></ul></div></div><p class="note">The plan also counted three-fifths of enslaved people when dividing House seats. You will look closely at that in Step 7.</p><h3>Your vote: accept or reject it</h3>${voteButtons('compromise')}<div class="res"></div>`;
      const show = () => liveTally($('.res', el), 'compromise', (t) => { $('.res', el).insertAdjacentHTML('beforeend', `<p class="real">${esc(V.compromise.real)}</p>`); save((s) => announceOnce('c1', t.winner === 'yes' ? 'The Great Compromise passes.' : 'The compromise fails. The large and small states are still deadlocked.', s)); done(); });
      bindVote(el, 'compromise', show);
      if (P87.myVote(S, meId, 'compromise')) show();
    } }
  ] },
  { n: 6, t: 'Debate 2: The executive', l: 'Lesson 15 (Sat)', screens: [
    { t: 'Who carries out the laws?', r(el, done) {
      el.innerHTML = `<div class="hero">${fig('washington', 'small')}<div>${say('Under the Articles there was no executive at all. Now the delegates must design one. They had just fought a war against a king, so they were careful. Everyone in the room also knew who would probably be first: George Washington, sitting in the presiding chair.')}<p>James Wilson of Pennsylvania wanted one person, for energy and responsibility. Edmund Randolph of Virginia called a single executive “the foetus of monarchy.”</p></div></div>`;
      done();
    } },
    { t: 'Rise to speak: one or three?', r(el, done) { el.innerHTML = `${say('Before you vote, tell the Convention who should carry out the laws, and why.')}<div class="pb"></div>`; speakBox($('.pb', el), 'exec', done); el._live = $('.pb', el)._live; } },
    { t: 'Draw the blueprint', r(el, done) {
      const qs = ['exec_one', 'exec_term', 'exec_choose', 'exec_veto'];
      el.innerHTML = `${say('Vote on four questions. The blueprint fills in as you decide. Results count once every state has voted.')}<div class="bp"><div class="bpq">${qs.map((q) => `<div class="q1"><p class="q">${esc(V[q].q)}</p>${q === 'exec_choose' ? ELECTORS : ''}${voteButtons(q)}</div>`).join('')}</div><div class="bpd"></div></div><div class="res"></div>`;
      const draw = () => {
        const v = (q) => P87.myVote(S, meId, q);
        $('.bpd', el).innerHTML = `<div class="blueprint"><p class="bph">The executive, as you drew it</p>${qs.map((q) => `<div class="bpl"><span>${esc(V[q].short)}</span><b>${v(q) ? esc(optLabel(q, v(q))) : '…'}</b></div>`).join('')}</div>`;
        if (qs.every(v)) {
          save((s) => qs.forEach((q) => P87.botsCatchUp(s, q)));
          $('.res', el).innerHTML = `<h3>How the Convention voted</h3>${qs.map((q) => { const t = P87.tally(S, q); return `<div class="q2"><p class="q">${esc(V[q].q)}</p>${tallyBlock(q, t)}<p class="real">${esc(V[q].real)}</p></div>`; }).join('')}`;
          done();
        }
      };
      qs.forEach((q) => bindVote(el, q, draw)); draw();
    } }
  ] },
  { n: 7, t: 'Debate 3: Counting people and the slave trade', l: 'Lesson 16', screens: [
    { t: 'The hardest debate', r(el, done) {
      el.innerHTML = `${say('This debate was about human beings held as property. For this one debate, set your state aside: you will vote as yourself, then see what the real Convention decided and why. Two delegates in the room spoke sharply against slavery, though neither got what he wanted.')}${quote('He never would concur in upholding domestic slavery. It was a nefarious institution. It was the curse of heaven on the States where it prevailed.', 'Gouverneur Morris of Pennsylvania', 'Records of the Federal Convention (Madison’s notes)', 'August 8, 1787', 'morris')}${quote('Every master of slaves is born a petty tyrant.', 'George Mason of Virginia', 'Records of the Federal Convention (Madison’s notes)', 'August 22, 1787', 'mason')}<p class="note">Mason himself held more than a hundred people in slavery when he said this.</p>`;
      done();
    } },
    { t: 'Follow the power', r(el, done) {
      const R = 33000, rule = { full: 1, '35': 0.6, none: 0 };
      const seats = (s, k) => Math.floor((s.pop - s.enslaved + s.enslaved * rule[k]) / R);
      const tot = (k, reg) => P87.STATES.filter((s) => s.region === reg).reduce((n, s) => n + seats(s, k), 0);
      const gain = P87.STATES.map((s) => [s, seats(s, '35') - seats(s, 'none')]).sort((x, y) => y[1] - x[1]);
      const southGain = tot('35', 'South') - tot('none', 'South');
      let k = '35';
      el.innerHTML = `${say('Before anyone votes, follow the power. Using the 1790 census and one House seat for every 33,000 people, see how each rule changes the House. Enslaved people could not vote under any of these rules. The only question was who got their seats.')}<div class="whybox"><p><b>Why the count mattered</b></p><ul><li><b>Counting enslaved people</b>, who could not vote, gave the slaveholding states more House seats and more electoral votes. That meant more power in Congress to protect slavery and to keep the slave trade going longer into the future.</li><li><b>Not counting them</b> would have given the Southern states less power in Congress. With fewer votes to protect it, slavery could have been limited and ended sooner.</li><li>That is why the delegates who held slaves wanted enslaved people counted, and many who opposed slavery wanted them left out.</li></ul></div><div class="row calc">${[['full', 'Count fully'], ['35', 'Three of every five'], ['none', 'Not at all']].map(([id, l]) => `<button class="chip${id === k ? ' on' : ''}" data-k="${id}">${l}</button>`).join('')}</div><div class="calcout"></div><div class="mc q1"><p class="q">Compared with not counting them at all, how many extra House seats did three-fifths give the Southern states?</p><div class="row">${[southGain + 7, southGain - 6, southGain].map((n) => `<button class="chip" data-v="${n}">${n}</button>`).join('')}</div><p class="fb"></p></div><div class="mc q2"><p class="q">Which state gained the most seats from the three-fifths rule?</p><div class="row">${[ST.MA, ST.PA, gain[0][0]].map((s) => `<button class="chip" data-v="${s.id}">${esc(s.name)}</button>`).join('')}</div><p class="fb"></p></div>`;
      const draw = () => {
        const rows = P87.STATES.map((s) => `<div class="bar"><span class="bl">${esc(s.name)}</span><span class="bt"><i style="width:${(seats(s, k) / 26) * 100}%;background:${s.region === 'South' ? 'var(--wax)' : 'var(--baize2)'}"></i></span><b>${seats(s, k)}</b></div>`).join('');
        $('.calcout', el).innerHTML = `<div class="tally">${rows}</div><p class="real"><b>North ${tot(k, 'North')} seats · South ${tot(k, 'South')} seats.</b> Southern states are shown in red.</p>`;
      };
      $$('.calc .chip', el).forEach((b) => b.addEventListener('click', () => { k = b.dataset.k; $$('.calc .chip', el).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
      let got = 0;
      [['.q1', String(southGain), `Right. Three-fifths added ${southGain} Southern seats, and the same number of electoral votes for president.`], ['.q2', gain[0][0].id, `Right. ${gain[0][0].name} gained ${gain[0][1]} seats.`]].forEach(([sel, ans, ok]) => { let done1 = false; $$(sel + ' .chip', el).forEach((b) => b.addEventListener('click', () => { if (done1) return; const r = b.dataset.v === ans; b.classList.add(r ? 'ok' : 'no'); $(sel + ' .fb', el).textContent = r ? ok : 'Not quite. Use the buttons above to compare.'; if (r) { done1 = true; if (++got === 2) done(); } })); });
      draw();
    } },
    { t: 'Vote as yourself: who counts', r(el, done) {
      el.innerHTML = `${say('House seats will be based on population. Some states want enslaved people counted, which gives those states more seats while denying the same people any rights. Vote as yourself, not your state. The class result is revealed after the next screens.')}${voteButtons('count')}<p class="note fb"></p>`;
      bindVote(el, 'count', () => { $('.fb', el).textContent = 'Vote recorded. The tally stays sealed for now.'; done(); });
      if (P87.myVote(S, meId, 'count')) done();
    } },
    { t: 'Vote as yourself: the slave trade', r(el, done) {
      el.innerHTML = `${say('Should Congress be able to ban ships from bringing enslaved Africans into the country? Vote as yourself. In 1787, South Carolina and Georgia threatened to leave the Union if Congress could.')}<div class="whybox"><p><b>The hard choice the delegates faced</b></p><ul><li><b>Give the Southern states some of what they want, and form a nation.</b> A national Congress would then exist with the power to ban the slave trade at some point in the future.</li><li><b>Refuse, and the Union may never form.</b> Without a nation, there would be no Congress strong enough to ban the slave trade at all. Each state would decide for itself, and the trade could go on with no end in sight.</li><li>Many delegates who hated the slave trade accepted a delay because they believed a nation was the only way to end it.</li></ul></div>${voteButtons('trade')}<p class="note fb"></p>`;
      bindVote(el, 'trade', () => { $('.fb', el).textContent = 'Vote recorded.'; done(); });
      if (P87.myVote(S, meId, 'trade')) done();
    } },
    { t: 'Voices outside the room', r(el, done) {
      el.innerHTML = `${say('No enslaved person and no free Black American had a seat in the Assembly Room. But they were speaking, writing and petitioning for freedom in these same years.')}${quote('in every human Breast, God has implanted a Principle, which we call Love of Freedom; it is impatient of Oppression, and pants for Deliverance.', 'Phillis Wheatley, poet, who had been enslaved in Boston', 'Letter to the Reverend Samson Occom', 'February 11, 1774', 'wheatley')}<div class="hero">${fig('medallion', 'small')}<div><p>In 1787, while the Convention met, an antislavery society in England adopted this image and the question around it: “Am I not a man and a brother?” Copies spread across Britain and America. Benjamin Franklin, a Pennsylvania delegate, received some the next year as president of Pennsylvania’s abolition society.</p></div></div><button class="btn ack">I have read these</button>`;
      $('.ack', el).addEventListener('click', done);
    } },
    { t: 'The result, and what came later', r(el, done) {
      save((s) => { P87.botsCatchUp(s, 'count'); P87.botsCatchUp(s, 'trade'); });
      el.innerHTML = `<div class="two"><div><h3>${esc(V.count.q)}</h3><p class="lab">How our class voted</p>${tallyBlock('count', P87.tally(S, 'count'))}<p class="lab">What 1787 decided</p><p class="real">${esc(V.count.real)}</p></div><div><h3>${esc(V.trade.q)}</h3><p class="lab">How our class voted</p>${tallyBlock('trade', P87.tally(S, 'trade'))}<p class="lab">What 1787 decided</p><p class="real">${esc(V.trade.real)}</p></div></div><div class="debrief"><h3>Why the Convention decided this way</h3><p>Many delegates said slavery was wrong, yet they agreed to protect it. South Carolina and Georgia said they would not join a Union that could end the slave trade or refuse to count enslaved people. Most delegates decided a Union with slavery was better than no Union. The price was paid by the people still held in slavery.</p></div><div class="debrief"><h3>Working to end it from the start</h3>${quote('As nations can not be rewarded or punished in the next world they must be in this. By an inevitable chain of causes & effects providence punishes national sins, by national calamities.', 'George Mason of Virginia, speaking against the slave trade', 'Records of the Federal Convention (Madison’s notes)', 'August 22, 1787', 'mason')}<p>Mason called the slave trade a sin the whole nation would answer for. He was not alone. Even as the Constitution was written, Americans were working to end slavery:</p><ul><li>Pennsylvania (1780) and Massachusetts (1783) had already begun ending slavery inside their borders.</li><li>The same summer, in July 1787, Congress banned slavery in the Northwest Territory, the land that became Ohio, Indiana, Illinois, Michigan and Wisconsin.</li><li>The Constitution let Congress ban the slave trade after 20 years. Congress did it on the very first day it could, January 1, 1808.</li></ul></div><div class="debrief"><h3>Debrief</h3><p>The three-fifths rule gave slaveholding states extra seats in the House and extra votes for president for the next 78 years. The word “slave” never appears in the Constitution; the delegates wrote “other persons.”</p><p>It took a civil war to change this. The <b>Thirteenth Amendment</b> (1865) ended slavery. The <b>Fourteenth Amendment</b> (1868) counted every person fully and promised equal protection of the laws. You will study both later in the course.</p></div>`;
      done();
    } },
    { t: 'If you were a founder', r(el, done) {
      el.innerHTML = `${say('Speak for yourself on this one, not your state.')}<h3 class="big">If you were a founder, would you put a ban on slavery in the Constitution?</h3><div class="opts banq"><button class="opt" data-b="yes"><b>Yes</b></button><button class="opt" data-b="no"><b>No</b></button></div><div class="banres"></div><div class="bandebate" hidden><h3>Here is the choice that answer forces</h3><p>South Carolina and Georgia said they would walk out if the Constitution banned slavery or the slave trade. Without them, there might be no nation at all. Pick a side.</p><div class="two"><div class="side" style="--bc:#2f6b4f"><h3>Form the nation, and accept slavery for now</h3><ul><li>A national Congress would exist with the power to ban the slave trade in the future.</li><li>A strong Union could someday end slavery itself.</li><li>Many delegates who hated slavery chose this, believing a nation was the only way to end it.</li></ul></div><div class="side" style="--bc:#a3262a"><h3>Hold to your principles, and give up the new nation</h3><ul><li>Refuse to sign any plan that protects slavery, even for a time.</li><li>The Union may never form, and the states stay weak and divided.</li><li>With no Congress strong enough to ban it, each state decides, and the slave trade could go on with no end in sight.</li></ul></div></div><div class="pb"></div></div>`;
      const show = () => {
        const all = Object.values(S.players).filter((p) => p.data.ban); const y = all.filter((p) => p.data.ban === 'yes').length;
        $('.banres', el).innerHTML = `<p class="note">You said <b>${me().data.ban === 'yes' ? 'Yes' : 'No'}</b>. So far ${y} of ${all.length} in our class said Yes.</p>`;
        $$('.banq .opt', el).forEach((x) => x.classList.toggle('on', x.dataset.b === me().data.ban));
        const d = $('.bandebate', el); if (d.hidden) { d.hidden = false; speakBox($('.pb', el), 'slavery', done); el._live = $('.pb', el)._live; }
      };
      $$('.banq .opt', el).forEach((b) => b.addEventListener('click', () => { if (me().data.ban) return; save((s) => { s.players[meId].data.ban = b.dataset.b; }); show(); }));
      if (me().data.ban) show();
    } },
  ] },
  { n: 8, t: 'Powers of Congress', l: 'Lesson 17 (Home)', screens: [
    { t: 'Quick recap', r(el, done) { recap(el, done, [['Under the final plan, how is the Senate made up?', ['By population', 'Equal votes for each state', 'Chosen by the president'], 1, 'Right. That was the Great Compromise.'], ['What did the delegates write instead of the word “slave”?', ['“Other persons”', '“Servants”', '“Laborers”'], 0, 'Right. They avoided the word on purpose.']]); } },
    { t: 'Give Congress its powers', r(el, done) {
      el.innerHTML = `${say('Under the Articles, Congress could ask but not command. Put every power the Constitution really gives Congress onto the list. Leave off what it forbids or leaves to the states.')}<div class="pboard"></div><p class="fb note"></p><button class="btn chk">Check the list</button>`;
      let cur = me().data.powers || [];
      placeBoard($('.pboard', el), P87.POWERS, 'Congress shall have power to…', (ids) => { cur = ids; }, cur);
      $('.chk', el).addEventListener('click', () => {
        const wrong = cur.map((id) => P87.POWERS.find((p) => p.id === id)).filter((p) => !p.ok);
        const missing = P87.POWERS.filter((p) => p.ok && !cur.includes(p.id));
        if (wrong.length) $('.fb', el).innerHTML = wrong.map((w) => `<b>${esc(w.text)}:</b> ${esc(w.why)}`).join('<br>');
        else if (missing.length) $('.fb', el).textContent = missing.length + ' real power' + (missing.length > 1 ? 's are' : ' is') + ' still missing.';
        else { $('.fb', el).innerHTML = '<b>That is Article I, Section 8.</b> Seven of its powers, anyway. There are seventeen in all, plus one more on the next screen.'; save((s) => { s.players[meId].data.powers = cur; s.game.outcomes.powers = cur; }); done(); }
      });
    } },
    { t: 'Rise to speak: no limit?', r(el, done) { el.innerHTML = `${say('One clause could let Congress make “all Laws which shall be necessary and proper.” Read what it means, then speak for or against it before the vote.')}<div class="whybox"><p><b>What is the Necessary and Proper Clause?</b> After listing the powers of Congress (tax, borrow, coin money, declare war and the rest), the Constitution adds that Congress may make “all Laws which shall be necessary and proper for carrying into Execution the foregoing Powers.” It is sometimes called the Elastic Clause because it can stretch.</p><ul><li><b>Supporters said:</b> no list can foresee everything. If Congress can raise an army, it must be able to buy uniforms and build forts, even though the list never says so.</li><li><b>Critics said:</b> who decides what is “necessary”? A clause with no clear limit could let Congress keep growing and swallow the powers of the states.</li><li><b>Why it still matters:</b> the fight came back in the first years of the nation, when Alexander Hamilton said the clause let Congress create a national bank and Thomas Jefferson said it did not. In <i>McCulloch v. Maryland</i> (1819) the Supreme Court sided with Hamilton. You will see that case again later in the course.</li></ul></div><div class="pb"></div>`; speakBox($('.pb', el), 'powers', done); el._live = $('.pb', el)._live; } },
    { t: 'Necessary and Proper', r(el, done) {
      el.innerHTML = `${say('One last clause would let Congress make “all Laws which shall be necessary and proper” for carrying out its powers. Some delegates saw it as common sense. Others feared it had no limit.')}${voteButtons('necprop')}<div class="res"></div>`;
      const show = () => liveTally($('.res', el), 'necprop', () => { $('.res', el).insertAdjacentHTML('beforeend', `<p class="real">${esc(V.necprop.real)}</p>${realDoc(8)}`); done(); });
      bindVote(el, 'necprop', show);
      if (P87.myVote(S, meId, 'necprop')) show();
    } }
  ] },
  { n: 9, t: 'Committee of Style', l: 'Lesson 18', screens: [
    { t: 'What the draft fixes', r(el, done) {
      el.innerHTML = `<div class="hero">${fig('articles', 'small')}<div>${say('Before the final wording, look back. Match each failure of the Articles of Confederation to the fix in your draft. Tap a problem, then its fix.')}</div></div><div class="match"><div class="ml"></div><div class="mr"></div></div><p class="fb note"></p>`;
      const L = P87.ARTICLES_FIX.map((x, i) => [i, x[0]]), R = P87.ARTICLES_FIX.map((x, i) => [i, x[1]]).sort(() => Math.random() - 0.5);
      $('.ml', el).innerHTML = L.map(([i, t]) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('');
      $('.mr', el).innerHTML = R.map(([i, t]) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('');
      let pick = null, got = 0;
      $$('.ml .tile', el).forEach((b) => b.addEventListener('click', () => { if (b.disabled) return; pick = b; $$('.ml .tile', el).forEach((x) => x.classList.toggle('on', x === b)); }));
      $$('.mr .tile', el).forEach((b) => b.addEventListener('click', () => {
        if (!pick || b.disabled) return;
        if (pick.dataset.i === b.dataset.i) { [pick, b].forEach((x) => { x.disabled = true; x.classList.add('ok'); x.classList.remove('on'); }); pick = null; if (++got === L.length) { $('.fb', el).textContent = 'All five fixed.'; done(); } }
        else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600); }
      }));
    } },
    { t: 'Write the Preamble', r(el, done) {
      const d = me().data.preamble || { open: 'states', goals: [] };
      el.innerHTML = `${say('Each bloc proposes a Preamble, the opening sentence that says who is making this Constitution and why. Choose an opening and the purposes you want. The Convention votes next.')}<p class="lab">Opening</p><div class="opts po">${P87.PREAMBLE.openings.map((o) => `<button class="opt${d.open === o.id ? ' on' : ''}" data-o="${o.id}"><b>${esc(o.text.length > 70 ? o.text.slice(0, 68) + '…' : o.text)}</b><span>${esc(o.note)}</span></button>`).join('')}</div><p class="lab">Purposes (choose at least three)</p><div class="row pg">${mix(P87.PREAMBLE.goals.concat(P87.PREAMBLE.decoys), 'preamble').map((g) => `<button class="chip${d.goals.includes(g) ? ' on' : ''}">${esc(g)}</button>`).join('')}</div><div class="parch pre"></div><button class="btn sub">Propose it</button>`;
      const draw = () => { $('.pre', el).innerHTML = preambleText(d); };
      $$('.po .opt', el).forEach((b) => b.addEventListener('click', () => { d.open = b.dataset.o; $$('.po .opt', el).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
      $$('.pg .chip', el).forEach((b) => b.addEventListener('click', () => { const g = b.textContent; d.goals = d.goals.includes(g) ? d.goals.filter((x) => x !== g) : d.goals.concat(g); b.classList.toggle('on'); draw(); }));
      $('.sub', el).addEventListener('click', () => { if (d.goals.length < 3) { $('.sub', el).textContent = 'Choose at least three purposes'; return; } save((s) => (s.players[meId].data.preamble = d)); $('.sub', el).textContent = 'Proposed'; done(); });
      draw(); if (me().data.preamble) done();
    } },
    { t: 'The Convention chooses', r(el, done) {
      const props = [{ id: 'mine', label: 'Your proposal', d: me().data.preamble }, { id: 'states', label: 'The August draft', d: { open: 'states', goals: P87.PREAMBLE.goals.slice(0, 4) } }, { id: 'morris', label: 'Gouverneur Morris’s draft', d: { open: 'people', goals: P87.PREAMBLE.goals } }];
      el.innerHTML = `${say('Three proposals are on the table. Vote for one.')}<div class="props">${props.map((p) => `<div class="parch small"><p class="lab">${esc(p.label)}</p>${preambleText(p.d)}</div>`).join('')}</div>${voteButtons('preamble', null, props.map((p) => ({ id: p.id, label: p.label })))}<div class="res"></div>`;
      const show = () => {
        save((s) => P87.botsCatchUp(s, 'preamble'));
        const c = { morris: 0, states: 0, mine: 0 };
        S.votes.filter((v) => v.v === 'preamble').forEach((v) => { c[v.pid === meId ? v.c : v.c === 'mine' ? 'morris' : v.c]++; });
        c.morris += P87.STATES.filter((s) => !Object.values(S.players).some((p) => p.state === s.id)).length;
        const win = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
        const wd = props.find((p) => p.id === win).d;
        save((s) => { s.game.outcomes.preamble = wd; });
        $('.res', el).innerHTML = `<div class="tally">${props.map((p) => `<div class="bar"><span class="bl">${esc(p.label)}</span><span class="bt"><i style="width:${(c[p.id] / 16) * 100}%"></i></span><b>${c[p.id]}</b></div>`).join('')}</div><div class="hero">${fig('morris', 'small')}<div><p class="real">${esc(V.preamble.real)}</p><div class="parch">${preambleText(wd)}</div></div></div>`;
        done();
      };
      bindVote(el, 'preamble', show);
      if (P87.myVote(S, meId, 'preamble')) show();
    } }
  ] },
  { n: 10, t: 'Sign or refuse', l: 'Lesson 19 (Home)', screens: [
    { t: 'Quick recap', r(el, done) { recap(el, done, [['Who wrote the final wording of the Constitution?', ['Gouverneur Morris', 'Rhode Island’s delegates', 'King George III'], 0, 'Right. He led the Committee of Style’s writing.'], ['Which part says who makes the Constitution and why?', ['The Preamble', 'Article VII', 'The Bill of Rights'], 0, 'Right.']]); } },
    { t: 'The critics', r(el, done) {
      el.innerHTML = `${say('Not everyone was happy. Before you decide, hear the strongest objections. George Mason wrote his on his copy of the draft. A New York writer calling himself Brutus published similar warnings a month after the signing.')}${quote('There is no Declaration of Rights, and the laws of the general government being paramount to the laws and constitution of the several states, the Declarations of Rights in the separate states are no security.', 'George Mason of Virginia', 'Objections to This Constitution of Government', 'September 1787', 'mason')}<div class="hero">${fig('const1', 'small')}<div>${quote('In a republic, the manners, sentiments, and interests of the people should be similar. If this be not the case, there will be a constant clashing of opinions; and the representatives of one part will be continually striving against those of the other.', 'Brutus', 'Brutus No. 1, in the New-York Journal', 'October 18, 1787')}</div></div>`;
      done();
    } },
    { t: 'Your decision', r(el, done) {
      el.innerHTML = `${say('Sign, or refuse like Mason, Randolph and Gerry did. If you refuse, give a one-sentence reason. Your choice goes on the record.')}${voteButtons('sign')}<div class="why" hidden><label class="lab" for="why">Your reason (one sentence)</label><textarea id="why" maxlength="140" rows="2">${esc(me().data.reason || '')}</textarea><button class="btn sv">Save reason</button></div><div class="res"></div>`;
      const fin = () => {
        save((s) => P87.botsCatchUp(s, 'sign'));
        const npcStates = P87.STATES.filter((s) => !Object.values(S.players).some((p) => p.state === s.id)).map((s) => s.id);
        const hist = { NH: 2, MA: 2, CT: 2, NY: 1, NJ: 4, PA: 8, DE: 5, MD: 3, VA: 3, NC: 3, SC: 4, GA: 2 };
        const sv = S.votes.filter((v) => v.v === 'sign');
        const signed = npcStates.reduce((n, id) => n + hist[id], 0) + sv.filter((v) => v.c === 'sign').length;
        const refused = sv.filter((v) => v.c === 'refuse').map((v) => pname(v.pid));
        $('.res', el).innerHTML = `<div class="sigcount"><b>${signed}</b> signatures<span>${npcStates.length} computer tables signed as their real delegates did.</span></div>${refused.length ? `<p>Refused: ${refused.map(esc).join(', ')}</p>` : ''}<p class="real">${esc(V.sign.real)}</p>`;
        done();
      };
      const after = (c) => { $('.why', el).hidden = c !== 'refuse'; if (c === 'sign') fin(); else if (me().data.reason) fin(); };
      bindVote(el, 'sign', after);
      $('.sv', el).addEventListener('click', () => { const t = $('#why', el).value.trim(); if (t.length < 8) return; save((s) => (s.players[meId].data.reason = P87.clean(t))); fin(); });
      const m = P87.myVote(S, meId, 'sign'); if (m) after(m);
    } },
    { t: 'Rise to speak: sign or refuse', r(el, done) { el.innerHTML = `${say('Tell the Convention why you will sign, or why you refuse. This speech goes in the notes next to your name.')}<div class="pb"></div>`; speakBox($('.pb', el), 'sign', done); el._live = $('.pb', el)._live; } },
  ] },
  { n: 11, t: 'Signing day and ratification', l: 'Lesson 20', screens: [
    { t: 'Signing day', r(el, done) {
      const signed = P87.myVote(S, meId, 'sign') === 'sign';
      el.innerHTML = `${fig('signing')}${say(signed ? 'Step up to the table and sign the parchment.' : 'You refused, so you watch from your seat as the others sign.')}<div class="parch sigsheet"><p>Done in Convention by the Unanimous Consent of the States present the Seventeenth Day of September in the Year of our Lord one thousand seven hundred and Eighty seven…</p><div class="sigs"></div>${signed ? `<label class="lab" for="sig">Type your name to sign for ${esc(stName(me().state))}</label><div class="row"><input id="sig" autocomplete="off" value="${esc(me().data.sig || '')}"><button class="btn sg">Sign</button></div>` : ''}</div>`;
      const draw = () => { $('.sigs', el).innerHTML = Object.values(S.players).filter((p) => P87.myVote(S, p.id, 'sign') === 'sign').map((p) => `<span class="sig">${esc(p.id === meId && p.data.sig ? p.data.sig : p.name)}<small>${p.state}</small></span>`).join(''); };
      draw();
      if (signed) { $('.sg', el).addEventListener('click', () => { const v = $('#sig', el).value.trim(); if (!v) return; save((s) => (s.players[meId].data.sig = v.slice(0, 40))); draw(); done(); }); if (me().data.sig) done(); }
      else done();
    } },
    { t: 'The race to ratify', r(el, done) {
      el.innerHTML = `${say('Now the states decide. Nine of thirteen must ratify. Your state’s convention votes first, then watch the map.')}${voteButtons('ratify')}<div class="rmap"></div><div class="res"></div>`;
      const run = () => {
        save((s) => P87.botsCatchUp(s, 'ratify'));
        const t = P87.tally(S, 'ratify'); const marks = {}; let n = 0, i = 0;
        const rows = P87.RATIFY.slice(); const out = [];
        const draw = () => { $('.rmap', el).innerHTML = ratifyMap(marks); };
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const step = () => {
          if (i >= rows.length) { $('.res', el).innerHTML = `<p class="real">${esc(V.ratify.real)}</p>`; done(); return; }
          const [id, date, margin] = rows[i++]; const c = t.by[id];
          const yes = c === 'yes' || c === 'absent';
          marks[id] = yes ? 'yes' : c === 'divided' ? 'div' : 'no';
          if (yes) n++;
          out.push(`<li class="${marks[id]}"><b>${esc(stName(id))}</b> ${yes ? 'ratifies' : c === 'divided' ? 'is divided' : 'rejects'}${Object.values(S.players).some((p) => p.state === id) ? ' (your class)' : `, ${esc(date)}, ${esc(margin)}`}${yes && n === 9 ? ' <span class="nine">Ninth state. The Constitution takes effect.</span>' : ''}</li>`);
          draw(); $('.res', el).innerHTML = `<ol class="rlist">${out.join('')}</ol>`;
          setTimeout(step, reduce ? 0 : 450);
        };
        draw(); step();
      };
      bindVote(el, 'ratify', run);
      if (P87.myVote(S, meId, 'ratify')) run(); else $('.rmap', el).innerHTML = ratifyMap({});
    } }
  ] },
  { n: 12, t: 'Stop the presses', l: 'Lesson 21 (Sat)', screens: [
    { t: 'Final scoreboard', r(el, done) {
      const p = me(); const s = ST[p.state];
      const rows = P87.STATES.map((x) => ({ id: x.id, pts: P87.statePoints(S, x.id, Object.values(S.players).find((q) => q.state === x.id)), max: x.goals.filter((g) => P87.GOALS[g].pts).length })).sort((a, b) => b.pts - a.pts);
      el.innerHTML = `${say('The Convention is over. Here is how your state did. Points are for bragging rights only, never for your grade.')}<div class="two"><div><h3>${esc(s.name)}’s goals</h3>${s.goals.map((g) => { const G = P87.GOALS[g]; const met = P87.goalMet(S, g, s.id, p); return `<p class="goal ${G.pts ? (met ? 'met' : 'miss') : 'sens'}">${G.pts ? (met ? '✓ ' : '✗ ') : ''}${esc(G.text)}${G.pts ? '' : '<span>History, not scored.</span>'}</p>`; }).join('')}<h3>Influence</h3><p class="big">${P87.influence(S, p.id)} points</p><p class="lab">Most influential delegates</p><ol class="lead">${Object.values(S.players).map((q) => [q, P87.influence(S, q.id)]).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([q, n]) => `<li${q.id === meId ? ' class="me"' : ''}><b>${esc(q.name)}</b> (${esc(q.state || '')}) ${n}</li>`).join('')}</ol><h3>Badges</h3><div class="row">${P87.badges(S, p).map((b) => `<span class="badge" title="${esc(b[1])}">${esc(b[0])}</span>`).join('') || '<span class="note">None yet.</span>'}</div></div><div><h3>All states</h3><div class="tally">${rows.map((r) => `<div class="bar${r.id === p.state ? ' me' : ''}"><span class="bl">${esc(stName(r.id))}</span><span class="bt"><i style="width:${r.max ? (r.pts / 3) * 100 : 0}%"></i></span><b>${r.pts}</b></div>`).join('')}</div></div></div>`;
      done();
    } },
    { t: 'The Philadelphia Gazette', r(el, done) {
      const p = me(); const g = p.data.gazette || {};
      const o = (v) => P87.outcome(S, v);
      const heads = [
        o('compromise') === 'yes' ? 'Great Compromise Saves the Convention' : 'Large and Small States Still at War',
        `${stName(p.state)} Delegate ${P87.myVote(S, p.id, 'sign') === 'refuse' ? 'Refuses to Sign' : 'Signs the New Constitution'}`,
        'Nine States Ratify: A New Government Is Born'
      ];
      const pics = ['assembly', 'signing', 'washington', 'const1'];
      const blurbs = [
        `The Senate question was settled ${o('compromise') === 'yes' ? 'by the Great Compromise: seats by population in the House and an equal vote for each state in the Senate' : 'without a compromise both sides accepted'}.`,
        `The executive will be ${o('exec_one') === 'council' ? 'a council of three' : 'one president'}, chosen by ${esc(optLabel('exec_choose', o('exec_choose') || 'electors').toLowerCase())}.`,
        `Congress may tax, borrow and regulate trade${o('necprop') === 'yes' ? ', and make all laws necessary and proper to use those powers' : ''}.`,
        `On counting people, the Convention chose: ${esc(optLabel('count', o('count') || '35').toLowerCase())}.`,
        ...(() => { const sp = (S.speeches || []).filter((x) => x.pid === p.id && !x.re).sort((x, y) => y.hear.length - x.hear.length)[0]; return sp ? [`${esc(p.name)} told the Convention: “${esc(sp.why)}” ${sp.hear.length} delegates cried “Hear, hear!”`] : []; })(),
        `${esc(stName(p.state))} earned ${P87.statePoints(S, p.state, p)} victory point${P87.statePoints(S, p.state, p) === 1 ? '' : 's'} from its secret goals.`
      ];
      g.h = g.h ?? 0; g.pic = g.pic || 'signing'; g.b = g.b || [0, 1];
      el.innerHTML = `${say('Stop the presses! Build the front page of the Philadelphia Gazette from your own game. Choose a headline, a picture and two stories. This one is just for fun.')}<div class="gz-ctl"><p class="lab">Headline</p><div class="opts gh">${heads.map((h, i) => `<button class="opt${g.h === i ? ' on' : ''}" data-i="${i}"><b>${esc(h)}</b></button>`).join('')}</div><p class="lab">Picture</p><div class="row gp">${pics.map((k) => `<button class="thumb${g.pic === k ? ' on' : ''}" data-k="${k}"><img src="${P87.IMG[k][0]}" alt="${esc(P87.IMG[k][1])}"></button>`).join('')}</div><p class="lab">Two stories</p><div class="row gb">${blurbs.map((b, i) => `<button class="chip${g.b.includes(i) ? ' on' : ''}" data-i="${i}">${esc(b.slice(0, 48))}…</button>`).join('')}</div></div><div class="gazette"></div><div class="row"><span class="note pn"></span></div>`;
      const draw = () => {
        const sig = P87.myVote(S, p.id, 'sign') === 'refuse' ? `Refused to sign. “${esc(p.data.reason || '')}”` : `Signed, ${esc(p.data.sig || p.name)}, for ${esc(stName(p.state))}`;
        const pi = P87.IMG[g.pic];
        $('.gazette', el).innerHTML = `<div class="gz-mast">The Philadelphia Gazette</div><div class="gz-sub">Philadelphia · September 1787 · Price Four Pence</div><h2 class="gz-h">${esc(heads[g.h])}</h2><div class="gz-body"><figure><img src="${pi[0]}" alt="${esc(pi[1])}"><figcaption>${esc(pi[2])} ${esc(pi[3])}</figcaption></figure><div>${g.b.map((i) => `<p>${blurbs[i]}</p>`).join('')}<p class="gz-sig">${sig}</p><p class="gz-by">Reported by ${esc(p.name)}, delegate for ${esc(stName(p.state))}</p></div></div><div class="gz-code">${code(12, 1)}</div>`;
        save((s) => (s.players[meId].data.gazette = g));
      };
      $$('.gh .opt', el).forEach((b) => b.addEventListener('click', () => { g.h = +b.dataset.i; $$('.gh .opt', el).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
      $$('.gp .thumb', el).forEach((b) => b.addEventListener('click', () => { g.pic = b.dataset.k; $$('.gp .thumb', el).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
      $$('.gb .chip', el).forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; g.b = g.b.includes(i) ? g.b.filter((x) => x !== i) : g.b.concat(i).slice(-2); $$('.gb .chip', el).forEach((x) => x.classList.toggle('on', g.b.includes(+x.dataset.i))); draw(); }));
      draw(); done();
    } },
    { t: 'Your seals', r(el, done) {
      el.innerHTML = `${say('Every seal comes from your own work, so if you took part in every step, you can earn them all. You do not need to copy or type anything: your teacher sends your seal points straight to the Canvas gradebook.')}<div class="gradebox"><h3>How the project is graded: 100 points</h3><div class="gb-row"><span>Seals (below), sent to Canvas by your teacher</span><b>${P87.sealPoints(S, me())} of 60</b></div><div class="gb-row"><span>Questions about the real 1787 Convention, answered from your workbook in the same Canvas quiz</span><b>40</b></div></div>${sealsView(me())}<p class="note">A seal that is not earned yet can still be finished while its step is open.</p>`;
      el._live = () => { $('.seals', el).outerHTML = sealsView(me()); };
      done();
    } },
    { t: 'The Convention adjourns', r(el, done) {
      el.innerHTML = `${video('outro')}${fig('signing')}<p class="say">Your seal points go to Canvas when your teacher sends them. To finish the project, take the Philadelphia 1787 quiz in Canvas, using your workbook.</p>`;
      done();
    } }
  ] }
];

function preambleText(d) {
  if (!d) return '<p class="note">No proposal yet.</p>';
  const o = P87.PREAMBLE.openings.find((x) => x.id === d.open) || P87.PREAMBLE.openings[0];
  const gs = d.goals.length ? d.goals : ['…'];
  const list = gs.length > 1 ? gs.slice(0, -1).join(', ') + ', and ' + gs[gs.length - 1] : gs[0];
  return `<p class="pre-t">${esc(o.text)} in Order to ${esc(list)}, ${esc(P87.PREAMBLE.closing)}</p>`;
}
// The real Constitution, revealed section by section as each step is finished.
const REAL_CONST = [
  [9, 'Preamble', 'We the People of the United States, in Order to form a more perfect Union, establish Justice, insure domestic Tranquility, provide for the common defence, promote the general Welfare, and secure the Blessings of Liberty to ourselves and our Posterity, do ordain and establish this Constitution for the United States of America.'],
  [5, 'Article I: Congress', 'A House of Representatives, with seats based on each state’s population (one member for every 30,000 people at first), elected by the people every two years. A Senate with two senators from every state, chosen by the state legislatures for six-year terms. Bills to raise money must start in the House.'],
  [7, 'Article I, Sections 2 and 9', 'Three-fifths of enslaved people, called “all other Persons,” are counted when dividing House seats. Congress may not ban the slave trade before 1808.'],
  [8, 'Article I, Section 8: Powers of Congress', 'Lay and collect taxes, borrow money, regulate trade with other nations and among the states, coin money, set up post offices, declare war, raise armies, keep a navy, and make all laws “necessary and proper” for carrying out these powers.'],
  [6, 'Article II: The President', 'One president, elected for four years and able to run again, chosen by electors from each state (the Electoral College). The president can veto laws, and Congress can override a veto with two-thirds of both houses.'],
  [8, 'Article III: The Courts', 'One Supreme Court, and lower courts that Congress creates. Judges serve as long as they show good behavior.'],
  [10, 'Article V: Amendments', 'An amendment is proposed by two-thirds of both houses of Congress and ratified by three-fourths of the states.'],
  [10, 'Article VII: Ratification', 'The Constitution takes effect once nine states ratify it.'],
  [10, 'Signed', '39 delegates signed on September 17, 1787. George Mason, Edmund Randolph and Elbridge Gerry refused.']
];
function reachStep(p) { return p && p.done ? Math.max(0, ...Object.keys(p.done).filter((k) => p.done[k]).map(Number)) : 0; }
function realDoc(reach, bare) {
  const shown = REAL_CONST.filter((x) => x[0] <= reach);
  const next = REAL_CONST.filter((x) => x[0] > reach).map((x) => x[0]).sort((m, n) => m - n)[0];
  const inner = (shown.map((x) => `<p><b>${esc(x[1])}.</b> ${esc(x[2])}</p>`).join('') || '<p class="note">Sections appear here as the Convention writes them.</p>') + (next ? `<p class="note">More appears after step ${next}.</p>` : '');
  return bare ? inner : `<div class="parch draft"><p class="lab">The Constitution so far</p>${inner}</div>`;
}
const RMAP = { NH: [4, 0], NY: [3, 1], MA: [4, 1], PA: [2, 2], NJ: [3, 2], CT: [4, 2], RI: [5, 2], MD: [2, 3], DE: [3, 3], VA: [1, 4], NC: [1, 5], SC: [1, 6], GA: [0, 7] };
function ratifyMap(marks) {
  return `<svg class="tmap" viewBox="0 0 560 700" role="img" aria-label="Map of the states, green when they ratify">${Object.entries(RMAP).map(([id, [c, r]]) => `<g><rect x="${20 + c * 88}" y="${10 + r * 84}" width="80" height="76" rx="10" class="tm ${id === 'RI' ? 'ri' : marks[id] || ''}"/><text x="${60 + c * 88}" y="${56 + r * 84}" class="t-ab">${id}</text></g>`).join('')}</svg>`;
}

/* ---------- announcements ---------- */
function announceOnce(key, text, s0) {
  const f = (s) => { s.game.ann = s.game.ann || {}; if (!s.game.ann[key]) { s.game.ann[key] = 1; P87.event(s, 'ann', text, 'The Convention'); } };
  if (s0) f(s0); else save(f);
}
let lastAnn = null;
function showAnnouncements() {
  const ev = S.events.filter((e) => e.type === 'ann');
  const last = ev[ev.length - 1];
  if (!last || last.id === lastAnn) return;
  if (lastAnn === null && Date.now() - last.at > 30000) { lastAnn = last.id; return; }
  lastAnn = last.id;
  const b = $('#ann'); b.innerHTML = `<div><span class="from">${esc(last.from)}</span> ${esc(last.text)}</div><button aria-label="Close announcement">×</button>`; b.hidden = false;
  $('button', b).addEventListener('click', () => (b.hidden = true));
}

/* ---------- shell: rail, stage, sidebar ---------- */
let cur = { step: 1, screen: 0 }, stageEl = null, liveHook = null;
/* ---------- schedule: the class moves through the steps together ---------- */
const sched = () => S.game.schedule || P87.SCHEDULE;
const nowT = () => (S.game.fakeNow ? new Date(S.game.fakeNow).getTime() : Date.now());
const openT = (n) => new Date(sched().opens[n - 1]).getTime();
/* A step closes when the next window opens (the next step whose opening is later than this one's). */
const nextWin = (n) => { for (let k = n + 1; k <= 12; k++) if (openT(k) > openT(n)) return k; return null; };
const closeT = (n) => { const k = nextWin(n); return k ? openT(k) : new Date(sched().end).getTime(); };
function stepState(n) { if (S.game.openAll) return 'open'; const t = nowT(); return t < openT(n) ? 'locked' : t >= closeT(n) ? 'closed' : 'open'; }
function inTime(ms) { ms = Math.max(0, ms); const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60; return d ? `${d} day${d > 1 ? 's' : ''} ${h} hr` : h ? `${h} hr ${m} min` : `${m} min`; }
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const wday = (t) => WD[new Date(t).getDay()];
function canOpen(n) { const p = me(); if (!p) return false; return stepState(n) !== 'locked'; }
function stepDone(n) { const p = me(); return p && p.done && p.done[n]; }

function renderRail() {
  $('#rail').innerHTML = STEPS.map((s) => { const k = stepState(s.n); const sub = k === 'locked' ? `Opens in ${inTime(openT(s.n) - nowT())}` : k === 'closed' ? (stepDone(s.n) ? 'Closed' : 'Closed, missed') : S.game.openAll ? s.l : `${s.l} · closes in ${inTime(closeT(s.n) - nowT())}`;
    return `<button class="${s.n === cur.step ? 'on' : ''}${stepDone(s.n) ? ' done' : ''} st-${k}" data-n="${s.n}" ${k === 'locked' ? 'disabled' : ''}><span class="n">${stepDone(s.n) ? '✓' : k === 'locked' ? '🔒' : s.n}</span><span><b>${esc(s.t)}</b><small>${esc(sub)}</small></span></button>`; }).join('');
  $$('#rail button').forEach((b) => b.addEventListener('click', () => go(+b.dataset.n, 0)));
}
function go(n, i) {
  cur = { step: n, screen: i };
  save((s) => { const p = s.players[meId]; p.step = Math.max(p.step || 1, n); p.where = n; p.at = Date.now(); });
  renderStage(); renderRail(); renderSide();
  try { $('#stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
}
function renderStage() {
  const st = STEPS[cur.step - 1], sc = st.screens[cur.screen];
  const last = cur.screen === st.screens.length - 1;
  $('#stage').innerHTML = `<div class="sthead"><span class="lab">Step ${st.n} of 12 · ${esc(st.l)}</span><div class="dots">${st.screens.map((x, i) => `<span class="${i === cur.screen ? 'on' : i < cur.screen ? 'past' : ''}"></span>`).join('')}</div></div><h2>${esc(sc.t)}</h2><div class="body"></div><div class="nav"><button class="btn ghost back" ${cur.screen === 0 && cur.step === 1 ? 'disabled' : ''}>Back</button><span class="gate note">Finish this screen to go on</span><button class="btn next" disabled>${last ? (st.n === 12 ? 'Finish' : 'Finish step ' + st.n) : 'Next'}</button></div><div class="scode" title="Screen code">${code(st.n, cur.screen)}</div>`;
  const body = $('#stage .body');
  liveHook = null;
  const done = () => { $('#stage .next').disabled = false; $('#stage .gate').textContent = ''; };
  sc.r(body, done);
  liveHook = body._live || null;
  const w = P87.WORKBOOK[sc.t]; if (w) body.insertAdjacentHTML('beforeend', `<div class="wbnote"><b>✎ Workbook, Philadelphia 1787 page ${w[0]}</b> ${esc(w[1])}</div>`);
  if (stepState(st.n) === 'closed' && st.n > 1) { /* step 1 stays usable so a late arrival can still take a seat */
    $('#stage').insertAdjacentHTML('afterbegin', `<div class="closedbar">This step closed when the next step opened. You can read it, but votes, speeches and choices no longer count.</div>`);
    $$('#stage .body button, #stage .body textarea, #stage .body input, #stage .body select').forEach((x) => (x.disabled = true));
    liveHook = null; done();
  }
  $('#stage .back').addEventListener('click', () => { if (cur.screen > 0) go(cur.step, cur.screen - 1); else if (cur.step > 1) go(cur.step - 1, STEPS[cur.step - 2].screens.length - 1); });
  $('#stage .next').addEventListener('click', () => {
    if (!last) return go(cur.step, cur.screen + 1);
    const onTime = S.game.openAll || nowT() < closeT(st.n);
    if (!stepDone(st.n)) save((s) => { const p = s.players[meId]; p.done[st.n] = true; p.onTime = p.onTime || {}; p.onTime[st.n] = onTime; P87.event(s, 'step', p.name + ' finished step ' + st.n + (onTime ? '.' : ' after it closed.')); });
    if (st.n < 12 && canOpen(st.n + 1)) go(st.n + 1, 0);
    else { renderRail(); $('#stage .gate').textContent = st.n === 12 ? 'You finished the Convention.' : `Step ${st.n + 1} opens with ${STEPS[st.n].l} (${wday(openT(st.n + 1))}), in ${inTime(openT(st.n + 1) - nowT())}. The whole class moves on together. Until then, read and cheer speeches in the Hall.`; }
  });
}

let sideTab = 'floor', floorTopic = 'all';
function constitutionView(reach) {
  const top = (t) => (S.speeches || []).filter((x) => x.topic === t && !x.re && !x.hidden && x.hear.length).sort((x, y) => y.hear.length - x.hear.length)[0];
  const notes = Object.keys(P87.FLOOR).map((t) => [t, top(t)]).filter((x) => x[1]);
  if (reach === undefined) reach = reachStep(me());
  return `<div class="parch ourc"><p class="lab">The Constitution, as it was really written</p>${realDoc(reach, true)}</div>${notes.length ? `<h3>From the notes</h3>${notes.map(([t, x]) => `<blockquote class="note-q">“${esc(x.why)}”<small>${esc(spName(x))} of ${esc(stName(x.st))}, on ${esc(P87.FLOOR[t].label.toLowerCase())} · ${x.hear.length} cheers</small></blockquote>`).join('')}` : ''}`;
}
function floorView(p) {
  const topics = Object.keys(P87.FLOOR).filter((t) => (S.speeches || []).some((x) => x.topic === t));
  const sps = (S.speeches || []).filter((x) => !x.re && !x.hidden && (floorTopic === 'all' || x.topic === floorTopic)).slice().reverse().slice(0, 40);
  return `<div class="row ftop"><span class="chipme inf">${P87.influence(S, meId)} influence</span><span class="chipme sc">${P87.sealStatus(S, p).filter((s) => s.earned).length} of ${P87.SEALS.length} seals</span>${S.game.presiding === meId ? '<button class="btn ghost sm gav">Announce as presiding officer</button>' : ''}</div><div class="row ftabs"><button class="chip${floorTopic === 'all' ? ' on' : ''}" data-t="all">All</button>${topics.map((t) => `<button class="chip${floorTopic === t ? ' on' : ''}" data-t="${t}">${esc(P87.FLOOR[t].label)}</button>`).join('')}</div><div class="sfeed">${sps.map((x) => speechCard(x, { topic: floorTopic === 'all' })).join('') || '<p class="note">No speeches yet. Every delegate rises to speak during each debate.</p>'}</div>`;
}
function renderSide() {
  const p = me(); if (!p) return;
  const ae = document.activeElement; if ((ae && $('#side').contains(ae) && ae.tagName === 'INPUT') || $('#side .ansbox:not([hidden])')) return;
  const tabs = `<div class="tabs" role="tablist">${[['floor', 'Hall'], ['const', 'Constitution'], ['people', 'People'], ['feed', 'News']].map(([k, l]) => `<button role="tab" aria-selected="${sideTab === k}" data-k="${k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (sideTab === 'people') {
    const ps = Object.values(S.players).sort((a, b) => (a.state || '').localeCompare(b.state || ''));
    body = `<ul class="plist">${ps.map((q) => { const w = q.where || q.step || 1; const fin = Object.keys(q.done || {}).length; return `<li class="${q.id === meId ? 'me' : ''}"><span class="av">${esc(q.state || '?')}</span><span><b>${esc(q.name)}</b>${q.bot ? ' <small>computer classmate</small>' : ''}<br><small>Step ${w}: ${esc(STEPS[w - 1].t)} · ${P87.influence(S, q.id)} influence</small></span>${q.data.bloc ? `<i class="dot" style="background:${P87.BLOCS.find((b) => b.id === q.data.bloc).color}" title="${esc(P87.BLOCS.find((b) => b.id === q.data.bloc).name)}"></i>` : ''}</li>`; }).join('')}</ul><p class="note">${P87.STATES.filter((s) => !ps.some((q) => q.state === s.id)).length} tables have computer delegates.</p>`;
  } else if (sideTab === 'floor') body = floorView(p);
  else if (sideTab === 'const') body = constitutionView();
  else body = `<ul class="feed">${S.events.slice(-25).reverse().map((e) => `<li class="${e.type}"><small>${esc(e.from)}</small>${esc(e.text)}</li>`).join('')}</ul>`;
  const sc = $('#side').scrollTop;
  $('#side').innerHTML = tabs + body; $('#side').scrollTop = sc;
  $$('#side .tabs button').forEach((b) => b.addEventListener('click', () => { sideTab = b.dataset.k; renderSide(); }));
  if (sideTab === 'floor') {
    $$('#side .ftabs .chip').forEach((b) => b.addEventListener('click', () => { floorTopic = b.dataset.t; renderSide(); }));
    bindSpeeches($('#side'), renderSide);
    const g = $('#side .gav'); if (g) g.addEventListener('click', () => openDialog('Presiding officer announcement', `<input id="gtx" maxlength="120" placeholder="The chair calls the question."><button class="btn" id="gsend">Post to every screen</button>`, (d) => $('#gsend', d).addEventListener('click', () => { const t = P87.clean($('#gtx', d).value); if (t) save((s) => P87.event(s, 'ann', t, 'Presiding officer ' + me().name)); d.remove(); })));
  }
}


/* ---------- dialogs: teacher tools, projector ---------- */
function openDialog(title, html, bind) {
  const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = `<div class="box" role="dialog" aria-label="${esc(title)}"><div class="row between"><h2>${esc(title)}</h2><button class="btn ghost sm x">Close</button></div>${html}</div>`;
  document.body.appendChild(d); $('.x', d).addEventListener('click', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
  bind && bind(d); return d;
}

/* ---------- live class: teacher passcode, class list, Canvas grades ---------- */
function teacherGate() {
  openDialog('Teacher sign-in', `<p>Enter the teacher passcode for this class game.</p><input id="tpass" type="password" autocomplete="off"><button class="btn" id="tgo">Open teacher tools</button><p class="err" id="terr"></p>`, (d) => {
    const go = async () => { const j = await H.teacherSignin($('#tpass', d).value.trim()).catch(() => ({ error: 'Could not reach the class server.' })); if (j.error) { $('#terr', d).textContent = j.error; return; } d.remove(); teacher(); };
    $('#tgo', d).addEventListener('click', go); $('#tpass', d).addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  });
}
const sealMax = () => P87.SEALS.reduce((t, s) => t + s.pts, 0);
function classPanel() {
  return `<div class="cpanel"><p class="lab">Class list and Canvas grades</p><div class="cp-ros"><p class="note">Loading the class list…</p></div>
  <div class="row"><button class="btn ghost sm" id="cpcan">Load class list from Canvas</button><button class="btn ghost sm" id="cpadd">Add names by hand</button></div>
  <div class="cp-addbox" hidden><textarea id="cpnames" rows="4" placeholder="One name per line"></textarea><button class="btn sm" id="cpaddgo">Add these names</button></div>
  <p class="lab">Send grades to Canvas</p><p class="note">Each student's seal points (out of ${sealMax()}) go into a Canvas assignment named “${esc((H.title || 'Philadelphia 1787') + ': Participation')}”. The first send creates it. You can send again anytime; the newest points replace the old ones.</p>
  <button class="btn sm" id="cpprev">Preview grades</button><div class="cp-prev"></div><p class="note" id="cpmsg"></p></div>`;
}
function bindClassPanel(d) {
  const msg = (t) => ($('#cpmsg', d).textContent = t);
  let ros = [];
  const draw = async () => {
    const j = await H.teacher('roster');
    if (j.error) { $('.cp-ros', d).innerHTML = `<p class="err">${esc(j.error)}</p>`; return; }
    ros = j.roster;
    $('.cp-ros', d).innerHTML = ros.length ? `<table class="cpt"><tr><th>Name</th><th>Canvas</th><th>Signed in</th><th></th></tr>${ros.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.canvas_user_id ? '✓' : '<span class="note">not linked</span>'}</td><td>${r.claimed ? (r.last_seen ? esc(new Date(r.last_seen).toLocaleDateString()) : 'yes') : '<span class="note">not yet</span>'}</td><td>${r.claimed ? `<button class="btn ghost sm" data-reset="${esc(r.pid)}">Reset PIN</button>` : ''}</td></tr>`).join('')}</table>` : '<p class="note">No names yet. Load them from Canvas or add them by hand.</p>';
    $$('[data-reset]', d).forEach((b) => b.addEventListener('click', async () => { const r = await H.teacher('reset_pin', { pid: b.dataset.reset }); msg(r.error || 'PIN reset. The student makes a new one at the next sign-in.'); draw(); }));
  };
  draw();
  $('#cpcan', d).addEventListener('click', async () => { msg('Asking Canvas for the class list…'); const j = await H.teacher('roster_canvas'); msg(j.error || `Loaded ${j.added} students from Canvas.`); await H.refreshRoster(); draw(); });
  $('#cpadd', d).addEventListener('click', () => { $('.cp-addbox', d).hidden = false; });
  $('#cpaddgo', d).addEventListener('click', async () => { const names = $('#cpnames', d).value.split('\n').map((x) => x.trim()).filter(Boolean); const j = await H.teacher('roster_add', { names }); msg(j.error || `Added ${j.added} names. Names added by hand are not linked to Canvas, so their grades can't be sent.`); await H.refreshRoster(); draw(); });
  $('#cpprev', d).addEventListener('click', () => {
    const rows = ros.map((r) => { const p = S.players[r.pid]; return { r, pts: p ? P87.sealPoints(S, p) : 0, seals: p ? P87.sealStatus(S, p).filter((s) => s.earned).length : 0 }; });
    $('.cp-prev', d).innerHTML = `<table class="cpt"><tr><th>Name</th><th>Seals</th><th>Points</th></tr>${rows.map((x) => `<tr><td>${esc(x.r.name)}</td><td>${x.seals} of ${P87.SEALS.length}</td><td><b>${x.pts}</b> / ${sealMax()}</td></tr>`).join('')}</table><button class="btn" id="cpsend">Send these ${rows.filter((x) => x.r.canvas_user_id).length} grades to Canvas</button>`;
    $('#cpsend', d).addEventListener('click', async () => {
      $('#cpsend', d).disabled = true; msg('Sending to Canvas…');
      const points = Object.fromEntries(rows.filter((x) => x.r.canvas_user_id).map((x) => [x.r.pid, x.pts]));
      const j = await H.teacher('grades', { points, max: sealMax(), title: (H.title || 'Philadelphia 1787') + ': Participation' });
      $('#cpsend', d).disabled = false;
      msg(j.error ? 'Canvas did not take the grades: ' + j.error : `Sent ${j.sent} grades to Canvas.${j.skipped && j.skipped.length ? ` ${j.skipped.length} names are not linked to Canvas and were skipped.` : ''}`);
    });
  });
}
function teacher() {
  if (LIVE && !H.isTeacher()) return teacherGate();
  const d = openDialog('Teacher tools', `${LIVE ? classPanel() : '<p class="note">This is the practice version. On the class site, these tools sit behind your teacher passcode.</p>'}<div class="tgrid"><div><p class="lab">Which steps are open</p><label class="row"><input type="checkbox" id="tall" ${S.game.openAll ? 'checked' : ''}> Preview: open every step</label><p class="note">Untick to follow the schedule below, the way students will.</p><label class="row">Pretend it is <input type="datetime-local" id="tfake" value="${esc(S.game.fakeNow || '')}" style="width:auto"></label><button class="btn ghost sm" id="tfclr">Use the real clock</button><p class="lab">Class size</p><label class="row"><input type="range" id="tcs" min="1" max="36" value="${S.game.classSize}"> <b id="tcsv">${S.game.classSize}</b> students (you plus computer classmates)</label><button class="btn ghost sm" id="trb">Re-seat computer classmates</button></div><div><p class="lab">Announcement to every screen</p><input id="tan" maxlength="140" placeholder="Debate opens in five minutes."><button class="btn sm" id="tans">Post</button>${LIVE ? '' : '<p class="lab">Start over</p><button class="btn ghost sm" id="trs">Reset the whole game</button><span id="trc"></span>'}</div></div><p class="lab">Schedule (steps with the same opening share a window; a step closes when the next window opens)</p><div class="sch">${STEPS.map((s, i) => `<label>Step ${s.n} opens <input type="datetime-local" data-i="${i}" value="${esc(sched().opens[i])}"></label>`).join('')}<label>Game ends <input type="datetime-local" data-i="12" value="${esc(sched().end)}"></label></div><p class="lab">Seal codes for the Canvas quiz (one short-answer question per seal)</p><div class="codes">${P87.SEALS.map((s) => `<span><b>${esc(s.name)}</b> ${s.pts} pts: <code>${esc((S.game.codes || {})[s.id] || 'made when the first student reaches step 12')}</code></span>`).join('')}</div><p class="lab">Speech log (hide anything off-topic or unkind)</p><div class="mlog">${(S.speeches || []).slice().reverse().map((m) => `<div class="row between${m.hidden ? ' hid' : ''}"><span><b>${esc(spName(m))}</b> (${esc(m.st)}) · ${esc(P87.FLOOR[m.topic].label)}${m.re ? ' · answer' : ''}: ${esc(m.why)}</span><button class="btn ghost sm" data-id="${m.id}">${m.hidden ? 'Show' : 'Hide'}</button></div>`).join('') || '<p class="note">No speeches yet.</p>'}</div><p class="lab">Export</p><button class="btn ghost sm" id="tex">Copy activity log as CSV</button> <span class="note" id="texn"></span>`, (d) => {
    $('#tall', d).addEventListener('change', (e) => { save((s) => (s.game.openAll = e.target.checked)); renderRail(); });
    $('#tfake', d).addEventListener('change', (e) => { save((s) => (s.game.fakeNow = e.target.value || null)); renderAll(); });
    $('#tfclr', d).addEventListener('click', () => { save((s) => (s.game.fakeNow = null)); $('#tfake', d).value = ''; renderAll(); });
    $$('.sch input', d).forEach((i) => i.addEventListener('change', () => { save((s) => { const c = JSON.parse(JSON.stringify(sched())); const k = +i.dataset.i; if (k < 12) c.opens[k] = i.value; else c.end = i.value; s.game.schedule = c; }); renderRail(); }));
    $('#tcs', d).addEventListener('input', (e) => ($('#tcsv', d).textContent = e.target.value));
    $('#tcs', d).addEventListener('change', (e) => save((s) => (s.game.classSize = +e.target.value)));
    $('#trb', d).addEventListener('click', () => { save((s) => P87.makeBots(s, me().name)); renderAll(); });
    $('#tans', d).addEventListener('click', () => { const t = P87.clean($('#tan', d).value); if (t) { save((s) => P87.event(s, 'ann', t, 'Your teacher')); $('#tan', d).value = ''; } });
    let armed = false; $('#trs', d) && $('#trs', d).addEventListener('click', () => { if (!armed) { armed = true; $('#trc', d).textContent = ' Press again to erase every player and vote.'; return; } H.reset(); setMe(''); location.reload(); });
    $$('.mlog button', d).forEach((b) => b.addEventListener('click', () => { save((s) => { const m = s.speeches.find((x) => x.id === b.dataset.id); m.hidden = !m.hidden; }); d.remove(); teacher(); }));
    if (LIVE) bindClassPanel(d);
    $('#tex', d).addEventListener('click', async () => {
      const tk = Object.keys(P87.FLOOR);
      const rows = [['name', 'state', 'bot', 'steps_done', 'influence', 'speeches', 'answers', 'cheers_received', 'steps_on_time', 'seal_points'].concat(P87.SEALS.map((s) => 'seal_' + s.id), tk.map((t) => 'speech_' + t), ['sign', 'reason'])].concat(Object.values(S.players).map((p) => { const sp = (S.speeches || []).filter((x) => x.pid === p.id); return [p.name, p.state, p.bot ? 'yes' : 'no', Object.keys(p.done || {}).join(' '), P87.influence(S, p.id), sp.filter((x) => !x.re).length, sp.filter((x) => x.re).length, sp.reduce((n, x) => n + x.hear.length, 0), Object.keys(p.onTime || {}).filter((k) => p.onTime[k]).length, P87.sealPoints(S, p)].concat(P87.sealStatus(S, p).map((s) => (s.earned ? 'yes' : s.n + '/' + s.of)), tk.map((t) => { const x = sp.find((y) => y.topic === t && !y.re); return x ? posLabel(t, x.pos) + ': ' + x.why : ''; }), [P87.myVote(S, p.id, 'sign') || '', p.data.reason || '']); }));
      const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
      try { await navigator.clipboard.writeText(csv); $('#texn', d).textContent = 'Copied. Paste it into a spreadsheet.'; } catch (e) { $('#texn', d).textContent = 'Copy was blocked here.'; }
    });
  });
}
function projector() {
  const lastVote = ['ratify', 'sign', 'preamble', 'necprop', 'trade', 'count', 'exec_one', 'compromise', 'senate', 'plan'].find((v) => S.votes.some((x) => x.v === v && V[v].opts));
  const d = openDialog('Projector', `<div class="proj"><div>${floorPlan({ blocs: true, issue: !lastVote, tally: lastVote ? P87.tally(S, lastVote) : null, vote: lastVote })}${lastVote ? `<h3>${esc(V[lastVote].q)}</h3>${tallyBlock(lastVote, P87.tally(S, lastVote))}` : ''}</div><div><h3>In the Hall</h3>${(S.speeches || []).filter((x) => !x.re && !x.hidden).slice(-6).reverse().map((x) => `<blockquote class="note-q">“${esc(x.why)}”<small>${esc(spName(x))} of ${esc(stName(x.st))} · ${esc(posLabel(x.topic, x.pos))} · ${x.hear.length} cheers</small></blockquote>`).join('') || '<p class="note">No speeches yet.</p>'}</div></div><div class="ourwrap">${constitutionView(Math.max(0, ...Object.values(S.players).map(reachStep)))}</div>`);
  d.classList.add('wide');
}

/* ---------- sign-in ---------- */
function signIn() {
  if (LIVE) return signInLive();
  $('#app').hidden = true; $('#signin').hidden = false; $('#who').innerHTML = '';
  const taken = Object.fromEntries(Object.values(S.players).filter((p) => !p.bot).map((p) => [p.name, p]));
  $('#signin').innerHTML = `<div class="si">${fig('assembly')}<div><h2>Sign in to the Convention</h2><p>Pick your name from the class roster. The first time, make a 4-digit PIN. After that, use the same name and PIN on any device and your game reloads.</p><label class="lab" for="sname">Your name</label><select id="sname"><option value="">Choose your name</option>${['Tyler (teacher test)'].concat(P87.ROSTER).map((n) => `<option>${esc(n)}</option>`).join('')}</select><label class="lab" for="spin">4-digit PIN</label><input id="spin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"><p class="note sm" id="shint">New player? Pick any 4 digits you will remember.</p><button class="btn big" id="sgo">Enter the Assembly Room</button><p class="err" id="serr"></p><p class="note">This preview runs on its own: computer classmates fill the room and everything is saved in this browser. Open a second tab and sign in as another name to see two players together. Teacher tools can set the class size up to 36.</p></div></div>`;
  $('#sname').addEventListener('change', (e) => { $('#shint').textContent = taken[e.target.value] ? 'Welcome back. Enter your PIN.' : 'New player? Pick any 4 digits you will remember.'; });
  $('#sgo').addEventListener('click', async () => {
    const name = $('#sname').value, pin = $('#spin').value.trim();
    if (!name) return ($('#serr').textContent = 'Choose your name.');
    if (!/^\d{4}$/.test(pin)) return ($('#serr').textContent = 'Your PIN is 4 digits.');
    const h = await P87.hashPin(name, pin);
    S = H.load();
    const ex = Object.values(S.players).find((p) => p.name === name && !p.bot);
    if (ex) { if (ex.pin !== h) return ($('#serr').textContent = 'That PIN does not match. Your teacher can reset it.'); setMe(ex.id); }
    else {
      const id = 'p' + P87.uid();
      save((s) => {
        const bot = Object.values(s.players).find((p) => p.bot && p.name === name); if (bot) delete s.players[bot.id];
        s.players[id] = { id, name, pin: h, bot: false, step: 1, where: 1, done: {}, data: {}, at: Date.now() };
        if (!Object.values(s.players).some((p) => p.bot)) P87.makeBots(s, name);
        P87.event(s, 'join', name + ' signed in.');
      });
      setMe(id);
    }
    start();
  });
}

function signInLive() {
  $('#app').hidden = true; $('#signin').hidden = false; $('#who').innerHTML = '';
  const ros = (H.roster || []).slice().sort((x, y) => x.name.localeCompare(y.name));
  $('#signin').innerHTML = `<div class="si">${fig('assembly')}<div><h2>Sign in to the Convention</h2><p>Pick your name from the class list. The first time, make a 4-digit PIN. After that, use the same name and PIN on any device and your game reloads.</p><label class="lab" for="sname">Your name</label><select id="sname"><option value="">Choose your name</option>${ros.map((r) => `<option value="${esc(r.pid)}">${esc(r.name)}</option>`).join('')}</select><label class="lab" for="spin">4-digit PIN</label><input id="spin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"><p class="note sm" id="shint">${ros.length ? 'New player? Pick any 4 digits you will remember.' : 'The class list is empty. Your teacher adds it in Teacher tools.'}</p><button class="btn" id="sgo">Enter the State House</button><p class="err" id="serr"></p></div></div>`;
  $('#sname').addEventListener('change', (e) => { const r = ros.find((x) => x.pid === e.target.value); $('#shint').textContent = r && r.claimed ? 'Welcome back. Enter your PIN.' : 'New player? Pick any 4 digits you will remember.'; });
  $('#sgo').addEventListener('click', async () => {
    const pid = $('#sname').value, pin = $('#spin').value.trim();
    if (!pid) return ($('#serr').textContent = 'Choose your name.');
    if (!/^\d{4}$/.test(pin)) return ($('#serr').textContent = 'Your PIN is 4 digits.');
    $('#sgo').disabled = true; $('#serr').textContent = '';
    let j; try { j = await H.signin(pid, pin); } catch (e) { j = { error: 'Could not reach the class server. Check your internet and try again.' }; }
    $('#sgo').disabled = false;
    if (j.error) return ($('#serr').textContent = j.error);
    S = H.load();
    if (!S.players[pid] || !S.players[pid].data) save((s) => { const had = s.players[pid]; s.players[pid] = Object.assign({ id: pid, name: j.name, bot: false, step: 1, where: 1, done: {}, data: {}, at: Date.now() }, had || {}); if (!had) P87.event(s, 'join', j.name + ' signed in.'); });
    setMe(pid); start();
  });
}

function renderAll() { renderRail(); renderSide(); renderStage(); }
function start() {
  if (LIVE && (!H.hasToken() || H.isTeacher())) meId = null;
  if (!me()) return signIn();
  $('#signin').hidden = true; $('#app').hidden = false;
  $('#who').innerHTML = `<span class="chipme"><b>${esc(me().name)}</b>${me().state ? ' · ' + esc(stName(me().state)) : ''}</span><button class="btn ghost sm" id="out">Sign out</button>`;
  $('#out').addEventListener('click', () => { setMe(''); if (LIVE) H.setToken(null); signIn(); });
  const p = me(); const n = Math.min(12, Math.max(1, p.where || 1)); cur = { step: n, screen: 0 };
  renderAll();
}

$('#tbtn').addEventListener('click', teacher);
$('#pbtn').addEventListener('click', projector);
H.subscribe((s) => { S = s; if (!me()) return; renderSide(); renderRail(); showAnnouncements(); if (liveHook) try { liveHook(); } catch (e) {} const w = $('#who .chipme'); if (w && me().state) w.innerHTML = `<b>${esc(me().name)}</b> · ${esc(stName(me().state))} · ${P87.influence(S, meId)} influence`; });
setInterval(() => { if (LIVE || !me() || document.hidden) return; const s = H.load(); if (P87.botTick(s, meId) | P87.botTick(s, meId)) { S = H.update((x) => Object.assign(x, s)); }
  if (Math.random() < 0.5) { const s2 = H.load(); if (P87.botReact(s2)) S = H.update((x) => Object.assign(x, s2)); } }, 2600);
setInterval(() => { if (me()) renderRail(); }, 30000);
start();
}
