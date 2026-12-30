/**
 * Curated museum data for the 7 sections and interactive hotspots.
 * Includes archival-style plates (media/images/*.jpg) and synthesized
 * field soundscapes (media/audio/*.wav) for every stop.
 */

const BASE = import.meta.env.BASE_URL || './';

export const SECTIONS = [
  {
    id: 'arrival',
    stepLabel: '01 · Arrival',
    devanagari: 'आगमन',
    title: 'Arrival',
    shortTitle: 'Arrival',
    description:
      'A traditional Kumaoni stone-and-deodar house perched above slate flagging, framed by pine hills.',
    camera: { pos: [9.4, 4.4, 12.6], target: [0, 1.3, -1.3] },
    hotspots: [],
  },
  {
    id: 'courtyard',
    stepLabel: '02 · Courtyard Tour',
    devanagari: 'आँगन / चोक',
    title: 'The Stone Courtyard',
    shortTitle: 'Courtyard',
    description:
      'The stone-paved chowk is the sunlit workroom of daily life — for husking grain, grinding flour, drying harvests, and tending the tulsi.',
    camera: { pos: [0.6, 4.1, 9.2], target: [0.0, 0.35, 2.0] },
    hotspots: ['okhli', 'quern', 'tulsi', 'drying_grain'],
  },
  {
    id: 'house',
    stepLabel: '03 · The House',
    devanagari: 'बाखली / घर',
    title: 'Architecture of the House',
    shortTitle: 'The House',
    description:
      'Thick rubble-stone walls, hand-split pathal slate roofing, carved Kumaoni blue deodar tibari colonnades, and geru-red Aipan thresholds.',
    camera: { pos: [4.6, 3.8, 9.0], target: [-0.2, 2.2, -1.2] },
    hotspots: ['roof', 'tibari', 'walls', 'aipan_border'],
  },
  {
    id: 'inside',
    stepLabel: '04 · Inside',
    devanagari: 'भीतर · रसोई',
    title: 'Inside the Hearth Room',
    shortTitle: 'Inside',
    description:
      'Stepping through the lower-left timber doorway into the warm ground-floor hearth room — anchored by the mud chulha, grain chest, and woven baskets.',
    camera: { pos: [-0.85, 1.62, -0.95], target: [-2.55, 0.85, -3.05] },
    hotspots: ['chulha', 'household_set'],
  },
  {
    id: 'village',
    stepLabel: '05 · Around the Village',
    devanagari: 'गाँव और खेत',
    title: 'Around the Village',
    shortTitle: 'Village',
    description:
      'Beyond the courtyard lie the stone cattle shed (goth), the sheltered spring-water naula, and dry-stone terraced fields along the slope.',
    camera: { pos: [12.4, 10.6, 25.8], target: [0.2, -0.5, 5.2] },
    hotspots: ['cattle_shed', 'naula', 'terraced_fields'],
  },
  {
    id: 'aipan',
    stepLabel: '06 · Aipan Corner',
    devanagari: 'ऐपण कोना',
    title: 'Aipan Corner',
    shortTitle: 'Aipan',
    description:
      'Draw traditional biswar (rice-paste) motifs over geru-washed ochre earth using your mouse, finger, or guided controls.',
    camera: { pos: [3.5, 1.9, 3.8], target: [0, 0.5, 0.6] },
    hotspots: [],
  },
  {
    id: 'closing',
    stepLabel: '07 · Closing',
    devanagari: 'सांझ',
    title: 'Evening & Credits',
    shortTitle: 'Closing',
    description:
      'As dusk settles over the hills, warm lamp light fills the upper tibari windows.',
    camera: { pos: [8.4, 4.3, 11.6], target: [0, 0.85, -1.3] },
    hotspots: [],
  },
];

