// These palettes map to named swatches on the corresponding Blender patterns.
// The same dyes can be chosen independently for each half of a suit.
const suiting = [
  ['Midnight', '#23364c', '#677f93', '#131e32'],
  ['Bone', '#dbd0b4', '#fff2d6', '#82735d', 20],
  ['Burgundy', '#65243b', '#a65466', '#361a2a', 20],
]

export const pieces = {
  agent: {
    name: 'Field blazer',
    slot: 'shirt',
    meshes: ['Agent', 'AgentArms'],
    sleeves: true,
    pockets: true,
    materials: ['AgentWool', 'AgentEdge', 'AgentShadow'],
    colors: suiting,
  },
  agentpants: {
    name: 'Chalk stripes',
    slot: 'pants',
    meshes: ['AgentPants'],
    materials: ['AgentWool', 'AgentEdge', 'AgentShadow'],
    colors: suiting,
  },
  aviators: {
    name: 'Aviators',
    slot: 'eyes',
    meshes: ['Aviators'],
    materials: ['AgentLens', 'AgentFrame', 'AgentGlass'],
    colors: [
      ['Mercury', '#192237', '#e3b66b', '#557c96'],
      ['Sunset', '#8e3345', '#fde2b1', '#fb8856', 15],
      ['Glacier', '#0b5669', '#d2e8eb', '#50c7d7', 15],
    ],
  },
  chrono: {
    name: 'Chronograph',
    slot: 'wrists',
    meshes: ['Chronograph'],
    materials: ['ChronoBand', 'ChronoBezel', 'ChronoDial'],
    colors: [
      ['Mariner', '#33252b', '#efb751', '#174451'],
      ['Platinum', '#213655', '#d2e8eb', '#101e3f', 20],
      ['Rose gold', '#882f41', '#ffbc9b', '#772530', 20],
    ],
  },
  cable: {
    name: 'Cable quarter zip',
    slot: 'shirt',
    meshes: ['Cable', 'CableArms'],
    sleeves: true,
    materials: ['CableYarn', 'CableRib', 'CableTrim'],
    colors: [
      ['Ecru', '#f0d7b1', '#ffedca', '#1d5449'],
      ['Regatta', '#213655', '#425879', '#f1cb80', 20],
      ['Clay', '#c56c53', '#f1a375', '#542a42', 20],
    ],
  },
  chinos: {
    name: 'Cuffed chinos',
    slot: 'pants',
    meshes: ['Chinos'],
    materials: ['ChinoCotton', 'ChinoTurn', 'ChinoSeam'],
    colors: [
      ['Camel', '#be895b', '#e9b880', '#885634'],
      ['Cypress', '#255142', '#578575', '#15342b', 15],
      ['Ecru', '#f0d7b1', '#ffedca', '#b69572', 15],
    ],
  },
  loafers: {
    name: 'Penny loafers',
    slot: 'feet',
    meshes: ['Loafers'],
    materials: ['PennyHide', 'PennyApron', 'PennyBand'],
    colors: [
      ['Cognac', '#8d402c', '#b75c39', '#5a291f'],
      ['Oxblood', '#521c30', '#802f44', '#341623', 15],
      ['Ink', '#242431', '#414252', '#171824', 15],
    ],
  },
  rocker: {
    name: 'Studded biker',
    slot: 'shirt',
    meshes: ['Rocker', 'RockerArms'],
    sleeves: true,
    materials: ['MetalHide', 'MetalBolt', 'MetalEdge'],
    colors: [
      ['Backstage', '#242233', '#f53a41', '#484356'],
      ['Hellfire', '#951d32', '#ffb448', '#c03c41', 25],
      ['Amethyst', '#332449', '#9cfcde', '#634d89', 25],
    ],
  },
  chains: {
    name: 'Wallet chain',
    slot: 'belt',
    meshes: ['Chains'],
    materials: ['ChainAlloy', 'ChainFace', 'ChainSide'],
    colors: [
      ['Steel', '#b9c9d8', '#edfaff', '#677186'],
      ['Gilt', '#e4a247', '#fff1aa', '#925220', 15],
      ['Copper', '#c77556', '#ffd6aa', '#814638', 15],
    ],
  },
  stompers: {
    name: 'Stage boots',
    slot: 'feet',
    meshes: ['Stompers'],
    materials: ['StageBoot', 'StageThread', 'StageToe'],
    colors: [
      ['Pitch', '#242331', '#ff633e', '#433e50'],
      ['Bone', '#e4d7ba', '#25222c', '#fff0d6', 20],
      ['Oxide', '#79313d', '#ffb640', '#a04952', 20],
    ],
  },
  aloha: {
    name: 'Aloha shirt',
    slot: 'shirt',
    meshes: ['Aloha', 'AlohaArms'],
    materials: ['AlohaLinen', 'AlohaBloom', 'AlohaLeaf'],
    colors: [
      ['Reef', '#117e84', '#ff644d', '#78e1be'],
      ['Sangria', '#af2841', '#ffe48c', '#ff9e74', 25],
      ['After dark', '#1c244b', '#ed88c7', '#609cdf', 25],
    ],
  },
  boardshorts: {
    name: 'Board shorts',
    slot: 'pants',
    meshes: ['Boardshorts'],
    materials: ['BoardTwill', 'BoardBand', 'BoardSide'],
    colors: [
      ['Lifeguard', '#eb5746', '#ffd675', '#a82f35'],
      ['Deep end', '#203b65', '#97ead4', '#101e3f', 15],
      ['Golden hour', '#ffa846', '#fff1b2', '#d86434', 15],
    ],
  },
  slides: {
    name: 'Cork slides',
    slot: 'feet',
    meshes: ['Slides'],
    materials: ['SlideBand', 'SlideStitch', 'SlideEdge'],
    colors: [
      ['Papaya', '#e86d36', '#ffe48e', '#993827'],
      ['Tide', '#19878c', '#aef8db', '#165262', 15],
      ['Shell', '#eedcb8', '#fff8d9', '#b98f6f', 15],
    ],
  },
}

export const looks = [
  ['Secret Agent', ['loft', 'agent', 'agentpants', 'oxford', 'aviators', 'chrono']],
  ['Old Money', ['loft', 'cable', 'chinos', 'loafers']],
  ['Heavy Metal', ['loft', 'rocker', 'denim', 'stompers', 'chains']],
  ['Beach Club', ['loft', 'aloha', 'boardshorts', 'slides']],
]
