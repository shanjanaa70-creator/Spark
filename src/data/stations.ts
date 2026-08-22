import { StationData } from '../types';

export const STATIONS: StationData[] = [
  {
    id: 'big-bang',
    index: 0,
    title: 'The Big Bang',
    subtitle: 'The birth of space, time, and matter',
    era: 'Cosmic Dawn',
    timestamp: '13.8 Billion Years Ago',
    timeScalar: '13.8 Ga',
    cosmicCalendarTime: 'January 1, 00:00:00',
    color: '#ff4800',
    accentColor: '#ff9d00',
    glowColor: 'rgba(255, 72, 0, 0.45)',
    summary: 'The universe bursts from an infinitely dense singularity into expanding spacetime.',
    narrative: [
      'In a fraction of a second, cosmic inflation expanded the universe faster than light.',
      'Pure radiant energy congealed into the first quarks, gluons, and fundamental forces.'
    ],
    facts: [
      { title: 'Cosmic Inflation', detail: 'Spacetime expanded faster than light in 10⁻³² seconds' },
      { title: 'Primal Heat', detail: 'Temperatures surpassed 10³² Kelvin (Planck temperature)' },
      { title: 'Split of Forces', detail: 'Gravity, electromagnetism, and nuclear forces separated' }
    ],
    curveProgress: 0.0,
    soundPreset: 'bigbang'
  },
  {
    id: 'first-light',
    index: 1,
    title: 'Cosmic Dawn & First Light',
    subtitle: 'The cosmic fog clears into transparency',
    era: 'Recombination Epoch',
    timestamp: '380,000 Years After Bang',
    timeScalar: '13.79 Ga',
    cosmicCalendarTime: 'January 1, 00:14:00',
    color: '#e59e2b',
    accentColor: '#ffe484',
    glowColor: 'rgba(229, 158, 43, 0.45)',
    summary: 'Electrons bond with protons to form neutral hydrogen, setting ancient light free.',
    narrative: [
      'For 380,000 years, light was trapped in an opaque fog of charged plasma.',
      'As space cooled to 3,000K, photons escaped as the Cosmic Microwave Background.'
    ],
    facts: [
      { title: 'The Primordial Echo', detail: 'This ancient flash still permeates all of space as the CMB' },
      { title: 'Composition', detail: '75% Hydrogen, 25% Helium, trace Lithium' },
      { title: 'Dark Ages Begin', detail: 'Millions of quiet years followed before the first stars lit up' }
    ],
    curveProgress: 0.1,
    soundPreset: 'firstlight'
  },
  {
    id: 'first-stars',
    index: 2,
    title: 'First Stars & Cosmic Titans',
    subtitle: 'Colossal engines forge the elements of life',
    era: 'Reionization Era',
    timestamp: '200–400 Million Years',
    timeScalar: '13.5 Ga',
    cosmicCalendarTime: 'January 10–14',
    color: '#38bdf8',
    accentColor: '#93c5fd',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    summary: 'Giant primordial blue titans ignite, ending the cosmic dark ages.',
    narrative: [
      'Monster stars hundreds of times heavier than the Sun flared with piercing UV light.',
      'Their supernova deaths seeded the cosmos with carbon, oxygen, and iron.'
    ],
    facts: [
      { title: 'Hyper Giants', detail: 'Up to 300 solar masses, burning furiously for just millions of years' },
      { title: 'Cosmic Alchemy', detail: 'Forged every element heavier than helium in the universe' },
      { title: 'Galaxy Seeds', detail: 'Collapsed cores became supermassive black holes' }
    ],
    curveProgress: 0.2,
    soundPreset: 'firststars'
  },
  {
    id: 'solar-system',
    index: 3,
    title: 'Birthing Our Solar System',
    subtitle: 'A spinning ring of stardust becomes home',
    era: 'Pre-Solar Nebula',
    timestamp: '4.6 Billion Years Ago',
    timeScalar: '4.6 Ga',
    cosmicCalendarTime: 'August 31, 18:00',
    color: '#f59e0b',
    accentColor: '#fbbf24',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    summary: 'A collapsed gas nebula flattens into a spinning disk, igniting the Sun and forming planets.',
    narrative: [
      'A nearby supernova shockwave triggered gravitational collapse of our molecular cloud.',
      'The infant Sun ignited at the center while colliding debris coalesced into worlds.'
    ],
    facts: [
      { title: 'The Sun’s Share', detail: 'Contains 99.86% of all mass in the Solar System' },
      { title: 'Accretion Era', detail: 'Rocky planets formed through collisions over 50 million years' },
      { title: 'Frost Line', detail: 'Divided inner terrestrial worlds from outer gas giants' }
    ],
    curveProgress: 0.3,
    soundPreset: 'solarsystem'
  },
  {
    id: 'molten-earth',
    index: 4,
    title: 'The Molten Earth',
    subtitle: 'A glowing crucible of magma and steam',
    era: 'Hadean Eon',
    timestamp: '4.5 Billion Years Ago',
    timeScalar: '4.5 Ga',
    cosmicCalendarTime: 'September 3, 04:00',
    color: '#ef4444',
    accentColor: '#f87171',
    glowColor: 'rgba(239, 68, 68, 0.45)',
    summary: 'Young Earth glows with oceans of liquid rock, under heavy asteroid bombardment.',
    narrative: [
      'Molten iron sank into the core, spinning up Earth’s protective magnetic shield.',
      'Volcanic outgassing formed a dense primordial atmosphere rich in water vapor and CO₂.'
    ],
    facts: [
      { title: 'Magma Seas', detail: 'Surface temperatures exceeded 2,000°C' },
      { title: 'Geodynamo Shield', detail: 'Core convection established our cosmic radiation shield' },
      { title: 'Oldest Rock', detail: '4.4-billion-year-old zircon crystals survived this inferno' }
    ],
    curveProgress: 0.4,
    soundPreset: 'earthmagma'
  },
  {
    id: 'moon-impact',
    index: 5,
    title: 'The Giant Impact & The Moon',
    subtitle: 'A planetary collision gives us our night companion',
    era: 'Giant Impact Hypothesis',
    timestamp: '4.48 Billion Years Ago',
    timeScalar: '4.48 Ga',
    cosmicCalendarTime: 'September 5, 12:00',
    color: '#ec4899',
    accentColor: '#f472b6',
    glowColor: 'rgba(236, 72, 153, 0.45)',
    summary: 'A Mars-sized world struck Earth, hurling debris into orbit that coalesced into the Moon.',
    narrative: [
      'The collision vaporized rock into a glowing orbital ring around Earth.',
      'Within decades, gravity pulled the ring together to form our loyal lunar companion.'
    ],
    facts: [
      { title: 'Close Orbit', detail: 'The newborn Moon orbited just 25,000 km away' },
      { title: 'Mega Tides', detail: 'Generated massive 1,000-meter ocean and magma tides' },
      { title: 'Climate Anchor', detail: 'Stabilized Earth’s 23.5° axial tilt, ensuring steady seasons' }
    ],
    curveProgress: 0.5,
    soundPreset: 'moonimpact'
  },
  {
    id: 'ocean-life',
    index: 6,
    title: 'Primordial Oceans & First Life',
    subtitle: 'From volcanic mineral broth to the spark of life',
    era: 'Archean Eon',
    timestamp: '3.8–3.5 Billion Years Ago',
    timeScalar: '3.8 Ga',
    cosmicCalendarTime: 'September 21, 08:00',
    color: '#06b6d4',
    accentColor: '#22d3ee',
    glowColor: 'rgba(6, 182, 212, 0.45)',
    summary: 'Endless rains filled ocean basins, where deep-sea vents sparked self-replicating life.',
    narrative: [
      'Hydrothermal chimneys catalyzed the first RNA strands and cellular membranes.',
      'Cyanobacteria mastered photosynthesis, generating oxygen that turned skies blue.'
    ],
    facts: [
      { title: 'Stromatolites', detail: 'Fossilized microbial colonies dated to 3.7 billion years' },
      { title: 'Great Oxidation', detail: 'Microbial oxygen transformed the atmosphere and oceans' },
      { title: 'LUCA', detail: 'The Last Universal Common Ancestor of all living things' }
    ],
    curveProgress: 0.6,
    soundPreset: 'oceanlife'
  },
  {
    id: 'dinosaurs',
    index: 7,
    title: 'Age of the Dinosaurs',
    subtitle: 'Magnificent giants conquer a lush world',
    era: 'Mesozoic Era',
    timestamp: '252–66 Million Years Ago',
    timeScalar: '66 Ma',
    cosmicCalendarTime: 'December 25–30',
    color: '#10b981',
    accentColor: '#34d399',
    glowColor: 'rgba(16, 185, 129, 0.45)',
    summary: 'Colossal reptiles ruled tropical continents for 180 million years before a fatal impact.',
    narrative: [
      'Giant sauropods and agile predators flourished in warm, ice-free global biomes.',
      'A 10-km asteroid struck Chicxulub 66 million years ago, making way for mammals.'
    ],
    facts: [
      { title: 'Long Reign', detail: 'Ruled for ~180M years (humans have existed for only ~0.3M)' },
      { title: 'Asteroid Power', detail: 'Released energy equal to 10 billion atomic bombs' },
      { title: 'Living Lineage', detail: 'Theropod dinosaurs survived as modern birds' }
    ],
    curveProgress: 0.7,
    soundPreset: 'dinosaurs'
  },
  {
    id: 'human-evolution',
    index: 8,
    title: 'The Spark of Humanity',
    subtitle: 'Taming fire, sharing language, and wondering',
    era: 'Pleistocene / Upper Paleolithic',
    timestamp: '300,000–50,000 BCE',
    timeScalar: '300 ka',
    cosmicCalendarTime: 'December 31, 23:52',
    color: '#f97316',
    accentColor: '#fdba74',
    glowColor: 'rgba(249, 115, 22, 0.45)',
    summary: 'Ancestors in the African savannah mastered fire, tools, and the power of shared stories.',
    narrative: [
      'Cooking over fire nourished brain growth and nocturnal campfire culture.',
      'Language, art, and symbolic thought emerged to explore the meaning of the cosmos.'
    ],
    facts: [
      { title: 'Homo Sapiens', detail: 'Evolved in Africa ~300,000 years ago' },
      { title: 'Fire Power', detail: 'Unlocked cooked nutrition, safety, and community storytelling' },
      { title: 'Cave Murals', detail: 'Symbolic art and star observations date back over 70,000 years' }
    ],
    curveProgress: 0.8,
    soundPreset: 'campfire'
  },
  {
    id: 'civilization',
    index: 9,
    title: 'Civilization & Space Age',
    subtitle: 'From campfires to stepping on the Moon',
    era: 'Anthropocene',
    timestamp: '1969 to Present',
    timeScalar: 'Now',
    cosmicCalendarTime: 'December 31, 23:59:59',
    color: '#818cf8',
    accentColor: '#a5b4fc',
    glowColor: 'rgba(129, 140, 248, 0.45)',
    summary: 'A global network of minds, electricity, and rockets reaches beyond our homeworld.',
    narrative: [
      'In a cosmic second, agriculture transformed into cities, computers, and orbital telescopes.',
      'In 1969, human footprints were pressed into the dust of the Moon.'
    ],
    facts: [
      { title: 'Apollo 11', detail: 'Reached the Moon with guidance computers holding just 4KB RAM' },
      { title: 'Cosmic Scale', detail: 'All written human history spans only the last 14 seconds of the cosmic year' },
      { title: 'Orbital Web', detail: 'Over 10,000 satellites circle Earth connecting billions of people' }
    ],
    curveProgress: 0.9,
    soundPreset: 'civilization'
  },
  {
    id: 'epilogue',
    index: 10,
    title: 'The Cosmic Perspective',
    subtitle: 'We are the cosmos contemplating itself',
    era: 'Cosmic Future',
    timestamp: 'Infinity & Beyond',
    timeScalar: '∞',
    cosmicCalendarTime: 'The Next Millennium',
    color: '#c084fc',
    accentColor: '#e9d5ff',
    glowColor: 'rgba(192, 132, 252, 0.45)',
    summary: 'Starstuff made conscious, gazing out at two trillion galaxies across the expanding void.',
    narrative: [
      'The atoms in our bodies were forged in ancient supernovas billions of years ago.',
      'We are a way for the cosmos to know itself, with an infinite future still ahead.'
    ],
    facts: [
      { title: '2 Trillion Galaxies', detail: 'Observable across our accelerating universe' },
      { title: 'Stellar Matter', detail: '99% of your body mass originated inside dying stars' },
      { title: 'Endless Story', detail: 'Trillions of years of cosmic wonder remain to be explored' }
    ],
    curveProgress: 1.0,
    soundPreset: 'galaxy'
  }
];

