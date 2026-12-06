// Story data for The Lantern Keeper's Last Tide: items, hotspots, dialogue.
// The puzzle chain is told by the harbour itself: Tam remembers what Mira has
// done, the tide chart names what the lamp needs, and every object is found
// where its owner would keep it.
export const ITEMS = {
  matches: { name: 'Box of matches', look: 'Dry matches, kept in a tin that once held mints. Enough for one good flame — or several bad ones.' },
  chart: { name: 'Tide chart', look: 'Tonight: storm tide at nine, and the mail boat due through the reef. In Grandmother\'s hand: "Lamp wants oil, a crank, and a trimmed wick. In that order, Mira."' },
  key: { name: 'Boathouse key', look: 'Brass, warm from under the mat, with a cork float so it can\'t drown. Tam thinks of everything except where he put it.' },
  oar: { name: 'Sturdy oar', look: 'Ash wood, worn smooth. Good for rowing, and for persuading nailed-down lids.' },
  oil: { name: 'Flask of lamp oil', look: 'Heavy, golden, smells of paraffin and patience. The reservoir will drink the lot.' },
  knife: { name: 'Bench knife', look: 'Short, sharp, honest. Made for trimming wicks and cutting twine.' },
  crank: { name: 'Lamp crank', look: 'Brass crank with a wooden handle polished by forty years of keepers\' hands.' },
};
export const HOTSPOTS = {
  dock: [
    { id: 'tam', label: 'Old Tam, ferryman', x: 726, y: 318, w: 116, h: 196, stand: [690, 516], verb: 'Talk to' },
    { id: 'cat', label: 'Biscuit the cat', x: 872, y: 470, w: 104, h: 64, stand: [842, 532], verb: 'Pet' },
    { id: 'boathouseDoor', label: 'Boathouse door', x: 192, y: 336, w: 82, h: 138, stand: [232, 516], verb: 'Open' },
    { id: 'mat', label: 'Woven doormat', x: 180, y: 470, w: 110, h: 28, stand: [232, 524], verb: 'Look under' },
    { id: 'boat', label: 'S.S. Biscuit, Tam\'s boat', x: 392, y: 282, w: 244, h: 196, stand: [512, 528], verb: 'Look at' },
    { id: 'oar', label: 'Sturdy oar', x: 606, y: 398, w: 76, h: 120, stand: [624, 528], verb: 'Take', hideIf: 'tookOar' },
    { id: 'lighthouseDoor', label: 'Lighthouse door', x: 1032, y: 402, w: 62, h: 72, stand: [1046, 516], verb: 'Enter' },
    { id: 'lampTop', label: 'The lamp', x: 1000, y: 40, w: 124, h: 112, stand: [1046, 516], verb: 'Look at' },
    { id: 'sea', label: 'Storm sea and the reef', x: 330, y: 348, w: 560, h: 84, stand: [612, 528], verb: 'Look at' },
  ],
  boathouse: [
    { id: 'oil', label: 'Flask of lamp oil', x: 426, y: 188, w: 56, h: 80, stand: [452, 520], verb: 'Take', hideIf: 'tookOil' },
    { id: 'crate', label: 'Crate marked LAMP PARTS', x: 696, y: 330, w: 178, h: 204, stand: [784, 540], verb: 'Open' },
    { id: 'knife', label: 'Bench knife', x: 318, y: 380, w: 92, h: 36, stand: [392, 520], verb: 'Take', hideIf: 'tookKnife' },
    { id: 'bench', label: 'Workbench and charts', x: 110, y: 368, w: 280, h: 66, stand: [300, 524], verb: 'Look at' },
    { id: 'shelves', label: 'Shelves of jars', x: 76, y: 96, w: 420, h: 176, stand: [280, 520], verb: 'Look at' },
    { id: 'stove', label: 'Stove and kettle', x: 1016, y: 392, w: 122, h: 140, stand: [1036, 540], verb: 'Look at' },
    { id: 'window', label: 'Round window', x: 950, y: 78, w: 224, h: 224, stand: [1036, 524], verb: 'Look out' },
    { id: 'dockDoor', label: 'Door to the dock', x: 24, y: 352, w: 72, h: 182, stand: [110, 532], verb: 'Leave' },
  ],
  lamp: [
    { id: 'lens', label: 'The great lens', x: 512, y: 112, w: 256, h: 300, stand: [640, 540], verb: 'Light' },
    { id: 'reservoir', label: 'Oil reservoir', x: 446, y: 410, w: 104, h: 110, stand: [520, 540], verb: 'Fill' },
    { id: 'socket', label: 'Crank socket', x: 738, y: 424, w: 84, h: 84, stand: [760, 540], verb: 'Fit crank' },
    { id: 'wick', label: 'The wick', x: 596, y: 238, w: 88, h: 84, stand: [640, 540], verb: 'Trim' },
    { id: 'reefChart', label: 'Reef chart', x: 92, y: 132, w: 140, h: 142, stand: [220, 524], verb: 'Read' },
    { id: 'stairs', label: 'Stairs down', x: 1106, y: 366, w: 108, h: 168, stand: [1080, 540], verb: 'Descend' },
    { id: 'shipWindow', label: 'The mail boat, out on the reef', x: 120, y: 180, w: 240, h: 240, stand: [300, 532], verb: 'Look at' },
  ],
};
export function tamLines(s) {
  if (s.lit) return [
    ['Tam', 'There she goes. Steady as a heartbeat. You\'re a keeper now, Mira — no "apprentice" about it.'],
    ['Mira', 'We did it, Tam.'],
    ['Tam', 'You did it. I supervised from a stool, which is the senior rank.'],
  ];
  if (s.oiled && s.cranked && s.trimmed) return [
    ['Tam', 'Oil in, crank fitted, wick trimmed. All that\'s left is fire, keeper. Strike it.'],
  ];
  if (s.tookOil || s.tookCrank || s.tookKnife) {
    const got = [s.tookOil && 'the oil', s.tookCrank && 'the crank', s.tookKnife && 'the bench knife'].filter(Boolean).join(', ');
    return [
      ['Tam', `You've got ${got}. Good hands. ${s.pets >= 3 ? 'Biscuit\'s told me you\'ve been paying the cat tax, too.' : ''}`],
      ['Tam', 'Lamp room\'s up the tower. Oil, crank, trimmed wick — then your matches.'],
    ];
  }
  if (s.boathouseOpen) return [
    ['Tam', 'Boathouse is open, then. Oil\'s on the shelf, knife on the bench, and the crank\'s crated up like it owes somebody money.'],
    ['Mira', 'The crate\'s nailed shut, Tam.'],
    ['Tam', 'Then find something long and persuasive. There\'s an oar by the mooring post with your name on it.'],
  ];
  if (s.hasKey) return [
    ['Tam', 'Found the key, I see. Under the mat, where keys have lived since before you were born.'],
    ['Tam', 'Boathouse, Mira. Everything the lamp wants is in there.'],
  ];
  if (s.talkedTam) return [
    ['Tam', 'Key\'s under the boathouse mat, like I said. Don\'t tell the burglars. Or Biscuit.'],
  ];
  return null; // first talk opens the choice menu instead
}
export const TAM_CHOICES = [
  {
    text: '“The lamp\'s dark, Tam. The mail boat comes through the reef at nine.”',
    lines: [
      ['Tam', 'Aye. I saw her lights an hour back, feeling for the channel. Without our lamp she\'ll kiss the reef, and not gently.'],
      ['Mira', 'Grandmother\'s chart says the lamp wants oil, a crank, and a trimmed wick.'],
      ['Tam', 'All in the boathouse, where your grandmother kept them. Key\'s under the mat — has been since 1974.'],
    ],
    set: { talkedTam: true },
  },
  {
    text: '“Why aren\'t you lighting it yourself?”',
    lines: [
      ['Tam', 'Knee. Forty years of stairs, and it chose tonight to retire. I\'m the harbour\'s ballast now.'],
      ['Tam', 'But I remember everything, and you\'ve got the legs. Between us we\'re one whole keeper.'],
      ['Mira', 'Then remember loudly, Tam. Where\'s the boathouse key?'],
      ['Tam', 'Under the mat. Where keys live. Go on, keeper.'],
    ],
    set: { talkedTam: true },
  },
  {
    text: '“Is Biscuit really the boat\'s captain?”',
    lines: [
      ['Tam', 'Named the boat for her, didn\'t I? She inspects the catch, sleeps on the charts, and has never once been wrong about weather.'],
      ['Mira', 'And the storm?'],
      ['Tam', 'She\'s been washing her ears all evening. It\'s coming, Mira. Light that lamp. Key\'s under the boathouse mat.'],
    ],
    set: { talkedTam: true },
  },
];
export function objectiveFor(s) {
  if (s.lit) return 'The lamp is lit. The mail boat is safe.';
  if (s.oiled && s.cranked && s.trimmed) return 'Strike a match — light the lamp!';
  const ready = [];
  if (s.oiled) ready.push('oil in');
  if (s.cranked) ready.push('crank fitted');
  if (s.trimmed) ready.push('wick trimmed');
  if (ready.length) return `Lamp: ${ready.join(' · ')}. Still wants ${[!s.oiled && 'oil', !s.cranked && 'the crank', !s.trimmed && 'a trimmed wick'].filter(Boolean).join(', ')}.`;
  if (s.tookOil || s.tookCrank || s.tookKnife) return 'Carry what the lamp wants up to the lamp room.';
  if (s.boathouseOpen) return 'In the boathouse: oil on the shelf, knife on the bench, crank in the crate.';
  if (s.hasKey) return 'Unlock the boathouse with the brass key.';
  if (s.talkedTam) return 'The boathouse key is under the doormat.';
  return 'Talk to Old Tam. The lamp is dark and the storm is coming.';
}
export function hintFor(s) {
  if (s.lit) return 'You did it. Sit with Tam a while — you\'ve earned the view.';
  if (s.oiled && s.cranked && s.trimmed) return 'Click the great lens (or use your matches on it) to light the lamp.';
  if (!s.talkedTam) return 'Click Old Tam on his stool and ask him about the lamp.';
  if (!s.hasKey) return 'Tam said the key lives under the boathouse doormat. Click the mat.';
  if (!s.boathouseOpen) return 'Click the boathouse door — Mira will use the brass key.';
  if (!s.tookOil) return 'The oil flask glows on the boathouse shelf. Take it.';
  if (!s.tookKnife) return 'The bench knife lies on the workbench. It will trim the wick.';
  if (!s.crateOpen && !s.tookOar) return 'The LAMP PARTS crate is nailed shut. The oar by the mooring post looks persuasive.';
  if (!s.crateOpen) return 'Use the oar on the crate to pry the lid.';
  if (!s.tookCrank) return 'The crank is in the open crate. Take it.';
  if (!s.oiled) return 'In the lamp room, use the oil flask on the reservoir.';
  if (!s.cranked) return 'Fit the crank into the socket beside the lens.';
  if (!s.trimmed) return 'Trim the ragged wick with the bench knife.';
  return 'Everything is ready. Light the lamp.';
}
export const LOOK_LINES = {
  tam: 'Old Tam: ferryman, ballast, and the harbour\'s memory. His mug is never empty and neither is he.',
  cat: 'Biscuit, captain of the S.S. Biscuit. She is washing her ears, which means weather.',
  boathouseDoor: 'Stout oak, iron hinges, and a padlock with opinions.',
  mat: 'Woven rope, worn thin in the middle. Something small and brass-shaped might live under it.',
  boat: 'The S.S. Biscuit, named for the cat, who accepts the honour daily. Her lantern is lit; the lighthouse is not. That\'s the whole problem in one picture.',
  oar: 'An ash oar leaning on the mooring post, waiting to be useful.',
  lighthouseDoor: 'The keeper\'s door. One hundred and twelve steps up, if you\'re counting. Mira always counts.',
  lampTop: 'Dark. A lighthouse with a dark lamp is just a tall house with a view of trouble.',
  sea: 'The reef is out there under the white water, and the mail boat is feeling her way toward it.',
  oil: 'Lamp oil, golden in the lamplight, exactly where Grandmother left it.',
  crate: 'Stencilled LAMP PARTS and nailed shut by somebody thorough. Possibly Grandmother. Probably Grandmother.',
  knife: 'The bench knife, kept sharp for wicks and twine.',
  bench: 'Charts, twine, a lantern, and forty years of ring stains. Grandmother\'s whole office.',
  shelves: 'Jars of screws, tins of polish, and a ship in a bottle that has never once been seasick.',
  stove: 'The kettle is singing quietly. Tam\'s mug refills itself from here by harbour law.',
  window: 'Through the round window: storm light, white water, and the reef doing its worst.',
  dockDoor: 'Back out to the dock, the boat, and Tam\'s supervision.',
  lens: 'The great Fresnel lens, a hundred prisms waiting to throw one small flame across the whole bay.',
  reservoir: 'The oil reservoir, with a gauge that reads empty in a very accusing way.',
  socket: 'A square socket beside the lens. Something brass with a wooden handle belongs here.',
  wick: 'The wick is ragged and sooty. Lit like that, it would smoke, gutter, and give up.',
  reefChart: 'The reef chart, pricked with pins for every rock. The channel is a thread; the lamp is the needle\'s eye.',
  stairs: 'One hundred and twelve steps down. Mira counted twice, to be sure.',
  shipWindow: 'There she is — the mail boat, lights low, feeling for the channel through the reef.',
};
