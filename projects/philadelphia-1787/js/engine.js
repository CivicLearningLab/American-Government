/* Philadelphia 1787: game rules. Seats, computer classmates, votes, tallies and scores.
   No screens here. app.js draws everything. */
(function () {
  const H = P87.hub;
  const ST = Object.fromEntries(P87.STATES.map((s) => [s.id, s]));
  P87.ST = ST;
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  P87.rnd = rnd;
  const uid = () => Math.random().toString(36).slice(2, 9);
  P87.uid = uid;

  /* Seats: one per state, then a second seat for big states while the class is larger than 12. */
  P87.seats = (n) => {
    const s = P87.STATES.map((x) => x.id);
    /* Extra seats follow the real delegations: the biggest states fill up first. */
    const order = ['VA', 'PA', 'MA', 'NC', 'NY', 'SC', 'MD', 'CT', 'NJ', 'GA', 'DE', 'NH'];
    for (let round = 0; s.length < n && round < 3; round++) order.slice(0, round === 0 ? 12 : 6).forEach((id) => { if (s.length < n) s.push(id); });
    return s;
  };
  P87.drawState = (S) => {
    const taken = {}; Object.values(S.players).forEach((p) => { if (p.state) taken[p.state] = (taken[p.state] || 0) + 1; });
    const seats = P87.seats(Math.max(S.game.classSize, Object.keys(S.players).length));
    const open = {}; seats.forEach((id) => (open[id] = (open[id] || 0) + 1));
    Object.keys(taken).forEach((id) => (open[id] -= taken[id]));
    const empty = Object.keys(open).filter((id) => open[id] > 0 && !taken[id]);
    const any = Object.keys(open).filter((id) => open[id] > 0);
    return rnd(empty.length ? empty : any.length ? any : P87.STATES.map((x) => x.id));
  };

  P87.event = (S, type, text, from) => S.events.push({ id: uid(), type, text, from: from || 'The Convention', at: Date.now() });

  /* ---------- Computer classmates ---------- */
  P87.makeBots = (S, humanName) => {
    Object.values(S.players).filter((p) => p.bot).forEach((p) => delete S.players[p.id]);
    S.votes = S.votes.filter((v) => S.players[v.pid]);
    S.posts = S.posts.filter((v) => S.players[v.pid]);
    const humans = Object.values(S.players).filter((p) => !p.bot).length;
    const names = P87.ROSTER.filter((n) => n !== humanName && !Object.values(S.players).some((p) => p.name === n));
    const want = Math.max(0, S.game.classSize - humans);
    for (let i = 0; i < want && i < names.length; i++) {
      const p = { id: 'b' + uid(), name: names[i], bot: true, step: 1, done: {}, data: {}, at: Date.now() };
      S.players[p.id] = p;
      p.state = P87.drawState(S); p.data.bloc = P87.BLOCS.find((b) => b.members.includes(p.state)).id;
    }
  };

  const npcChoice = (vote, st) => {
    const V = P87.VOTES[vote]; let c = V.npc && V.npc[st];
    if (!c && st === 'NH') c = V.npc && V.npc.CT;
    if (!c || c === 'divided') c = V.opts ? rnd(V.opts).id : null;
    return c;
  };
  P87.npcChoice = npcChoice;

  P87.castVote = (S, pid, vote, choice) => {
    const p = S.players[pid]; if (!p) return;
    S.votes = S.votes.filter((v) => !(v.pid === pid && v.v === vote));
    S.votes.push({ pid, v: vote, c: choice, st: p.state, at: Date.now() });
  };
  P87.myVote = (S, pid, vote) => (S.votes.find((v) => v.pid === pid && v.v === vote) || {}).c;

  P87.botChoice = (S, p, vote) => {
    if (vote === 'presiding') return Math.random() < 0.8 ? 'npc:washington' : rnd(Object.keys(S.players));
    if (vote === 'preamble') return Math.random() < 0.85 ? 'morris' : 'states';
    if (vote === 'sign') return (['VA', 'MA'].includes(p.state) && Math.random() < 0.3) ? 'refuse' : 'sign';
    if (vote === 'ratify') return 'yes';
    if (vote === 'count') return rnd(['none', 'none', 'none', '35', 'full']);
    if (vote === 'trade') return rnd(['now', 'now', 'now', '1808']);
    return npcChoice(vote, p.state);
  };
  /* Make sure every computer classmate has voted on this question (used before a reveal). */
  P87.botsCatchUp = (S, vote) => Object.values(S.players).filter((p) => p.bot).forEach((p) => P87.botsCatchUpOne(S, p, vote));
  P87.botsCatchUpOne = (S, b, vote) => { if (!P87.myVote(S, b.id, vote)) { const c = P87.botChoice(S, b, vote); if (c) P87.castVote(S, b.id, vote, c); } };

  /* One state, one vote. Two delegates who disagree = divided, which does not count. */
  P87.tally = (S, vote) => {
    const V = P87.VOTES[vote];
    if (V.personal) {
      const counts = {}; S.votes.filter((v) => v.v === vote).forEach((v) => (counts[v.c] = (counts[v.c] || 0) + 1));
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const winner = sorted.length && (sorted.length === 1 || sorted[0][1] > sorted[1][1]) ? sorted[0][0] : null;
      return { by: {}, counts, winner, deadlock: !winner, personal: true, total: sorted.reduce((n, x) => n + x[1], 0) };
    }
    const by = {};
    P87.STATES.forEach((s) => {
      const ps = Object.values(S.players).filter((p) => p.state === s.id);
      if (ps.length) {
        const cs = ps.map((p) => P87.myVote(S, p.id, vote)).filter(Boolean);
        if (!cs.length) by[s.id] = 'waiting';
        else if (cs.length < ps.length) by[s.id] = 'waiting';
        else {
          /* As in 1787: the majority of a state's delegates casts its vote. An even split means divided. */
          const n = {}; cs.forEach((c) => (n[c] = (n[c] || 0) + 1));
          const top = Object.entries(n).sort((a, b) => b[1] - a[1]);
          by[s.id] = top.length > 1 && top[0][1] === top[1][1] ? 'divided' : top[0][0];
        }
      } else {
        const c = V.npc ? V.npc[s.id] : null;
        by[s.id] = c || 'absent';
      }
    });
    const counts = {};
    Object.values(by).forEach((c) => { if (!['divided', 'absent', 'waiting'].includes(c)) counts[c] = (counts[c] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const winner = sorted.length && (sorted.length === 1 || sorted[0][1] > sorted[1][1]) ? sorted[0][0] : null;
    return { by, counts, winner, deadlock: !winner };
  };
  P87.outcome = (S, vote) => P87.tally(S, vote).winner;

  /* ---------- Bot ticks: computer classmates move through the steps behind the player ---------- */
  P87.botTick = (S, meId) => {
    const me = S.players[meId]; if (!me) return false;
    const cap = Math.max(me.step || 1, 1);
    const lag = Object.values(S.players).filter((p) => p.bot && (p.step || 1) <= cap && !(p.done[cap]));
    if (!lag.length) return false;
    const b = rnd(lag); const k = b.step || 1;
    botDoStep(S, b, k);
    b.done[k] = true; b.at = Date.now();
    if (k < cap) b.step = k + 1;
    return true;
  };
  /* ---------- The Hall ---------- */
  P87.botPos = (S, b, topic) => {
    const F = P87.FLOOR[topic];
    const m = { plan: () => npcChoice('plan', b.state), rep: () => (Math.random() < 0.35 ? 'both' : npcChoice('senate', b.state)), exec: () => npcChoice('exec_one', b.state), powers: () => npcChoice('necprop', b.state), sign: () => P87.botChoice(S, b, 'sign'), pitch: () => (b.data.rank || [])[0] };
    const c = m[topic] && m[topic]();
    return F.pos.some((p) => p.id === c) ? c : rnd(F.pos).id;
  };
  P87.speak = (S, pid, topic, pos, why, re) => {
    S.speeches = S.speeches || [];
    if (!re) S.speeches = S.speeches.filter((x) => !(x.pid === pid && x.topic === topic && !x.re));
    S.speeches.push({ id: uid(), pid, fn: S.players[pid] ? S.players[pid].name : '', st: S.players[pid] ? S.players[pid].state : '', topic, pos: pos || null, why: P87.clean(why), re: re || null, hear: [], order: [], at: Date.now() });
  };
  P87.botSpeak = (S, b, topic) => {
    S.speeches = S.speeches || [];
    if (S.speeches.some((x) => x.pid === b.id && x.topic === topic && !x.re)) return;
    const pos = P87.botPos(S, b, topic); const rs = P87.FLOOR[topic].bot[pos] || ['it is what my legislature asked of me.'];
    P87.speak(S, b.id, topic, pos, 'Because ' + rnd(rs), null);
  };
  P87.react = (S, pid, sid, kind) => {
    const sp = (S.speeches || []).find((x) => x.id === sid); if (!sp || sp.pid === pid) return;
    const had = sp[kind].includes(pid);
    sp.hear = sp.hear.filter((x) => x !== pid); sp.order = sp.order.filter((x) => x !== pid);
    if (!had) sp[kind].push(pid);
  };
  /* A computer classmate cheers or objects to a recent speech, by whether it agrees. */
  P87.botReact = (S) => {
    const bots = Object.values(S.players).filter((p) => p.bot); const sps = (S.speeches || []).filter((x) => !x.re && !x.hidden).slice(-25);
    if (!bots.length || !sps.length) return false;
    const b = rnd(bots), sp = rnd(sps); if (sp.pid === b.id || sp.hear.includes(b.id) || sp.order.includes(b.id)) return false;
    const mine = (S.speeches || []).find((x) => x.pid === b.id && x.topic === sp.topic && !x.re);
    const agree = mine ? mine.pos === sp.pos : Math.random() < 0.6;
    P87.react(S, b.id, sp.id, agree || Math.random() < 0.25 ? 'hear' : 'order');
    if (!agree && Math.random() < 0.15) P87.speak(S, b.id, sp.topic, null, rnd(['With respect, my state sees it the other way.', 'The gentleman forgets the small states.', 'And who pays for all this?', 'That is exactly what a king would want.', 'Hear the other side before you vote.']), sp.id);
    return true;
  };
  P87.influence = (S, pid) => {
    const sp = (S.speeches || []).filter((x) => !x.hidden);
    const mine = sp.filter((x) => x.pid === pid);
    const given = sp.reduce((n, x) => n + (x.hear.includes(pid) || x.order.includes(pid) ? 1 : 0), 0);
    return mine.filter((x) => !x.re).length * 3 + mine.filter((x) => x.re).length * 2 + Math.min(given, 14);
  };

  function botDoStep(S, b, k) {
    Object.keys(P87.FLOOR).forEach((t) => { if (P87.FLOOR[t].step === k) P87.botSpeak(S, b, t); });
    const st = ST[b.state]; const sz = st.size === 'large' ? 'large' : st.size === 'small' ? 'small' : 'mid';
    if (k === 2) {
      b.data.rank = P87.ISSUES.map((i) => i.id).sort(() => Math.random() - 0.5);
      S.posts.push({ id: uid(), pid: b.id, kind: 'pitch', text: rnd(P87.BOT.pitches[sz]), at: Date.now() });
    }
    if (k === 3) { P87.botsCatchUpOne(S, b, 'presiding'); b.data.bloc = P87.BLOCS.find((x) => x.members.includes(b.state)).id; }
    if (k === 4) { P87.botsCatchUpOne(S, b, 'plan'); if (Math.random() < 0.6) S.posts.push({ id: uid(), pid: b.id, kind: 'plan', text: rnd(P87.BOT.pitches[sz]), at: Date.now() }); }
    if (k === 5) { ['senate', 'compromise'].forEach((v) => P87.botsCatchUpOne(S, b, v)); }
    if (k === 6) ['exec_one', 'exec_term', 'exec_choose', 'exec_veto'].forEach((v) => P87.botsCatchUpOne(S, b, v));
    if (k === 7) ['count', 'trade'].forEach((v) => P87.botsCatchUpOne(S, b, v));
    if (k === 8) P87.botsCatchUpOne(S, b, 'necprop');
    if (k === 9) P87.botsCatchUpOne(S, b, 'preamble');
    if (k === 10) P87.botsCatchUpOne(S, b, 'sign');
    if (k === 11) P87.botsCatchUpOne(S, b, 'ratify');
  }
  /* ---------- Messages ---------- */
  P87.clean = (t) => { let x = String(t || '').slice(0, 140); P87.BADWORDS.forEach((w) => { x = x.replace(new RegExp(w, 'gi'), '•••'); }); return x; };
  P87.blocOf = (S, p) => p.data.bloc || null;
  P87.sendMsg = (S, from, to, text) => {
    S.messages.push({ id: uid(), from, fn: S.players[from] ? S.players[from].name : '', to, text: P87.clean(text), at: Date.now(), hidden: false });
  };

  /* ---------- Scores ---------- */
  P87.goalMet = (S, g, stId, p) => {
    const o = (v) => P87.outcome(S, v);
    const compromise = o('compromise') === 'yes';
    const powers = (S.game.outcomes.powers || []);
    const order = ratifyOrder(S);
    switch (g) {
      case 'equal_senate': return compromise || o('senate') === 'equal' || o('plan') === 'nj';
      case 'house_population': return compromise || o('senate') === 'pop' || o('plan') === 'va';
      case 'virginia_plan': return o('plan') === 'va';
      case 'nj_plan': return o('plan') === 'nj';
      case 'compromise': return compromise;
      case 'congress_trade': return powers.includes('trade');
      case 'strong_tax': return powers.includes('tax');
      case 'strong_army': return powers.includes('army');
      case 'single_exec': return o('exec_one') === 'one';
      case 'state_power': return o('necprop') === 'no';
      case 'bill_of_rights': return !!(p && P87.myVote(S, p.id, 'sign') === 'refuse');
      case 'ratify_first': return order[0] === stId;
      case 'ratify_ninth': return order[8] === stId;
      case 'end_trade': return ['now', '1808'].includes(o('trade'));
      default: return false;
    }
  };
  function ratifyOrder(S) {
    return P87.RATIFY.map((r) => r[0]).filter((id) => {
      const t = P87.tally(S, 'ratify').by[id];
      return t === 'yes' || t === 'absent' || t === 'waiting';
    });
  }
  P87.ratifyOrder = ratifyOrder;
  P87.statePoints = (S, stId, p) => ST[stId].goals.reduce((n, g) => n + (P87.GOALS[g].pts && P87.goalMet(S, g, stId, p) ? 1 : 0), 0);
  P87.badges = (S, p) => {
    const b = [];
    const sp = (S.speeches || []).filter((x) => x.pid === p.id);
    if (sp.some((x) => x.hear.length >= 3)) b.push(['Orator', 'Gave a speech that drew three or more cheers']);
    if (sp.some((x) => x.re)) b.push(['Debater', 'Answered a classmate’s speech']);
    if (p.data.bloc) b.push(['Bloc member', 'Joined a bloc']);
    if (p.data.termsAccepted) b.push(['Dealmaker', 'Built a compromise both sides accepted']);
    if (sp.filter((x) => !x.re).length >= 5) b.push(['Voice of the people', 'Rose to speak in five debates']);
    if (S.game.presiding === p.id) b.push(['The gavel', 'Elected presiding officer']);
    return b;
  };
})();

/* ---------- Seals: earned by taking part. Each has a code word students copy into the workbook
   and type into the Canvas quiz, where each correct code is worth its points. Codes are new for each game. ---------- */
(function () {
  const done = (p, n) => !!(p.done && p.done[n]);
  const sp = (S, p) => (S.speeches || []).filter((x) => x.pid === p.id && !x.hidden);
  // Every seal depends only on the student's own actions, so anyone who takes part can earn all 60 points.
  P87.SEALS = [
    { id: 'arrive', name: 'Present and accounted for', pts: 10, need: 'Finish steps 1 to 11 before each one closes', prog: (S, p) => [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((n) => done(p, n) && (S.game.openAll || !p.onTime || p.onTime[n] !== false)).length, 11] },
    { id: 'orator', name: 'Orator', pts: 14, need: 'Rise to speak in all 7 debates', prog: (S, p) => [new Set(sp(S, p).filter((x) => !x.re).map((x) => x.topic)).size, 7] },
    { id: 'listener', name: 'Fair hearing', pts: 8, need: 'React to 14 classmates’ speeches (2 in each debate)', prog: (S, p) => [(S.speeches || []).filter((x) => x.hear.includes(p.id) || x.order.includes(p.id)).length, 14] },
    { id: 'debater', name: 'Debater', pts: 10, need: 'Answer 3 classmates’ speeches', prog: (S, p) => [sp(S, p).filter((x) => x.re).length, 3] },
    { id: 'deal', name: 'Dealmaker', pts: 6, need: 'Get both sides to accept a compromise', prog: (S, p) => [p.data.termsAccepted ? 1 : 0, 1] },
    { id: 'record', name: 'On the record', pts: 6, need: 'Sign or refuse, and speak on it', prog: (S, p) => [(P87.myVote(S, p.id, 'sign') ? 1 : 0) + (sp(S, p).some((x) => x.topic === 'sign' && !x.re) ? 1 : 0), 2] },
    { id: 'press', name: 'Stop the presses', pts: 6, need: 'Build your Gazette front page', prog: (S, p) => [p.data.gazette ? 1 : 0, 1] }
  ];
  const WORDS = ['QUILL', 'LANTERN', 'GAVEL', 'PARCHMENT', 'INKWELL', 'CANDLE', 'LIBERTY', 'COMPASS', 'BELL', 'MUSKET', 'TRICORN', 'LEDGER', 'SEAL', 'HARBOR', 'ANCHOR', 'CHARTER'];
  P87.sealCodes = (S) => {
    if (!S.game.codes) {
      const w = WORDS.slice().sort(() => Math.random() - 0.5);
      S.game.codes = Object.fromEntries(P87.SEALS.map((s, i) => [s.id, w[i] + '-' + (10 + Math.floor(Math.random() * 90))]));
    }
    return S.game.codes;
  };
  P87.sealStatus = (S, p) => P87.SEALS.map((s) => { const [n, of] = s.prog(S, p); return Object.assign({}, s, { n: Math.min(n, of), of, earned: n >= of }); });
  P87.sealPoints = (S, p) => P87.sealStatus(S, p).reduce((t, s) => t + (s.earned ? s.pts : 0), 0);
})();
