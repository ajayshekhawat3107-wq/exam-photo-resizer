/**
 * Comprehensive Exam, Form & Job Portal Preset Library
 * Always advise users to verify with the latest official notification.
 */

export const CATEGORY_LABELS = {
  central: 'Central Exams',
  entrance: 'Entrance Exams',
  banking: 'Banking & Defence',
  state: 'State PSC & Police',
  id: 'ID & Visa Portals',
  custom: 'Custom',
};

export const EXAM_PRESETS = [
  // CENTRAL EXAMS
  {
    id: 'ssc-cgl',
    name: 'SSC (CGL / CHSL / GD / MTS)',
    category: 'central',
    slug: 'ssc-cgl-photo-resizer',
    keywords: 'ssc cgl chsl gd mts photo signature resizer',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 20, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'Photo wearing cap, spectacles, or with blurred face.',
      'Signature uploaded in capital letters or outside 10–20 KB.',
      'Photo larger than 50 KB or smaller than 20 KB.',
    ],
    faqs: [
      { q: 'What is the SSC CGL photo size in KB?', a: 'SSC typically requires a JPEG photograph between 20 KB and 50 KB at 3.5 cm × 4.5 cm (approx 200 × 230 px).' },
      { q: 'What is the SSC signature size?', a: 'SSC requires a clear signature on white paper in JPEG format between 10 KB and 20 KB (approx 140 × 60 px).' },
    ],
  },
  {
    id: 'upsc-cse',
    name: 'UPSC (CSE / NDA / CAPF)',
    category: 'central',
    slug: 'upsc-signature-resizer',
    keywords: 'upsc civil services ias nda capf cds photo signature',
    docs: {
      photo: { width: 350, height: 350, unit: 'px', minKb: 20, maxKb: 300, dpi: 200, format: 'image/jpeg' },
      signature: { width: 350, height: 350, unit: 'px', minKb: 20, maxKb: 300, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'Pixel dimensions below 350 × 350 px or above 1000 × 1000 px.',
      'Name and Date of Photo missing when required by notification.',
      'File size under 20 KB or exceeding 300 KB.',
    ],
    faqs: [
      { q: 'What are UPSC photo pixel dimensions?', a: 'UPSC requires minimum 350 × 350 px (up to 1000 × 1000 px) in JPG format between 20 KB and 300 KB.' },
      { q: 'Does UPSC require Name & Date on photo?', a: 'Recent UPSC notifications require candidate name and date of photograph printed clearly at the bottom. Use our DOP Slate toggle!' },
    ],
  },
  {
    id: 'rrb-ntpc',
    name: 'Railways (RRB NTPC / Group D / ALP)',
    category: 'central',
    slug: 'rrb-ntpc-photo-resizer',
    keywords: 'railway rrb ntpc group d alp technician photo signature',
    docs: {
      photo: { width: 320, height: 240, unit: 'px', minKb: 30, maxKb: 70, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 30, maxKb: 70, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'Dark or patterned background instead of plain white.',
      'Photo under 30 KB or over 70 KB.',
    ],
  },

  // ENTRANCE EXAMS
  {
    id: 'neet-ug',
    name: 'NEET UG / PG',
    category: 'entrance',
    slug: 'neet-ug-photo-resizer',
    keywords: 'neet ug pg nta medical postcard passport photo signature',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 10, maxKb: 200, dpi: 300, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 4, maxKb: 30, dpi: 200, format: 'image/jpeg' },
      thumb: { width: 256, height: 256, unit: 'px', minKb: 10, maxKb: 200, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'Less than 80% face coverage without ears visible.',
      'Missing Name & Date of Photo on white background.',
      'Signature uploaded in all-caps or outside 4–30 KB.',
    ],
  },
  {
    id: 'jee-main',
    name: 'JEE Main',
    category: 'entrance',
    slug: 'jee-main-photo-resizer',
    keywords: 'jee main nta engineering photo signature',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 10, maxKb: 200, dpi: 300, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 4, maxKb: 30, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'gate',
    name: 'GATE',
    category: 'entrance',
    slug: 'gate-photo-resizer',
    keywords: 'gate iit mtech photo signature',
    docs: {
      photo: { width: 480, height: 640, unit: 'px', minKb: 5, maxKb: 200, dpi: 200, format: 'image/jpeg' },
      signature: { width: 560, height: 160, unit: 'px', minKb: 5, maxKb: 200, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'cuet',
    name: 'CUET (UG / PG)',
    category: 'entrance',
    slug: 'cuet-photo-resizer',
    keywords: 'cuet ug pg nta university photo signature',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 10, maxKb: 200, dpi: 200, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 4, maxKb: 30, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'ugc-net',
    name: 'UGC NET',
    category: 'entrance',
    slug: 'ugc-net-photo-resizer',
    keywords: 'ugc net jrf nta photo signature',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 10, maxKb: 200, dpi: 200, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 4, maxKb: 30, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'ctet',
    name: 'CTET',
    category: 'entrance',
    slug: 'ctet-photo-resizer',
    keywords: 'ctet cbse teacher photo signature',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 10, maxKb: 100, dpi: 200, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 3, maxKb: 30, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'cat-iim',
    name: 'CAT (IIM)',
    category: 'entrance',
    slug: 'cat-iim-photo-resizer',
    keywords: 'cat iim mba photo signature white background',
    docs: {
      photo: { width: 413, height: 531, unit: 'px', minKb: 20, maxKb: 80, dpi: 300, format: 'image/jpeg' },
      signature: { width: 320, height: 120, unit: 'px', minKb: 10, maxKb: 80, dpi: 300, format: 'image/jpeg' },
    },
  },

  // BANKING & DEFENCE
  {
    id: 'ibps-po',
    name: 'IBPS (PO / Clerk / RRB)',
    category: 'banking',
    slug: 'ibps-photo-signature-resizer',
    keywords: 'ibps po clerk rrb bank thumb handwritten declaration',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 20, dpi: 200, format: 'image/jpeg' },
      thumb: { width: 240, height: 240, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      declaration: { width: 800, height: 400, unit: 'px', minKb: 50, maxKb: 100, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'Handwritten declaration outside 50–100 KB or 800 × 400 px.',
      'Left thumb impression smudged or exceeding 50 KB.',
      'Signature in block/capital letters.',
    ],
  },
  {
    id: 'sbi-po',
    name: 'SBI (PO / Clerk)',
    category: 'banking',
    slug: 'sbi-po-photo-resizer',
    keywords: 'sbi po clerk bank photo signature thumb declaration',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 20, dpi: 200, format: 'image/jpeg' },
      thumb: { width: 240, height: 240, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      declaration: { width: 800, height: 400, unit: 'px', minKb: 50, maxKb: 100, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'agniveer',
    name: 'Agniveer (Army / Navy / Air Force)',
    category: 'banking',
    slug: 'agniveer-photo-resizer',
    keywords: 'agniveer army navy airforce defence rally photo signature',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 10, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 50, dpi: 200, format: 'image/jpeg' },
    },
  },

  // STATE PSC & POLICE
  {
    id: 'up-police',
    name: 'UP Police',
    category: 'state',
    slug: 'up-police-photo-resizer',
    keywords: 'up police constable si uppbpb photo signature',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 5, maxKb: 20, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'bihar-police',
    name: 'Bihar Police (CSBC / BPSC)',
    category: 'state',
    slug: 'bihar-police-photo-resizer',
    keywords: 'bihar police csbc bpsc photo signature',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 15, maxKb: 25, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 15, maxKb: 25, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'mp-police',
    name: 'MP Police / MPESB',
    category: 'state',
    slug: 'mp-police-photo-resizer',
    keywords: 'mp police mpesb vyapam photo signature',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 20, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'wbcs',
    name: 'WBCS (West Bengal PSC)',
    category: 'state',
    slug: 'wbcs-photo-resizer',
    keywords: 'wbcs wbpsc west bengal psc photo signature',
    docs: {
      photo: { width: 200, height: 230, unit: 'px', minKb: 20, maxKb: 100, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 50, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'mpsc',
    name: 'MPSC (Maharashtra)',
    category: 'state',
    slug: 'mpsc-photo-resizer',
    keywords: 'mpsc maharashtra psc photo signature',
    docs: {
      photo: { width: 200, height: 250, unit: 'px', minKb: 20, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 140, height: 60, unit: 'px', minKb: 10, maxKb: 20, dpi: 200, format: 'image/jpeg' },
    },
  },

  // ID & VISA PORTALS
  {
    id: 'pan-nsdl',
    name: 'PAN Card (NSDL)',
    category: 'id',
    slug: 'pan-card-photo-resize',
    keywords: 'pan card nsdl protean photo signature 200 dpi',
    docs: {
      photo: { width: 200, height: 200, unit: 'px', minKb: 5, maxKb: 50, dpi: 200, format: 'image/jpeg' },
      signature: { width: 354, height: 157, unit: 'px', minKb: 5, maxKb: 50, dpi: 200, format: 'image/jpeg' },
    },
    rejections: [
      'NSDL requires exact 200 DPI metadata in the JPEG header.',
      'Photo size exceeding 50 KB or wrong 2.5 × 3.5 cm / 200×200 px ratio.',
    ],
  },
  {
    id: 'pan-uti',
    name: 'PAN Card (UTI / UTIITSL)',
    category: 'id',
    slug: 'pan-uti-photo-resizer',
    keywords: 'pan card uti utiitsl photo signature 300 dpi 600 dpi',
    docs: {
      photo: { width: 213, height: 213, unit: 'px', minKb: 5, maxKb: 30, dpi: 300, format: 'image/jpeg' },
      signature: { width: 400, height: 200, unit: 'px', minKb: 5, maxKb: 60, dpi: 600, format: 'image/jpeg' },
    },
  },
  {
    id: 'aadhaar',
    name: 'Aadhaar Update Portal',
    category: 'id',
    slug: 'aadhaar-photo-resizer',
    keywords: 'aadhaar uidai myaadhaar photo',
    docs: {
      photo: { width: 350, height: 450, unit: 'px', minKb: 10, maxKb: 200, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'sarathi-dl',
    name: 'Driving Licence (Sarathi Parivahan)',
    category: 'id',
    slug: 'sarathi-dl-photo-resizer',
    keywords: 'driving licence dl sarathi parivahan ll photo signature',
    docs: {
      photo: { width: 140, height: 180, unit: 'px', minKb: 5, maxKb: 20, dpi: 200, format: 'image/jpeg' },
      signature: { width: 256, height: 64, unit: 'px', minKb: 5, maxKb: 20, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'voter-id',
    name: 'Voter ID (NVSP / ECI)',
    category: 'id',
    slug: 'voter-id-photo-resizer',
    keywords: 'voter id nvsp eci epic photo',
    docs: {
      photo: { width: 200, height: 260, unit: 'px', minKb: 10, maxKb: 200, dpi: 200, format: 'image/jpeg' },
    },
  },
  {
    id: 'indian-passport',
    name: 'Indian Passport (PSK)',
    category: 'id',
    slug: 'indian-passport-photo-resizer',
    keywords: 'indian passport seva psk 2x2 inch photo',
    docs: {
      photo: { width: 600, height: 600, unit: 'px', minKb: 20, maxKb: 300, dpi: 300, format: 'image/jpeg' },
      signature: { width: 350, height: 150, unit: 'px', minKb: 10, maxKb: 100, dpi: 300, format: 'image/jpeg' },
    },
  },
  {
    id: 'visa-global',
    name: 'US / UK / Schengen Visa',
    category: 'id',
    slug: 'visa-photo-resizer',
    keywords: 'us ds160 uk schengen canada visa passport photo 2x2 35x45',
    docs: {
      photo: { width: 600, height: 600, unit: 'px', minKb: 20, maxKb: 240, dpi: 300, format: 'image/jpeg' },
    },
  },
  {
    id: 'linkedin-profile',
    name: 'LinkedIn / Resume Profile',
    category: 'id',
    slug: 'linkedin-photo-resizer',
    keywords: 'linkedin resume cv profile photo square',
    docs: {
      photo: { width: 400, height: 400, unit: 'px', minKb: 20, maxKb: 200, dpi: 200, format: 'image/jpeg' },
    },
  },
];
