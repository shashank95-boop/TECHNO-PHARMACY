import type { Product, ProductCategory } from '../types/pharmacy';

export const CATEGORY_IMAGE_MAP: Record<ProductCategory, string> = {
  'Prescription Medicines': '/src/assets/images/product_medicines_pack_1795940791062.jpg',
  OTC: '/src/assets/images/product_medicines_pack_1795940791062.jpg',
  'Personal Care': '/src/assets/images/product_personal_care_1795940791220.jpg',
  'Baby Care': '/src/assets/images/product_baby_care_1795940791637.jpg',
  Devices: '/src/assets/images/product_medical_devices_1795940792065.jpg',
  Ayurveda: '/src/assets/images/product_ayurveda_supplements_1795940792979.jpg',
  Supplements: '/src/assets/images/product_ayurveda_supplements_1795940792979.jpg',
};

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_techno_pharmacy_1795940791748.jpg';

interface CategoryBlueprint {
  category: ProductCategory;
  count: number;
  requiresPrescription: boolean;
  brands: string[];
  subcategories: string[];
  bases: {
    stem: string;
    composition: string;
    usage: string;
    desc: string;
    packs: string[];
    strengths: string[];
    baseMrp: number;
  }[];
}

const BLUEPRINTS: CategoryBlueprint[] = [
  {
    category: 'Prescription Medicines',
    count: 3000,
    requiresPrescription: true,
    brands: [
      'Sun Pharma',
      'Cipla',
      "Dr. Reddy's",
      'Abbott',
      'Mankind Pharma',
      'Lupin',
      'Torrent Pharma',
      'Alkem Labs',
      'Zydus Lifesciences',
      'Glenmark',
    ],
    subcategories: [
      'Antibiotics',
      'Cardiac & BP',
      'Diabetes Care',
      'Respiratory',
      'Gastroenterology',
      'Thyroid & Endocrine',
    ],
    bases: [
      {
        stem: 'Amoxyclav Duo',
        composition: 'Amoxicillin Trihydrate + Clavulanic Acid',
        usage: 'Take one tablet twice daily after meals or as directed by your physician.',
        desc: 'Broad-spectrum beta-lactamase inhibitor antibiotic indicated for bacterial respiratory, ENT, and urinary tract infections.',
        packs: ['Strip of 10 Tablets', 'Strip of 6 Tablets', 'Dry Syrup 30ml'],
        strengths: ['375mg', '625mg', '1000mg'],
        baseMrp: 210,
      },
      {
        stem: 'Metform XR',
        composition: 'Metformin Hydrochloride Sustained Release',
        usage: 'Swallow whole with dinner once daily. Monitor fasting blood glucose regularly.',
        desc: 'Sustained-release oral antihyperglycemic formulation supporting steady glycemic control in Type 2 Diabetes Mellitus.',
        packs: ['Strip of 15 Tablets', 'Strip of 10 Tablets', 'Box of 30 Tablets'],
        strengths: ['500mg', '850mg', '1000mg'],
        baseMrp: 98,
      },
      {
        stem: 'TelmiCard H',
        composition: 'Telmisartan + Hydrochlorothiazide',
        usage: 'Take one tablet every morning with water at the same time each day.',
        desc: 'Angiotensin II receptor blocker paired with a thiazide diuretic for consistent 24-hour blood pressure management.',
        packs: ['Strip of 15 Tablets', 'Strip of 10 Tablets'],
        strengths: ['40mg/12.5mg', '80mg/12.5mg', '20mg'],
        baseMrp: 185,
      },
      {
        stem: 'AtorvaLip Gold',
        composition: 'Atorvastatin Calcium + Aspirin',
        usage: 'Administer once daily at bedtime unless advised otherwise by a cardiologist.',
        desc: 'Lipid-lowering HMG-CoA reductase inhibitor therapy prescribed for dyslipidemia and cardiovascular risk reduction.',
        packs: ['Strip of 10 Capsules', 'Strip of 15 Tablets'],
        strengths: ['10mg', '20mg', '40mg'],
        baseMrp: 165,
      },
      {
        stem: 'Pantopra DSR',
        composition: 'Pantoprazole Sodium + Domperidone SR',
        usage: 'Take one capsule 30 minutes before breakfast on an empty stomach.',
        desc: 'Proton pump inhibitor and prokinetic combination for gastroesophageal reflux disease and acid peptic symptoms.',
        packs: ['Strip of 15 Capsules', 'Strip of 10 Capsules'],
        strengths: ['40mg/30mg', '20mg/10mg'],
        baseMrp: 145,
      },
      {
        stem: 'Montelukast LC',
        composition: 'Montelukast Sodium + Levocetirizine',
        usage: 'Take one tablet in the evening for allergic rhinitis and nocturnal airway relief.',
        desc: 'Dual leukotriene receptor antagonist and non-sedating antihistamine for chronic respiratory allergy.',
        packs: ['Strip of 10 Tablets', 'Strip of 15 Tablets'],
        strengths: ['10mg/5mg', '4mg/2.5mg'],
        baseMrp: 175,
      },
      {
        stem: 'ThyroNorm Plus',
        composition: 'Levothyroxine Sodium IP',
        usage: 'Take on an empty stomach 45 minutes prior to breakfast.',
        desc: 'Precision-dosed thyroid hormone replacement tablet calibrated for hypothyroid stabilization.',
        packs: ['Bottle of 100 Tablets', 'Bottle of 60 Tablets'],
        strengths: ['25mcg', '50mcg', '75mcg', '100mcg'],
        baseMrp: 150,
      },
      {
        stem: 'AzithroMax Pulse',
        composition: 'Azithromycin Dihydrate IP',
        usage: 'Complete the full prescribed 3-day or 5-day course as advised.',
        desc: 'Macrolide antibiotic engineered for rapid tissue penetration in upper and lower respiratory tract infections.',
        packs: ['Strip of 5 Tablets', 'Strip of 3 Tablets', 'Oral Suspension 15ml'],
        strengths: ['250mg', '500mg'],
        baseMrp: 132,
      },
    ],
  },
  {
    category: 'OTC',
    count: 1800,
    requiresPrescription: false,
    brands: [
      'GSK Consumer',
      'Reckitt Benckiser',
      'Sanofi',
      'Cipla Health',
      'Abbott',
      'Johnson & Johnson',
      'Bayer',
      'Piramal Pharma',
    ],
    subcategories: [
      'Pain & Fever Relief',
      'Cold & Cough',
      'Antacids & Digestion',
      'First Aid & Antiseptics',
      'Allergy & Sinus',
    ],
    bases: [
      {
        stem: 'ParaRelief Rapid',
        composition: 'Paracetamol IP with Optizorb Matrix',
        usage: 'Take 1 tablet every 6 hours as needed for fever or body ache. Do not exceed 4g daily.',
        desc: 'Fast-dissolving analgesic and antipyretic tablets gentle on the stomach for headache, fever, and muscular pain.',
        packs: ['Strip of 15 Tablets', 'Strip of 10 Tablets', 'Pediatric Drops 15ml'],
        strengths: ['500mg', '650mg', '120mg/5ml'],
        baseMrp: 42,
      },
      {
        stem: 'Respira Cough Elixir',
        composition: 'Dextromethorphan + Ambroxol + Guaifenesin',
        usage: 'Measure 10ml with the included dosing cup up to 3 times daily.',
        desc: 'Sugar-free soothing broncho-mucolytic syrup that loosens phlegm and calms dry or productive cough.',
        packs: ['Bottle of 100ml', 'Bottle of 200ml'],
        strengths: ['Adult Formula', 'Sugar-Free'],
        baseMrp: 128,
      },
      {
        stem: 'GastroCool Mint Gel',
        composition: 'Magaldrate + Simethicone Oral Suspension',
        usage: 'Shake well and take 2 teaspoons after meals or at onset of heartburn.',
        desc: 'Rapid-acting antacid and antiflatulent suspension delivering cooling relief from acidity, bloating, and indigestion.',
        packs: ['Bottle of 170ml', 'Bottle of 450ml', 'Pack of 12 Chewable Tabs'],
        strengths: ['Mint Fresh', 'Saunf Mint'],
        baseMrp: 154,
      },
      {
        stem: 'DermaShield Antiseptic',
        composition: 'Povidone-Iodine 5% w/w / Chlorhexidine',
        usage: 'Clean affected area and apply gently 2 times daily with sterile gauze.',
        desc: 'Non-stinging broad-spectrum topical antiseptic for minor cuts, abrasions, burns, and wound hygiene.',
        packs: ['Tube of 20g', 'Solution Bottle 100ml', 'Spray 75ml'],
        strengths: ['5% Ointment', '10% Solution'],
        baseMrp: 95,
      },
      {
        stem: 'HydraLyte ORS Pro',
        composition: 'WHO-Formula Sodium Citrate + Dextrose + Potassium',
        usage: 'Dissolve one sachet in 1L clean drinking water and consume within 24 hours.',
        desc: 'Clinically balanced oral rehydration salts restoring electrolytes during heat exhaustion, fatigue, or dehydration.',
        packs: ['Pack of 5 Sachets', 'Tetra Pack 200ml x 4'],
        strengths: ['Citrus', 'Unflavored WHO', 'Apple'],
        baseMrp: 110,
      },
    ],
  },
  {
    category: 'Personal Care',
    count: 1500,
    requiresPrescription: false,
    brands: [
      'Derma Lab',
      'Cetaphil',
      'La Roche-Posay',
      'Bioderma',
      'Minimalist',
      'Sebamed',
      'Neutrogena',
      'CeraVe',
    ],
    subcategories: [
      'Dermatology Cleansers',
      'Sun Protection',
      'Barrier Serums',
      'Scalp & Hair Care',
      'Oral Hygiene',
    ],
    bases: [
      {
        stem: 'Derma Lab Clinical Cleanser',
        composition: 'Niacinamide 2% + Panthenol B5 + Ceramide NP',
        usage: 'Massage onto damp skin for 30 seconds morning and night, then rinse with lukewarm water.',
        desc: 'Soap-free, pH-balanced 5.5 dermatological cleanser formulated for sensitive, redness-prone, and compromised skin barriers.',
        packs: ['Pump Bottle 200ml', 'Value Bottle 500ml', 'Travel Tube 100ml'],
        strengths: ['Gentle Hydrating', 'Salicylic 2%'],
        baseMrp: 499,
      },
      {
        stem: 'Solar Shield Mineral SPF 50+',
        composition: 'Zinc Oxide + Titanium Dioxide + Vitamin E',
        usage: 'Apply two finger-lengths evenly 15 minutes before sun exposure. Reapply every 3 hours.',
        desc: 'Broad-spectrum PA++++ fragrance-free matte sunscreen leaving zero white cast on daily urban wear.',
        packs: ['Tube of 50ml', 'Tube of 100ml'],
        strengths: ['Matte Invisible', 'Aqua Gel'],
        baseMrp: 649,
      },
      {
        stem: 'Hydra+ Ceramide Serum',
        composition: 'Multi-Molecular Hyaluronic Acid 2% + Ceramides',
        usage: 'Apply 3 drops to slightly damp face before moisturizer morning and evening.',
        desc: 'Clinical-strength humectant serum locking in deep epidermal hydration for 48 hours without clogging pores.',
        packs: ['Dropper Bottle 30ml', 'Dropper Bottle 50ml'],
        strengths: ['2% HA + B5', '10% Niacinamide'],
        baseMrp: 595,
      },
      {
        stem: 'Ketozole Anti-Dandruff Rinse',
        composition: 'Ketoconazole 2% + Zinc Pyrithione',
        usage: 'Lather onto wet scalp, leave for 3 minutes, and rinse thoroughly twice weekly.',
        desc: 'Dermatologist-recommended antifungal scalp treatment clearing stubborn flaking and soothing scalp itch.',
        packs: ['Bottle of 120ml', 'Bottle of 200ml'],
        strengths: ['Clinical 2%', 'Gentle 1%'],
        baseMrp: 380,
      },
    ],
  },
  {
    category: 'Baby Care',
    count: 1000,
    requiresPrescription: false,
    brands: [
      'Little Bloom',
      'Sebamed Baby',
      'Cetaphil Baby',
      'Aveeno Baby',
      'Himalaya Baby',
      'Mothercare',
      'Chicco',
    ],
    subcategories: [
      'Baby Bath & Wash',
      'Pediatric Lotions',
      'Diaper Care',
      'Infant Feeding',
      'Baby Wellness',
    ],
    bases: [
      {
        stem: 'Little Bloom Pediatric Lotion',
        composition: 'Colloidal Oatmeal + Shea Butter + Chamomile Extract',
        usage: 'Warm a small amount between palms and massage gently over baby skin after bath.',
        desc: 'Hypoallergenic, paraben-free pediatric moisturizing lotion clinically tested to protect delicate newborn skin.',
        packs: ['Bottle of 250ml', 'Pump Bottle 400ml'],
        strengths: ['Chamomile & Oat', 'Ceramide Rich'],
        baseMrp: 395,
      },
      {
        stem: 'Little Bloom Mild Organic Wash',
        composition: 'Calendula Flower + Lavender + Plant Glucosides',
        usage: 'Dispense onto wet washcloth, gently cleanse hair and body, and rinse with warm water.',
        desc: 'Tear-free pH 5.5 organic baby wash preserving natural lipid moisture for sensitive newborn skin.',
        packs: ['Pump Bottle 300ml', 'Value Pack 500ml'],
        strengths: ['Tear-Free Formula', 'Fragrance-Free'],
        baseMrp: 420,
      },
      {
        stem: 'ZincGuard Diaper Barrier Cream',
        composition: 'Pharmaceutical Zinc Oxide 15% + Panthenol',
        usage: 'Apply a protective layer cleanly at every diaper change.',
        desc: 'Fast-soothing breathable barrier ointment shielding delicate skin from moisture friction and redness.',
        packs: ['Tube of 50g', 'Tube of 100g'],
        strengths: ['15% Zinc', 'Ultra Gentle'],
        baseMrp: 290,
      },
      {
        stem: 'PureWater 99% Baby Wipes',
        composition: 'RO Purified Water 99.4% + Aloe Vera',
        usage: 'Pull wipe gently and reseal lid tightly after each use.',
        desc: 'Extra-thick biodegradable cotton-blend wipes free from alcohol, chlorine, and synthetic fragrance.',
        packs: ['Pack of 72 Wipes', 'Value Bundle 3 x 72'],
        strengths: ['Unscented', 'Sensitive'],
        baseMrp: 249,
      },
    ],
  },
  {
    category: 'Devices',
    count: 900,
    requiresPrescription: false,
    brands: [
      'Omron',
      'Accu-Chek',
      'Dr. Morepen',
      'Beurer',
      'Rossmax',
      'BPL Medical',
      'Philips Respironics',
    ],
    subcategories: [
      'BP Monitors',
      'Blood Glucose Meters',
      'Pulse Oximeters',
      'Thermometers',
      'Nebulizers & Vaporizers',
    ],
    bases: [
      {
        stem: 'Precision Upper-Arm BP Monitor',
        composition: 'Intellisense Oscillometric Sensor + Wide-Range Cuff',
        usage: 'Wrap cuff 2cm above elbow, rest seated for 5 minutes, and press Start.',
        desc: 'Clinically validated automatic blood pressure monitor featuring irregular heartbeat detection and 60-reading memory.',
        packs: ['Device + Universal Cuff', 'Device + AC Adapter Kit'],
        strengths: ['Bluetooth Sync', 'Standard Digital'],
        baseMrp: 2890,
      },
      {
        stem: 'PulseCheck SpO2 Finger Oximeter',
        composition: 'Dual-Wavelength Optical LED Sensor',
        usage: 'Insert index finger nail-side up and remain still for 8 seconds for SpO2 and pulse rate.',
        desc: 'High-contrast OLED fingertip pulse oximeter delivering hospital-grade blood oxygen saturation and perfusion index.',
        packs: ['Single Unit + Lanyard', 'Unit + Carry Case'],
        strengths: ['OLED Dual Color', 'Pediatric & Adult'],
        baseMrp: 1490,
      },
      {
        stem: 'ThermoScan Contactless IR',
        composition: 'Medical-Grade Infrared Thermopile Array',
        usage: 'Hold 3cm from center of forehead and press trigger for 1-second readout.',
        desc: 'Zero-contact fever thermometer with fever alert tone, silent night mode, and 32-reading clinical log.',
        packs: ['Unit + 2 AAA Batteries', 'Clinical Pro Kit'],
        strengths: ['Dual Mode °C/°F', 'Silent Night'],
        baseMrp: 1850,
      },
      {
        stem: 'GlucoTrack Active Meter Kit',
        composition: 'Electrochemical Biosensor + 25 Test Strips',
        usage: 'Insert strip, apply tiny 0.6µL capillary blood drop, and read result in 5 seconds.',
        desc: 'No-coding blood glucose monitoring system engineered for accurate home diabetes management.',
        packs: ['Meter + 25 Strips', 'Meter + 50 Strips'],
        strengths: ['Auto-Code', 'USB Export'],
        baseMrp: 1299,
      },
    ],
  },
  {
    category: 'Ayurveda',
    count: 900,
    requiresPrescription: false,
    brands: [
      'Himalaya Wellness',
      'Dabur',
      'Kottakkal Arya Vaidya',
      'Baidyanath',
      'Kerala Ayurveda',
      'Zandu',
      'Organic India',
    ],
    subcategories: [
      'Adaptogens & Stress',
      'Immunity Formulations',
      'Digestive Tonics',
      'Joint & Pain Oils',
      'Liver & Metabolic Care',
    ],
    bases: [
      {
        stem: 'Ashwagandha Root Extract',
        composition: 'Standardized Withania somnifera Root 5% Withanolides',
        usage: 'Take 1 capsule or 2ml extract twice daily with warm water or milk.',
        desc: 'Classical Ayurvedic adaptogen supporting cortisol balance, restful sleep quality, and cellular stamina.',
        packs: ['Glass Jar 60 Capsules', 'Liquid Tonic 60ml'],
        strengths: ['500mg Extract', 'KSM-66 Pure'],
        baseMrp: 540,
      },
      {
        stem: 'Chyawanprash Avaleha Gold',
        composition: 'Wild Amla + 41 Classical Ayurvedic Botanicals',
        usage: 'Consume 1 teaspoonful every morning followed by warm milk or water.',
        desc: 'Time-tested Rasayana immunity formulation rich in natural bioflavonoids and seasonal respiratory support.',
        packs: ['Glass Jar 500g', 'Family Jar 1kg'],
        strengths: ['Sugar-Free', 'Saffron Enriched'],
        baseMrp: 425,
      },
      {
        stem: 'Triphala Gut Balance',
        composition: 'Amalaki + Bibhitaki + Haritaki (1:1:1)',
        usage: 'Take 2 tablets at bedtime with lukewarm water.',
        desc: 'Gentle non-habit-forming herbal bowel regulator supporting healthy gut motility and detoxification.',
        packs: ['Bottle of 60 Tablets', 'Churna Jar 200g'],
        strengths: ['Organic Certified', '650mg Tablets'],
        baseMrp: 260,
      },
      {
        stem: 'Mahanarayana Joint Relief Oil',
        composition: 'Sesame Oil Infused with 30 Analgesic Herbs',
        usage: 'Warm gently and massage over joints and muscles for 10 minutes.',
        desc: 'Traditional cold-infused Ayurvedic oil alleviating joint stiffness, backache, and post-exercise soreness.',
        packs: ['Bottle of 100ml', 'Bottle of 200ml'],
        strengths: ['Classical Blend', 'Deep Heat'],
        baseMrp: 340,
      },
    ],
  },
  {
    category: 'Supplements',
    count: 900,
    requiresPrescription: false,
    brands: [
      'HealthKart',
      'Carbamide Forte',
      'Protinex',
      'Swisse',
      'TrueBasics',
      'Ensure',
      'Neurobion',
    ],
    subcategories: [
      'Omega-3 & Heart',
      'Vitamins & Minerals',
      'Clinical Nutrition',
      'Bone & Joint Health',
      'Gut Probiotics',
    ],
    bases: [
      {
        stem: 'Omega-3 Wild Catch Softgels',
        composition: 'EPA 360mg + DHA 240mg Molecularly Distilled Fish Oil',
        usage: 'Take 1 enteric-coated softgel daily with your primary meal.',
        desc: 'Mercury-free triple-strength Omega-3 softgels supporting cardiovascular, cognitive, and ocular health.',
        packs: ['Amber Jar 90 Softgels', 'Jar of 60 Softgels'],
        strengths: ['1000mg Triple', 'Double Strength'],
        baseMrp: 799,
      },
      {
        stem: 'D3 + K2 MK-7 Bone Matrix',
        composition: 'Cholecalciferol 2000 IU + Menaquinone-7 55mcg',
        usage: 'Take 1 capsule daily after breakfast for optimal fat-soluble absorption.',
        desc: 'Synergistic vitamin D3 and K2 formula directing calcium absorption into bone density rather than soft tissue.',
        packs: ['Bottle of 60 Capsules', 'Bottle of 120 Tablets'],
        strengths: ['2000 IU', '60,000 IU Weekly'],
        baseMrp: 495,
      },
      {
        stem: 'BioPro 50B Probiotic Complex',
        composition: '14 Clinically Studied Lactobacillus & Bifidobacterium Strains',
        usage: 'Swallow 1 delayed-release capsule before your first meal.',
        desc: 'Shelf-stable 50 Billion CFU microbiome supplement restoring digestive flora and nutrient assimilation.',
        packs: ['Bottle of 30 Capsules', 'Bottle of 60 Capsules'],
        strengths: ['50 Billion CFU', '30 Billion CFU'],
        baseMrp: 680,
      },
      {
        stem: 'Complete Immuno-Protein Powder',
        composition: 'Hydrolyzed Whey + Soy Isolate + 26 Vitamins',
        usage: 'Mix 2 scoops (30g) into 200ml warm milk or water once daily.',
        desc: 'Balanced clinical nutrition powder engineered for muscle recovery, convalescence, and daily energy.',
        packs: ['Tin of 400g', 'Jar of 750g'],
        strengths: ['Zero Added Sugar', 'Vanilla Clinical'],
        baseMrp: 650,
      },
    ],
  },
];

