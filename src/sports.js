// Each sport theme: surface drawing, where the move ends, wording, and the small
// "Off the clock" diagram. Colours live in style.css under :root[data-sport=…].
// Board viewBox is 640×420, mini diagram viewBox is 320×200.

// Shared "three players close down the ball carrier" diagram, reused by the team sports.
const press = {
  runs: ['M70 50 Q130 60 180 92', 'M60 150 Q120 140 178 112', 'M110 100 L170 102'],
  players: [
    { x: 70, y: 50, dx: -40, dy: -20 },
    { x: 60, y: 150, dx: -40, dy: 25 },
    { x: 110, y: 100, dx: -55, dy: 0 },
  ],
  carrier: { x: 200, y: 102 },
  ball: { x: 214, y: 112 },
};

export const sports = {
  football: {
    label: 'Football',
    emoji: '⚽',
    report: 'Match report',
    caption: 'The career so far, drawn as a passing move.',
    title: 'A tactics board showing five past jobs as players, linked by passes from 2022 to 2026, ending at goal: a full-time role in 2027.',
    goal: { x: 612, y: 210 },
    fulltime: { x: 606, y: 110 },
    field: `
      <rect width="640" height="420" rx="14" class="sv-board"/>
      <g class="sv-line" stroke-width="2">
        <rect x="20" y="20" width="600" height="380" rx="4"/>
        <line x1="320" y1="20" x2="320" y2="400"/>
        <circle cx="320" cy="210" r="52"/>
        <rect x="520" y="120" width="100" height="180"/>
        <rect x="580" y="170" width="40" height="80"/>
        <rect x="20" y="120" width="100" height="180"/>
        <rect x="20" y="170" width="40" height="80"/>
        <path d="M520 168a48 48 0 0 1 0 84"/>
        <path d="M120 168a48 48 0 0 0 0 84"/>
      </g>
      <rect x="8" y="182" width="12" height="56" class="sv-solid"/>`,
    target: `<rect x="620" y="182" width="12" height="56" class="sv-solid"/>`,
    mini: {
      ...press,
      aria: 'A small chalk diagram of a pressing move: three players closing down a ball carrier.',
      field: `
        <rect width="320" height="200" rx="12" class="sv-board"/>
        <g class="sv-line" stroke-width="2">
          <rect x="12" y="12" width="296" height="176" rx="3"/>
          <line x1="160" y1="12" x2="160" y2="188"/>
          <circle cx="160" cy="100" r="26"/>
        </g>`,
    },
  },

  basketball: {
    label: 'Basketball',
    emoji: '🏀',
    report: 'Box score',
    caption: 'The career so far, drawn as a fast break.',
    title: 'A basketball court showing five past jobs as players from 2022 to 2026, linked as one play: a long pass over half court, a swing to the corner, a pump fake and drive, a kick-out, and a pass back to the middle for a dunk: a full-time role in 2027.',
    // Outlet pass over half court, swing to the corner for a three, pump fake and
    // baseline drive, kick out to the far wing, back to the cutter for the dunk.
    players: [
      { x: 150, y: 300, lx: 0, ly: 42 }, // backcourt
      { x: 410, y: 165, lx: 0, ly: -28 }, // right wing, past half court
      { x: 560, y: 34, lx: -60, ly: 5 }, // top corner three
      { x: 440, y: 360, lx: -58, ly: 6 }, // far wing
      { x: 450, y: 200, lx: -58, ly: 6 }, // cutting into the middle
    ],
    route: [
      { to: 1 }, // long pass across the half-court line
      { to: 2 }, // out to the corner for three
      { to: [570, 140], kind: 'dribble' }, // pump fake, drive the baseline
      { to: 3 }, // kick out to the other side of the floor
      { to: 4 }, // back to the middle
      { to: 'goal', kind: 'shot' }, // dunk
    ],
    goal: { x: 584, y: 210 },
    fulltime: { x: 606, y: 413 },
    field: `
      <rect width="640" height="420" rx="14" class="sv-board"/>
      <rect x="20" y="150" width="140" height="120" class="sv-board2"/>
      <rect x="480" y="150" width="140" height="120" class="sv-board2"/>
      <circle cx="320" cy="210" r="52" class="sv-board2"/>
      <g class="sv-line" stroke-width="2">
        <rect x="20" y="20" width="600" height="380" rx="2"/>
        <line x1="320" y1="20" x2="320" y2="400"/>
        <circle cx="320" cy="210" r="52"/>
        <rect x="20" y="150" width="140" height="120"/>
        <rect x="480" y="150" width="140" height="120"/>
        <circle cx="160" cy="210" r="40"/>
        <circle cx="480" cy="210" r="40"/>
        <path d="M20 48H100A168 168 0 0 1 100 372H20"/>
        <path d="M620 48H540A168 168 0 0 0 540 372H620"/>
      </g>
      <g class="sv-line" stroke-width="4">
        <line x1="44" y1="188" x2="44" y2="232"/>
        <line x1="596" y1="188" x2="596" y2="232"/>
      </g>
      <circle cx="56" cy="210" r="9" class="sv-hoop" stroke-width="3"/>`,
    target: `<circle cx="584" cy="210" r="9" class="sv-hoop" stroke-width="3"/>`,
    mini: {
      ...press,
      aria: 'A small diagram of a half-court trap: three defenders closing down the ball handler.',
      field: `
        <rect width="320" height="200" rx="12" class="sv-board"/>
        <rect x="248" y="70" width="60" height="60" class="sv-board2"/>
        <g class="sv-line" stroke-width="2">
          <rect x="12" y="12" width="296" height="176" rx="2"/>
          <line x1="160" y1="12" x2="160" y2="188"/>
          <circle cx="160" cy="100" r="24"/>
          <rect x="248" y="70" width="60" height="60"/>
          <path d="M308 26H270A80 80 0 0 0 270 174H308"/>
        </g>
        <circle cx="294" cy="100" r="5" class="sv-hoop" stroke-width="2"/>`,
    },
  },

  hockey: {
    label: 'Ice hockey',
    emoji: '🏒',
    report: 'Game sheet',
    caption: 'The career so far, drawn as a breakout.',
    title: 'An ice hockey rink showing five past jobs as players from 2022 to 2026, linked as one play: a stretch pass over the red line, a cross-ice pass, a bank off the boards into the corner, a pass to the post, and a pass across the crease for a tap-in: a full-time role in 2027.',
    // Stretch pass over the red line, cross-ice pass over the blue line, bank off
    // the boards into the corner, out to the post, across the crease for a tap-in.
    players: [
      { x: 120, y: 290, lx: 0, ly: 42 }, // own zone
      { x: 360, y: 110, lx: 0, ly: -28 }, // neutral zone, past the red line
      { x: 430, y: 290, lx: -58, ly: 6 }, // inside the blue line, far side
      { x: 556, y: 352, lx: -50, ly: -24 }, // corner
      { x: 552, y: 262, lx: -58, ly: -10 }, // near post
    ],
    route: [
      { to: 1, bend: 40 }, // long stretch pass across the red line
      { to: 2, bend: -20 }, // across the ice and the blue line
      { to: 3, d: 'M430 290 L490 396 L556 352' }, // off the boards into the corner
      { to: 4, bend: 10 }, // out to the corner of the goal
      { to: 'goal', d: 'M552 262 Q522 212 558 168 L584 206' }, // across the crease, tap in
    ],
    goal: { x: 586, y: 210 },
    fulltime: { x: 588, y: 62 },
    field: `
      <rect width="640" height="420" rx="14" class="sv-board2"/>
      <rect x="20" y="20" width="600" height="380" rx="70" class="sv-board"/>
      <g fill="none">
        <line x1="62" y1="27" x2="62" y2="393" class="ln-red" stroke-width="2"/>
        <line x1="578" y1="27" x2="578" y2="393" class="ln-red" stroke-width="2"/>
        <line x1="225" y1="20" x2="225" y2="400" class="ln-blue" stroke-width="7"/>
        <line x1="415" y1="20" x2="415" y2="400" class="ln-blue" stroke-width="7"/>
        <line x1="320" y1="20" x2="320" y2="400" class="ln-red" stroke-width="5"/>
        <circle cx="320" cy="210" r="40" class="ln-blue" stroke-width="2"/>
        <circle cx="130" cy="115" r="36" class="ln-red" stroke-width="2"/>
        <circle cx="130" cy="305" r="36" class="ln-red" stroke-width="2"/>
        <circle cx="510" cy="115" r="36" class="ln-red" stroke-width="2"/>
        <circle cx="510" cy="305" r="36" class="ln-red" stroke-width="2"/>
      </g>
      <circle cx="320" cy="210" r="4" class="fill-blue"/>
      <circle cx="130" cy="115" r="4" class="fill-red"/>
      <circle cx="130" cy="305" r="4" class="fill-red"/>
      <circle cx="510" cy="115" r="4" class="fill-red"/>
      <circle cx="510" cy="305" r="4" class="fill-red"/>
      <path d="M62 186A24 24 0 0 1 62 234Z" class="sv-crease ln-red" stroke-width="1.5"/>
      <path d="M578 186A24 24 0 0 0 578 234Z" class="sv-crease ln-red" stroke-width="1.5"/>
      <rect x="48" y="198" width="14" height="24" fill="none" class="ln-red" stroke-width="3"/>
      <rect x="20" y="20" width="600" height="380" rx="70" fill="none" class="sv-boards" stroke-width="4"/>`,
    target: `<rect x="578" y="198" width="14" height="24" class="sv-net ln-red" stroke-width="3"/>`,
    mini: {
      ...press,
      aria: 'A small diagram of a forecheck: three skaters closing down the puck carrier.',
      field: `
        <rect width="320" height="200" rx="12" class="sv-board2"/>
        <rect x="12" y="12" width="296" height="176" rx="40" class="sv-board"/>
        <g fill="none">
          <line x1="160" y1="12" x2="160" y2="188" class="ln-red" stroke-width="3"/>
          <line x1="105" y1="12" x2="105" y2="188" class="ln-blue" stroke-width="5"/>
          <line x1="215" y1="12" x2="215" y2="188" class="ln-blue" stroke-width="5"/>
          <circle cx="160" cy="100" r="22" class="ln-blue" stroke-width="2"/>
        </g>
        <rect x="12" y="12" width="296" height="176" rx="40" fill="none" class="sv-boards" stroke-width="3"/>`,
    },
  },

  tennis: {
    label: 'Tennis',
    emoji: '🎾',
    report: 'Match stats',
    caption: 'The career so far, drawn as a rally.',
    title: 'A tennis court showing five past jobs as players, linked by shots from 2022 to 2026, ending in a winner: a full-time role in 2027.',
    // A rally across the net: corner to corner, middle to middle, then the
    // other corner to the other corner, where the winner lands.
    players: [
      { x: 100, y: 115, lx: 0, ly: -28 }, // left, top corner
      { x: 540, y: 115, lx: 0, ly: -28 }, // right, top corner
      { x: 100, y: 210, lx: 0, ly: 42 }, // left, middle
      { x: 540, y: 210, lx: 0, ly: 42 }, // right, middle
      { x: 100, y: 305, lx: 0, ly: 42 }, // left, bottom corner
    ],
    goal: { x: 540, y: 305 }, // winner: right, bottom corner
    fulltime: { x: 580, y: 400 },
    lateTarget: true, // the bounce mark only appears once the ball lands
    field: `
      <rect width="640" height="420" rx="14" class="sv-board"/>
      <rect x="60" y="90" width="520" height="240" class="sv-board2"/>
      <g class="sv-line" stroke-width="2">
        <rect x="60" y="90" width="520" height="240"/>
        <line x1="60" y1="120" x2="580" y2="120"/>
        <line x1="60" y1="300" x2="580" y2="300"/>
        <line x1="180" y1="120" x2="180" y2="300"/>
        <line x1="460" y1="120" x2="460" y2="300"/>
        <line x1="180" y1="210" x2="460" y2="210"/>
        <line x1="60" y1="210" x2="70" y2="210"/>
        <line x1="580" y1="210" x2="570" y2="210"/>
      </g>
      <line x1="320" y1="78" x2="320" y2="342" class="sv-net-line" stroke-width="4"/>
      <circle cx="320" cy="78" r="4" class="sv-solid"/>
      <circle cx="320" cy="342" r="4" class="sv-solid"/>`,
    target: `<ellipse cx="540" cy="305" rx="12" ry="6" class="sv-pass-fill" opacity=".8"/>`,
    mini: {
      aria: 'A small diagram of a rally: shots pulled from corner to corner.',
      field: `
        <rect width="320" height="200" rx="12" class="sv-board"/>
        <rect x="20" y="40" width="280" height="120" class="sv-board2"/>
        <g class="sv-line" stroke-width="2">
          <rect x="20" y="40" width="280" height="120"/>
          <line x1="20" y1="55" x2="300" y2="55"/>
          <line x1="20" y1="145" x2="300" y2="145"/>
          <line x1="85" y1="55" x2="85" y2="145"/>
          <line x1="235" y1="55" x2="235" y2="145"/>
          <line x1="85" y1="100" x2="235" y2="100"/>
        </g>
        <line x1="160" y1="32" x2="160" y2="168" class="sv-net-line" stroke-width="3"/>`,
      runs: ['M40 70 Q160 20 264 136', 'M286 134 Q170 186 64 132'],
      players: [
        { x: 36, y: 66, dx: -16, dy: 30 },
        { x: 288, y: 128, dx: 14, dy: -40 },
      ],
      carrier: null,
      ball: { x: 64, y: 132 },
    },
  },
};

export const sportIds = Object.keys(sports);
