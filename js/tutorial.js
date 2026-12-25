// Tutorial: the step-through hand, the ranking cards and the practice deals.
{
  const $ = s => document.querySelector(s), money = n => n.toLocaleString('en-US');

  /* ---------- play a hand ---------- */
  // Seats run clockwise from the dealer button, which is you.
  const SEATS = [['You', 50, 86, 'me'], ['Small blind', 13, 68], ['Big blind', 16, 24], ['First to act', 50, 9], ['Middle seat', 84, 24], ['Next to button', 87, 68]];
  const MINE = ['Ah', 'Qh'], THEIRS = ['Ks', 'Qd'], BOARD = ['Kh', '8h', '3c', 'Qc', '2h'];
  const STEPS = [
    { t: 'The blinds go in', x: 'You have the dealer button. The two players to your left post forced bets, the small blind (100) and the big blind (200), so there is always something to play for.', board: 0, pot: 300, said: { 1: 'Posts 100', 2: 'Posts 200' }, act: [1, 2] },
    { t: 'Two cards each', x: 'Everyone gets two private cards. You look down at the ace and queen of hearts: two high cards of one suit, a strong start.', board: 0, pot: 300, deal: 1, said: { 1: '100', 2: '200' }, act: [0] },
    { t: 'First betting round', x: 'Play starts left of the big blind. Two players fold, the next raises to 500, and you call. The small blind folds and the big blind calls. Three of you go on.', board: 0, pot: 1600, deal: 1, said: { 0: 'Calls 500', 1: 'Folds', 2: 'Calls 500', 3: 'Folds', 4: 'Folds', 5: 'Raises to 500' }, out: [1, 3, 4], act: [0, 2, 5] },
    { t: 'The flop', x: 'Three shared cards land. You have four hearts and need one more for a flush. The big blind checks, your opponent bets 800, you call, and the big blind folds.', board: 3, pot: 3200, deal: 1, said: { 0: 'Calls 800', 2: 'Folds', 5: 'Bets 800' }, out: [1, 2, 3, 4], act: [0, 5] },
    { t: 'The turn', x: 'A fourth shared card, the queen of clubs. You now have a pair of queens and still need a heart. You both check, so nothing is added to the pot.', board: 4, pot: 3200, deal: 1, said: { 0: 'Checks', 5: 'Checks' }, out: [1, 2, 3, 4], act: [0, 5] },
    { t: 'The river', x: 'The last card is the two of hearts, and it completes your flush. With the ace of hearts, no hand can beat you here. Your opponent bets 1,500, you raise to 4,500 and get called.', board: 5, pot: 12200, deal: 1, said: { 0: 'Raises to 4,500', 5: 'Calls 4,500' }, out: [1, 2, 3, 4], act: [0, 5] },
    { t: 'Showdown', x: 'Both hands turn over. Your opponent has two pair, kings and queens. Your ace-high flush beats it, and the 12,200 pot is yours.', board: 5, pot: 12200, deal: 1, show: 1, said: { 0: 'Wins 12,200', 5: 'Two pair' }, out: [1, 2, 3, 4], act: [0] }
  ];
  const felt = $('#felt'), dots = $('#dots'); let step = 0, shown = -1;
  dots.innerHTML = STEPS.map((s, i) => `<button type="button" aria-label="Step ${i + 1}: ${s.t}" data-i="${i}"></button>`).join('');
  const go = i => {
    step = Math.max(0, Math.min(STEPS.length - 1, i)); const s = STEPS[step], out = s.out || [];
    const win = s.show ? Cards.best([...MINE, ...BOARD]).cards : [];
    const seats = SEATS.map(([n, x, y, me], k) => {
      const live = s.deal && !out.includes(k), cards = !live ? '' : me ? MINE.map(c => Cards.svg(c, win.includes(c) ? 'win' : '')).join('') : k === 5 && s.show ? THEIRS.map(c => Cards.svg(c)).join('') : Cards.svg() + Cards.svg();
      return `<div class="seat ${me || ''} ${s.act.includes(k) ? 'act' : ''} ${out.includes(k) ? 'out' : ''}" style="left:${x}%;top:${y}%"><div class="hold">${cards}</div><b>${n}</b><i>${s.said[k] || ''}</i></div>`;
    }).join('');
    const board = BOARD.map((c, k) => k < s.board ? Cards.svg(c, win.includes(c) ? 'win' : '').replace('<svg', k < shown ? '<svg style="animation:none"' : '<svg') : '<span></span>').join('');
    felt.innerHTML = `<div class="board">${board}</div><div class="pot">Pot ${money(s.pot)}</div><div class="button" title="Dealer button" style="left:31%;top:81%">D</div>${seats}`;
    shown = s.board; $('#say-title').textContent = s.t; $('#say-text').textContent = s.x;
    $('#prev').disabled = step === 0; $('#next').textContent = step === STEPS.length - 1 ? 'Deal again' : 'Next';
    [...dots.children].forEach((d, k) => k === step ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'));
  };
  $('#next').onclick = () => go(step === STEPS.length - 1 ? 0 : step + 1); $('#prev').onclick = () => go(step - 1);
  dots.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  go(0);

  /* ---------- multi-table tournament ---------- */
  // An example field of 72 with 20,000 chips each. seats lists how many sit at each table still running.
  const CHIPS = 72 * 20000, STAGES = [
    { n: 'Start', t: 'Every seat is full', x: 'Stacks are deep compared with the blinds, so you can wait for good spots. There is no need to win the tournament in the first hour.', seats: [8, 8, 8, 8, 8, 8, 8, 8, 8], sb: 100, bb: 200 },
    { n: 'Middle', t: 'Tables start to break', x: 'As players bust, the staff close tables and move the people left into empty seats. Blinds now take a real bite, so folding forever stops working.', seats: [8, 8, 8, 8, 8], sb: 500, bb: 1000 },
    { n: 'Bubble', t: 'One away from the money', x: 'With 13 left and 12 places paid, the next player out gets nothing. Short stacks tighten up, and big stacks can push them around.', seats: [7, 6], sb: 1000, bb: 2000 },
    { n: 'Final table', t: 'The final table', x: 'The last players sit together. Each place higher is usually worth more than the one before, so watch the other stacks as closely as your cards.', seats: [8], sb: 2000, bb: 4000 },
    { n: 'Heads-up', t: 'Two players left', x: 'You post a blind every hand and face one opponent, so far more hands are worth playing. One of you ends up with every chip in the room.', seats: [2], sb: 3000, bb: 6000 }
  ];
  const stages = $('#stages'), room = $('#room');
  stages.innerHTML = STAGES.map((s, i) => `<button type="button" data-i="${i}">${s.n}</button>`).join('');
  // the nine tables are drawn once, so seats can fade as the field shrinks
  room.innerHTML = Array.from({ length: 9 }, () => `<div class="mini">${Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return `<i style="left:${50 + 42 * Math.sin(a)}%;top:${50 - 40 * Math.cos(a)}%"></i>`; }).join('')}</div>`).join('');
  const stage = i => {
    const s = STAGES[i], players = s.seats.reduce((a, b) => a + b), avg = Math.round(CHIPS / players), tables = s.seats.length;
    [...room.children].forEach((t, k) => { t.classList.toggle('shut', k >= tables); [...t.children].forEach((d, j) => d.classList.toggle('on', j < (s.seats[k] || 0))); });
    [...stages.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    room.setAttribute('aria-label', `${players} players at ${tables} of 9 tables`);
    $('#mtt-title').textContent = s.t; $('#mtt-text').textContent = s.x;
    $('#mtt-players').textContent = `${players} of 72`; $('#mtt-tables').textContent = tables;
    $('#mtt-blinds').textContent = `${money(s.sb)} / ${money(s.bb)}`; $('#mtt-stack').textContent = `${money(avg)}, or ${Math.round(avg / s.bb)} big blinds`;
  };
  stages.onclick = e => { const b = e.target.closest('button'); if (b) stage(+b.dataset.i); };
  stage(0);

  /* ---------- rankings ---------- */
  document.querySelectorAll('.five').forEach(f => { f.innerHTML = f.dataset.cards.split(' ').map((c, i) => Cards.svg(c, i < +f.dataset.live ? '' : 'dim')).join(''); });

  /* ---------- practice ---------- */
  const deal = $('#deal'), verdict = $('#verdict'); let hand, streak = 0;
  const cap = s => s[0].toUpperCase() + s.slice(1), row = (cs, use) => `<div class="row">${cs.map(c => Cards.svg(c, use && !use.includes(c) ? 'dim' : '')).join('')}</div>`;
  const draw = picked => {
    const { a, b, board, A, B, win } = hand, done = picked !== undefined, use = done ? (win === 'b' ? B : A).cards : null, off = done ? 'disabled' : '';
    const cls = w => done && win === w ? 'right' : '';
    deal.innerHTML = `<button type="button" data-p="a" class="${cls('a')}" ${off}>${row(a, win === 'a' ? use : null)}Player one</button>
      <div class="mid"><div class="common">${row(board, use)}</div><button type="button" data-p="split" class="${cls('split')}" ${off}>Split pot</button></div>
      <button type="button" data-p="b" class="${cls('b')}" ${off}>${row(b, win === 'b' ? use : null)}Player two</button>`;
  };
  const next = () => {
    do { const d = Cards.shuffle(Cards.deck()); hand = { a: d.slice(0, 2), b: d.slice(2, 4), board: d.slice(4, 9) }; hand.A = Cards.best([...hand.a, ...hand.board]); hand.B = Cards.best([...hand.b, ...hand.board]); }
    while (Math.max(hand.A.score[0], hand.B.score[0]) < 1);                       // skip deals where nobody has even a pair
    const c = Cards.cmp(hand.A.score, hand.B.score); hand.win = c > 0 ? 'a' : c < 0 ? 'b' : 'split'; draw(); verdict.textContent = '';
  };
  deal.onclick = e => {
    const p = e.target.closest('button')?.dataset.p; if (!p || !hand) return; const ok = p === hand.win; streak = ok ? streak + 1 : 0; draw(p);
    const a = Cards.describe(hand.A.score), b = Cards.describe(hand.B.score);
    const kick = a === b && hand.win !== 'split' ? ' The hands match, so the next highest card decides it.' : '';
    const why = hand.win === 'split' ? `Both players have ${a}, card for card.` : `Player one has ${a}. Player two has ${b}.${kick}`;
    verdict.innerHTML = ''; const s = document.createElement('span'); s.textContent = `${ok ? 'Correct.' : 'Not this time.'} ${cap(why)}${streak > 1 ? ` That is ${streak} in a row.` : ''}`;
    const n = document.createElement('button'); n.type = 'button'; n.className = 'btn'; n.textContent = 'Next deal'; n.onclick = () => { next(); deal.querySelector('button').focus({ preventScroll: true }); }; verdict.append(s, n); n.focus({ preventScroll: true });
  };
  next();
}