export const HOTSPOTS = {
  // Section 2: Courtyard
  okhli: {
    id: 'okhli',
    section: 'courtyard',
    targetNode: 'okhli_and_musal',
    devanagari: 'ओखली और मूसल',
    english: 'Okhli & Musal (Mortar & Pestle)',
    story:
      'Carved from hard local stone with a waisted profile and recessed bowl, the okhli sits flush in or just above the courtyard stones. Paired with a heavy wooden musal pestle, it is used to husk paddy and pound pulses and spices.',
    factNote:
      'Cultural context: Courtyard pounding often happens in rhythmic pair-work using iron-ferruled hardwood pestles.',
    photoUrl: `${BASE}media/images/okhli.jpg`,
    photoAlt: 'Stone okhli mortar and wooden musal pestle in a Kumaoni slate courtyard',
    photoCaption: 'Archival plate: Waisted stone okhli and wooden musal set into courtyard flagstones.',
    audioUrl: `${BASE}media/audio/okhli.wav`,
    audioLabel: 'Rhythmic musal pestle thuds & grain rustle (6.4s)',
    worldPos: [-3.05, 0.58, 2.25],
    camPos: [-1.45, 1.65, 4.15],
    camTarget: [-3.05, 0.35, 2.25],
  },
  quern: {
    id: 'quern',
    section: 'courtyard',
    targetNode: 'hand_quern',
    devanagari: 'जाँतो (चक्की)',
    english: 'Janto (Stone Hand Quern)',
    story:
      'Two circular, dressed stone discs stacked around a central pivot pin allow grain to be fed from the top eye and ground into coarse flour as the upper stone turns by its upright wooden handle.',
    factNote:
      'Regional note: Known as janto or hand chakki for household milling, distinct from stream-powered ghat watermills.',
    photoUrl: `${BASE}media/images/quern.jpg`,
    photoAlt: 'Two stacked circular stones of a traditional Kumaoni janto hand quern',
    photoCaption: 'Archival plate: Two-stone janto with central feed bore and wooden turning handle.',
    audioUrl: `${BASE}media/audio/quern.wav`,
    audioLabel: 'Steady stone-on-stone flour grinding (6.0s)',
    worldPos: [1.85, 0.38, 2.45],
    camPos: [3.15, 1.35, 4.15],
    camTarget: [1.85, 0.22, 2.45],
  },
  tulsi: {
    id: 'tulsi',
    section: 'courtyard',
    targetNode: 'tulsi_planter',
    devanagari: 'तुलसी चौरा',
    english: 'Tulsi Chaura (Sacred Basil Planter)',
    story:
      'A lime-washed square masonry pedestal stands in the open courtyard, crowned with sacred tulsi (holy basil) and often marked with small Aipan motifs on festival mornings.',
    factNote:
      'Household tradition: Lit with an oil diya at dusk and tended daily as the spiritual heart of the courtyard.',
    photoUrl: `${BASE}media/images/tulsi.jpg`,
    photoAlt: 'Lime-washed square tulsi chaura planter with holy basil in a mountain courtyard',
    photoCaption: 'Archival plate: Whitewashed tulsi chaura with geru base trim in morning light.',
    audioUrl: `${BASE}media/audio/tulsi.wav`,
    audioLabel: 'Morning courtyard breeze & brass bell chimes (6.5s)',
    worldPos: [2.95, 0.88, 1.95],
    camPos: [4.25, 1.65, 3.75],
    camTarget: [2.95, 0.55, 1.95],
  },
  drying_grain: {
    id: 'drying_grain',
    section: 'courtyard',
    targetNode: 'drying_grain',
    devanagari: 'अनाज सुखाना (मण्डुआ / धान)',
    english: 'Drying Grain on Woven Tray',
    story:
      'After harvest, millets such as mandua (finger millet), jhangora, maize, or chillies are spread across flat trays and mats in the warm mountain sun so they dry evenly on the courtyard flagstones.',
    factNote:
      'Seasonal practice: Sun-dried harvests are winnowed in woven supa trays before storage in wooden chests.',
    photoUrl: `${BASE}media/images/drying_grain.jpg`,
    photoAlt: 'Finger millet and paddy grain spread on a woven bamboo tray and reed mat',
    photoCaption: 'Archival plate: Mandua millet and golden grain sun-drying on the slate chowk.',
    audioUrl: `${BASE}media/audio/drying_grain.wav`,
    audioLabel: 'Bamboo supa winnowing rustle & breeze (6.0s)',
    worldPos: [-2.05, 0.22, 2.65],
    camPos: [-0.85, 1.55, 4.4],
    camTarget: [-2.05, 0.12, 2.65],
  },

  // Section 3: The House
  roof: {
    id: 'roof',
    section: 'house',
    targetNode: 'House_Main_Walls',
    devanagari: 'पाथल की छत',
    english: 'Pathal (Stone Slate Roof)',
    story:
      'Overlapping slabs of split local slate rest on deodar rafters. Their weight anchors the roof against high mountain winds while shedding winter snow and monsoon rain clear of the walls.',
    factNote:
      'Vernacular documentation: Heavy pathal slabs provide high thermal inertia against winter frost and summer glare.',
    photoUrl: `${BASE}media/images/roof.jpg`,
    photoAlt: 'Overlapping grey pathal stone slate roof slabs on carved deodar rafters',
    photoCaption: 'Archival plate: Overlapping split pathal slate courses over deodar eaves.',
    audioUrl: `${BASE}media/audio/roof.wav`,
    audioLabel: 'Mountain rain pattering on heavy slate slabs (6.5s)',
    worldPos: [0, 5.2, -1.6],
    camPos: [4.2, 6.2, 4.8],
    camTarget: [0, 4.7, -1.6],
  },
  tibari: {
    id: 'tibari',
    section: 'house',
    targetNode: 'House_Interior_And_Staircase',
    devanagari: 'तिबारी',
    english: 'Tibari (Carved Timber Verandah)',
    story:
      'The upper-storey colonnade — framed by carved deodar pillars, scalloped arches, and traditional Kumaoni blue shutters — brings daylight and cross-breeze into the living space while overlooking the courtyard.',
    factNote:
      'Craft note: Carved timber tibari bays and kholi doors are traditionally painted in distinctive Kumaoni blue and white pigments.',
    photoUrl: `${BASE}media/images/tibari.jpg`,
    photoAlt: 'Carved Kumaoni blue painted wooden tibari verandah and shutters',
    photoCaption: 'Archival plate: Carved deodar tibari colonnade painted in Kumaoni blue.',
    audioUrl: `${BASE}media/audio/tibari.wav`,
    audioLabel: 'Pine ridge breeze & distant mountain songbird (6.5s)',
    worldPos: [0, 3.25, -0.78],
    camPos: [1.9, 3.55, 3.35],
    camTarget: [0, 3.15, -0.85],
  },
  walls: {
    id: 'walls',
    section: 'house',
    targetNode: 'House_Main_Walls',
    devanagari: 'पत्थर और मिट्टी की दीवारें',
    english: 'Stone Masonry & Lime-Plastered Walls',
    story:
      'Thick coursed rubble-stone walls bound in mud mortar provide thermal mass against cold mountain nights, finished in breathable lime-white upper plaster with a protective band of geru (red ochre) along the base.',
    factNote:
      'Material note: Earth-and-stone walling regulates indoor humidity while remaining repairable with local clay and lime.',
    photoUrl: `${BASE}media/images/walls.jpg`,
    photoAlt: 'Coursed stone masonry wall with lime-white plaster and geru red ochre base',
    photoCaption: 'Archival plate: Stone masonry finished in lime-white wash and geru ochre.',
    audioUrl: `${BASE}media/audio/walls.wav`,
    audioLabel: 'Quiet courtyard air along thick stone walls (6.0s)',
    worldPos: [-3.1, 1.9, -0.05],
    camPos: [-5.6, 2.5, 4.1],
    camTarget: [-2.4, 1.9, -0.3],
  },
  aipan_border: {
    id: 'aipan_border',
    section: 'house',
    targetNode: 'Kholi_Entry_Steps_Aipan',
    devanagari: 'ऐपण देहली व पट्टियाँ',
    english: 'Aipan Threshold & Wall Border',
    story:
      'Painted with ground rice paste (biswar) over a freshly laid geru red wash, crisp triangular borders and lotus dots welcome visitors at the kholi entry steps and along the lower wall band.',
    factNote:
      'Folk art tradition: Executed freehand with fingers dipped in rice paste (biswar) during festivals and auspicious occasions.',
    photoUrl: `${BASE}media/images/aipan_border.jpg`,
    photoAlt: 'White biswar rice-paste Aipan geometric motifs on geru red kholi steps',
    photoCaption: 'Archival plate: Biswar-on-geru Aipan motifs decorating the kholi entry steps.',
    audioUrl: `${BASE}media/audio/aipan_border.wav`,
    audioLabel: 'Morning threshold calm & gentle bell resonance (6.0s)',
    worldPos: [0, 0.45, 0.78],
    camPos: [1.35, 1.25, 2.75],
    camTarget: [0, 0.42, 0.65],
  },

  // Section 4: Inside
  chulha: {
    id: 'chulha',
    section: 'inside',
    targetNode: 'chulha',
    devanagari: 'चूल्हा',
    english: 'Mud Chulha & Copper/Brass Pot',
    story:
      'Shaped by hand from clay and cow-dung plaster, the U-shaped chulha concentrates oak or pine firewood heat beneath heavy copper or brass cooking vessels while warming the indoor room.',
    factNote:
      'Kitchen craft: Three raised mud lugs keep the rounded handi stable while allowing smoke and flame draft around the base.',
    photoUrl: `${BASE}media/images/chulha.jpg`,
    photoAlt: 'U-shaped mud chulha hearth with embers and copper-brass cooking pot',
    photoCaption: 'Archival plate: Hand-smoothed mud chulha with glowing embers and handi pot.',
    audioUrl: `${BASE}media/audio/chulha.wav`,
    audioLabel: 'Crackling firewood embers & warm hearth ambience (6.5s)',
    worldPos: [-3.1, 0.52, -2.8],
    camPos: [-1.45, 1.48, -1.45],
    camTarget: [-3.1, 0.42, -2.8],
  },
  household_set: {
    id: 'household_set',
    section: 'inside',
    targetNode: 'household_set',
    devanagari: 'भकार, डलिया और पीढ़ा',
    english: 'Storage Chest, Woven Baskets & Low Stools',
    story:
      'Joined wooden chests (sandook or bhakar) guard stored grain and woolens, alongside ringal-bamboo baskets (doka / daliya) and low wooden stools (pidha) placed around the hearth.',
    factNote:
      'Craft note: High-altitude ringal hill bamboo is split into fine strips to weave lightweight yet durable baskets.',
    photoUrl: `${BASE}media/images/household_set.jpg`,
    photoAlt: 'Deodar wooden storage chest, ringal bamboo baskets, and low pidha stools',
    photoCaption: 'Archival plate: Deodar sandook chest, ringal doka/daliya baskets, and pidha stools.',
    audioUrl: `${BASE}media/audio/household_set.wav`,
    audioLabel: 'Quiet kitchen interior & woven bamboo creak (6.0s)',
    worldPos: [-1.4, 0.55, -2.8],
    camPos: [-2.95, 1.58, -1.35],
    camTarget: [-1.4, 0.45, -2.8],
  },

  // Section 5: Around the Village
  cattle_shed: {
    id: 'cattle_shed',
    section: 'village',
    targetNode: 'cattle_shed',
    devanagari: 'गोठ (गौशाला)',
    english: 'Goth (Stone Cattle Shed)',
    story:
      'Built with low dry-stone walls and a pitched pathal slate roof, the goth shelters hill cattle out of cold winds, with stacked dry fodder tucked nearby for winter.',
    factNote:
      'Settlement note: In many traditional Kumaoni homes cattle occupy the ground-floor goth beneath living quarters or an adjacent stone outbuilding.',
    photoUrl: `${BASE}media/images/cattle_shed.jpg`,
    photoAlt: 'Stone goth cattle shed with slate roof, hill cow, and stacked hay fodder',
    photoCaption: 'Archival plate: Dry-stone goth shelter with hill cow and winter hay sheaves.',
    audioUrl: `${BASE}media/audio/cattle_shed.wav`,
    audioLabel: 'Brass cowbell chimes & dry fodder rustle (6.5s)',
    worldPos: [-10.8, 0.85, 3.4],
    camPos: [-6.2, 2.25, 9.6],
    camTarget: [-10.6, 0.25, 3.4],
  },
  naula: {
    id: 'naula',
    section: 'village',
    targetNode: 'naula',
    devanagari: 'नौला',
    english: 'Naula (Traditional Stepped Water Shrine)',
    story:
      'Set quietly away from the house over a natural hillside seepage spring, a naula is enclosed by dressed stone walls, stepped descent ledges, and a roofed shelter that keeps drinking water cool and clean.',
    factNote:
      'Sacred hydrology: Documented by INTACH and IGNCA as revered community water sanctuaries protecting Himalayan groundwater springs.',
    photoUrl: `${BASE}media/images/naula.jpg`,
    photoAlt: 'Stone Kumaoni naula water pavilion with stepped stone basin and spring water',
    photoCaption: 'Archival plate: Covered stone naula protecting a stepped natural spring pool.',
    audioUrl: `${BASE}media/audio/naula.wav`,
    audioLabel: 'Clear spring water trickling into stepped stone pool (6.5s)',
    worldPos: [11.6, 0.90, 3.6],
    camPos: [7.2, 2.35, 9.4],
    camTarget: [11.6, 0.22, 3.6],
  },
  terraced_fields: {
    id: 'terraced_fields',
    section: 'village',
    targetNode: 'terraced_fields',
    devanagari: 'सीढ़ीदार खेत',
    english: 'Terraced Fields & Stone Retaining Walls',
    story:
      'Contour strips carved along the hillside are held in place by dry-stone retaining walls (pusta), slowing runoff, conserving topsoil, and linked by narrow stone footpaths.',
    factNote:
      'Landform note: Dry-stone pusta bunds drain excess monsoon water without mortar while stabilizing steep mountain cultivation.',
    photoUrl: `${BASE}media/images/terraced_fields.jpg`,
    photoAlt: 'Stepped Himalayan terraced fields with dry-stone retaining walls and footpath',
    photoCaption: 'Archival plate: Contoured Kumaoni terraces edged with dry-stone pusta walls.',
    audioUrl: `${BASE}media/audio/terraced_fields.wav`,
    audioLabel: 'Open valley ridge wind & distant hill birds (6.5s)',
    worldPos: [0.6, -1.35, 13.0],
    camPos: [8.6, 5.6, 23.4],
    camTarget: [-0.2, -1.5, 13.2],
  },
};