function buildSearchKeywords(
  name: string,
  brand: string,
  category: string,
  subcategory: string,
  composition: string
): string[] {
  const raw = `${name} ${brand} ${category} ${subcategory} ${composition}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const unique: string[] = [];
  for (const token of raw) {
    if (!unique.includes(token)) {
      unique.push(token);
      if (unique.length >= 15) break;
    }
  }
  return unique.length > 0 ? unique : ['pharmacy'];
}

let cachedCatalog: Product[] | null = null;

export function generate10000Products(): Product[] {
  if (cachedCatalog) return cachedCatalog;

  const products: Product[] = [];
  let globalIndex = 1;

  for (const bp of BLUEPRINTS) {
    for (let i = 0; i < bp.count; i++) {
      const base = bp.bases[i % bp.bases.length];
      const brand = bp.brands[(i + Math.floor(i / bp.bases.length)) % bp.brands.length];
      const subcategory = bp.subcategories[i % bp.subcategories.length];
      const strength = base.strengths[Math.floor(i / bp.bases.length) % base.strengths.length];
      const pack = base.packs[Math.floor(i / (bp.bases.length * base.strengths.length)) % base.packs.length];

      const variantCode = Math.floor(i / (bp.bases.length * base.strengths.length * base.packs.length)) + 1;
      const suffix = variantCode > 1 ? ` · Batch ${variantCode}` : '';
      const name = `${brand} ${base.stem} ${strength} (${pack})${suffix}`.slice(0, 175);

      const discountPercentage = 8 + ((i * 7 + globalIndex * 3) % 23); // 8% to 30%
      const mrp = Math.round(base.baseMrp * (1 + ((i % 9) * 0.08)));
      const price = Math.max(15, Math.round(mrp * (1 - discountPercentage / 100)));
      const stockCount = 14 + ((i * 13 + globalIndex) % 380);
      const id = `TP-${String(globalIndex).padStart(5, '0')}`;

      products.push({
        id,
        name,
        brand,
        category: bp.category,
        subcategory,
        price,
        mrp,
        discountPercentage,
        stockCount,
        requiresPrescription: bp.requiresPrescription,
        description: `${base.desc} Manufactured under GMP-certified quality standards by ${brand}.`,
        composition: base.composition,
        usageInstructions: base.usage,
        imageUrl: CATEGORY_IMAGE_MAP[bp.category],
        searchKeywords: buildSearchKeywords(name, brand, bp.category, subcategory, base.composition),
      });

      globalIndex++;
    }
  }

  cachedCatalog = products;
  return products;
}
