/**
 * Curated museum data for the 7 sections and interactive hotspots.
 * Note: Media slots (photos, audio) and regional/chronological specifics are
 * explicitly marked as placeholders so no unverified facts are invented.
 */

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
      'Thick rubble-stone walls, hand-split pathal slate roofing, carved deodar tibari colonnades, and geru-red Aipan thresholds.',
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
      'Upstairs living quarters stay snug under low timber ceilings, anchored by the mud chulha, grain chests, and woven bamboo baskets.',
    camera: { pos: [3.3, 2.5, 3.6], target: [0, 0.75, -0.2] },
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
    camera: { pos: [10.8, 8.6, 21.8], target: [0, 0.2, 4.4] },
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
      '[Fact-check note: Local stone type, exact bowl depth, and village-specific rhythmic songs sung during pounding vary by valley — add verified field source here.]',
    photoCaption: '[Placeholder: Archival photograph of an okhli set into a slate courtyard]',
    audioLabel: '[Placeholder: Audio — rhythmic wooden musal pounding & folk work song]',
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
      '[Fact-check note: Specific dialectal names (janto / ghat / chakki distinction for hand vs. watermill) should be confirmed for the target Kumaoni sub-region.]',
    photoCaption: '[Placeholder: Photograph of a two-stone janto with wooden handle]',
    audioLabel: '[Placeholder: Audio — stone-on-stone grinding & oral history clip]',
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
      '[Fact-check note: Specific seasonal rituals (e.g., Tulsi Vivah / evening diya placement) vary by household tradition — verify before publication.]',
    photoCaption: '[Placeholder: Photograph of a whitewashed tulsi chaura with evening lamp]',
    audioLabel: '[Placeholder: Audio — morning courtyard prayer / conch & bell recording]',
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
      '[Fact-check note: Seasonal harvest calendar (kharif vs. rabi crops) depends on elevation — add altitude band if citing a specific village.]',
    photoCaption: '[Placeholder: Photograph of golden grain drying on a courtyard tray]',
    audioLabel: '[Placeholder: Audio — winnowing tray (supa) rustle and courtyard conversation]',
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
      '[Fact-check note: Quarry origin and typical slab thickness vary across Almora, Pithoragarh, and Nainital districts — confirm with field survey.]',
    photoCaption: '[Placeholder: Close-up photograph of overlapping pathal slate courses]',
    audioLabel: '[Placeholder: Audio — monsoon rain drumming on slate roof]',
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
      'The upper-storey colonnade — traditionally framed by carved deodar pillars and arched or latticed openings — brings daylight and cross-breeze into the living space while framing views of the courtyard below.',
    factNote:
      '[Fact-check note: Check whether this three-bay or multi-bay upper facade is classified locally as tibari or dalan in the documented village.]',
    photoCaption: '[Placeholder: Photograph of carved deodar tibari joinery and Kumaoni blue trim]',
    audioLabel: '[Placeholder: Audio — carpenter / elder describing deodar wood carving]',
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
      'Heavy dry or mud-mortared stone walls provide thermal mass against cold mountain nights, finished in lime-white upper plaster with a protective band of geru (red ochre) along the base.',
    factNote:
      '[Fact-check note: Traditional seismic-resilient timber tie-beams (if present in a specific structure) should be verified before claiming structural specs.]',
    photoCaption: '[Placeholder: Photograph showing stone wall thickness and lime-geru plaster band]',
    audioLabel: '[Placeholder: Audio — mason explaining stone coursing and lime wash]',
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
      '[Fact-check note: Motif names and specific occasion associations vary across households — verify motif terminology with local artists.]',
    photoCaption: '[Placeholder: Photograph of freshly painted Aipan on kholi entry steps]',
    audioLabel: '[Placeholder: Audio — artisan describing how biswar rice paste is prepared]',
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
      '[Fact-check note: Double-mouth vs. single-mouth chulha layout and fuelwood species differ by household and altitude.]',
    photoCaption: '[Placeholder: Photograph of an indoor mud chulha with glowing embers and brass pot]',
    audioLabel: '[Placeholder: Audio — crackling firewood & simmering dal in brass vessel]',
    worldPos: [-0.85, 0.48, -0.55],
    camPos: [0.85, 1.65, 1.55],
    camTarget: [-0.8, 0.42, -0.55],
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
      '[Fact-check note: Confirm whether the local grain chest uses bhakar/kothar compartmentalized joinery in the surveyed home.]',
    photoCaption: '[Placeholder: Photograph of carved wooden chest, ringal baskets, and pidha stools]',
    audioLabel: '[Placeholder: Audio — ringal bamboo weaver describing basket patterns]',
    worldPos: [0.95, 0.52, -0.4],
    camPos: [-0.75, 1.75, 1.95],
    camTarget: [0.95, 0.45, -0.4],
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
      '[Fact-check note: In many two-storey Kumaoni homes the goth occupies the ground floor; detached sheds are also common — note local arrangement.]',
    photoCaption: '[Placeholder: Photograph of a stone goth with slate roof and stacked hay]',
    audioLabel: '[Placeholder: Audio — cowbells and morning fodder gathering]',
    worldPos: [-7.6, 1.3, 3.8],
    camPos: [-3.2, 2.6, 9.2],
    camTarget: [-7.6, 0.55, 3.8],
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
      '[Fact-check note: Traditional stone carvings and historical patronage inscriptions vary significantly from one naula to another — cite specific site if known.]',
    photoCaption: '[Placeholder: Photograph of a stone-roofed naula over clear spring steps]',
    audioLabel: '[Placeholder: Audio — spring water trickling into the stepped stone basin]',
    worldPos: [7.6, 1.2, 3.8],
    camPos: [3.4, 2.6, 9.2],
    camTarget: [7.6, 0.5, 3.8],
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
      '[Fact-check note: Irrigated valley terraces (sera) vs. rain-fed upland terraces (ukhar) differ in crop cycle — verify for specific village.]',
    photoCaption: '[Placeholder: Photograph of stepped Kumaoni hillside terraces and dry-stone bunds]',
    audioLabel: '[Placeholder: Audio — wind across terraced fields and distant mountain birds]',
    worldPos: [1.4, -0.2, 10.2],
    camPos: [6.8, 5.4, 16.5],
    camTarget: [0, -0.5, 10.2],
  },
};
