// Playing cards as inline SVG, plus a small hand evaluator. Card codes are rank + suit: 'As', 'Th', '7c'.
window.Cards = (() => {
  const SUIT = {
    s: 'M50 5C57 25 92 42 92 66c0 15-13 24-25 21-6-1.5-11-6-13.5-11 1 9.5 5 16 12.5 20H34c7.5-4 11.5-10.5 12.5-20C44 81 39 85.5 33 87 21 90 8 81 8 66 8 42 43 25 50 5Z',
    h: 'M50 93C40 74 7 59 7 32 7 17 18 8 30 8c10 0 18 7 20 17C52 15 60 8 70 8c12 0 23 9 23 24 0 27-33 42-43 61Z',
    d: 'M50 4c10 19 23 35 37 46-14 11-27 27-37 46C40 77 27 61 13 50 27 39 40 23 50 4Z',
    c: 'M50 5c12 0 21 9.5 21 21 0 7-3.5 12-8 16 3-1.5 6-2 9-2 12 0 21 9.5 21 21S84 82 72 82c-8 0-15-4-19-10 1 11 5 19 13 24H34c8-5 12-13 13-24-4 6-11 10-19 10C16 82 7 72.5 7 61s9-21 21-21c3 0 6 .5 9 2-4.5-4-8-9-8-16C29 14.5 38 5 50 5Z'
  };
  const NAMES = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' };
  const RANKS = '23456789TJQKA';
  const WORD = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', T: 'ten', J: 'jack', Q: 'queen', K: 'king', A: 'ace' };
  const plural = r => WORD[r] === 'six' ? 'sixes' : WORD[r] + 's';
  const label = c => `${WORD[c[0]]} of ${NAMES[c[1]]}`;

  function svg(c, cls = '') {
    if (!c) return `<svg class="card back ${cls}" viewBox="0 0 250 350" role="img" aria-label="face-down card"><rect x="2" y="2" width="246" height="346" rx="17" fill="#fff6e6"/><rect x="14" y="14" width="222" height="322" rx="9" fill="#4a1636"/><rect x="24" y="24" width="202" height="302" rx="5" fill="none" stroke="#e5bf66" stroke-width="2.5"/><g transform="translate(125 175)" fill="none" stroke="#e5bf66"><circle r="62" stroke-width="3"/><circle r="50" stroke-width="1.5"/><path d="M0-88 60 0 0 88-60 0Z" stroke-width="1.5"/><path d="M0-128 88 0 0 128-88 0Z" stroke-width="1.5"/></g></svg>`;
    const [r, s] = c, ink = s === 'h' || s === 'd' ? '#b3262f' : '#1c0b14', t = r === 'T' ? '10' : r;
    const corner = `<text x="38" y="66" text-anchor="middle" font-size="${t === '10' ? 54 : 62}" letter-spacing="${t === '10' ? -5 : 0}">${t}</text><path transform="translate(20 80) scale(.36)" d="${SUIT[s]}"/>`;
    return `<svg class="card ${cls}" data-c="${c}" viewBox="0 0 250 350" role="img" aria-label="${label(c)}"><rect x="1.5" y="1.5" width="247" height="347" rx="17" fill="#fff8ea" stroke="#d9c3a4" stroke-width="1.5"/><g fill="${ink}" font-family="'Gilda Display',Georgia,serif">${corner}<g transform="rotate(180 125 175)">${corner}</g><path transform="translate(62 112) scale(1.26)" d="${SUIT[s]}"/></g></svg>`;
  }

  // score a five-card hand as [category, tiebreakers…]
  function five(h) {
    const v = h.map(c => RANKS.indexOf(c[0]) + 2).sort((a, b) => b - a), flush = h.every(c => c[1] === h[0][1]);
    const n = {}; v.forEach(x => n[x] = (n[x] || 0) + 1);
    const g = Object.entries(n).map(([k, c]) => [c, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), shape = g.map(x => x[0]).join(''), order = g.map(x => x[1]);
    let hi = 0; if (g.length === 5) { if (v[0] - v[4] === 4) hi = v[0]; else if (v.join() === '14,5,4,3,2') hi = 5; }
    if (flush && hi) return [8, hi]; if (shape === '41') return [7, ...order]; if (shape === '32') return [6, ...order];
    if (flush) return [5, ...v]; if (hi) return [4, hi]; if (shape === '311') return [3, ...order];
    if (shape === '221') return [2, ...order]; if (shape === '2111') return [1, ...order]; return [0, ...v];
  }
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
  function best(cards) {
    let top = null;
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
      const h = cards.filter((_, k) => k !== i && k !== j), s = five(h); if (!top || cmp(s, top.score) > 0) top = { score: s, cards: h };
    }
    return top;
  }
  function describe(s) {
    const r = x => RANKS[x - 2], w = x => WORD[r(x)], p = x => plural(r(x));
    return [() => `${w(s[1])} high`, () => `a pair of ${p(s[1])}`, () => `two pair, ${p(s[1])} and ${p(s[2])}`, () => `three of a kind, ${p(s[1])}`, () => `a straight, ${w(s[1])} high`,
      () => `a flush, ${w(s[1])} high`, () => `a full house, ${p(s[1])} full of ${p(s[2])}`, () => `four of a kind, ${p(s[1])}`, () => s[1] === 14 ? 'a royal flush' : `a straight flush, ${w(s[1])} high`][s[0]]();
  }
  const deck = () => [...RANKS].flatMap(r => [...'shdc'].map(s => r + s));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { svg, best, five, cmp, describe, deck, shuffle, label };
})();
