// DOCTOR MODE patient cases — expansion pack 3. Teaching material only, not medical advice.
const k = (id, o) => ({ id, ...o });

export const CASES3 = [
  k('case-pcos', {
    title: 'Irregular periods and trouble conceiving',
    presentation: 'A 27-year-old reports periods every two to three months, acne, coarse hair on the chin and upper lip, and a year of trying to conceive without success. BMI 31.',
    vitals: { Temperature: '36.7 °C', 'Heart rate': '76/min', 'Blood pressure': '128/80 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Testosterone': '3.2 nmol/L (0.5–1.7)',
      'LH:FSH ratio': '2.8 (≈1)',
      'Fasting insulin': '22 mU/L (2–10)',
      'Pelvic ultrasound': 'Multiple small peripheral follicles, "string of pearls"',
      'TSH / prolactin': 'Normal',
    },
    diagnosis: 'pcos', disease: 'pcos',
    options: [
      { med: 'metformin', mg: 500, every: 12, n: 60, correct: true, outcome: 'Reasonable: metformin tackles the insulin resistance that drives the excess androgens, helps with weight and can restore ovulation. Lifestyle change is first-line, with letrozole added specifically for fertility.' },
      { med: 'prednisone', mg: 20, every: 24, n: 14, correct: false, outcome: 'No role here — steroids would worsen weight and glucose and do nothing for the ovarian androgens.' },
      { med: 'levothyroxine', mg: 100, every: 24, n: 90, correct: false, outcome: 'Treats the wrong gland: the thyroid was normal. Thyroid disease was excluded precisely because it can mimic this.' },
    ],
    teaching: 'PCOS is diagnosed by two of three: irregular ovulation, clinical or biochemical androgen excess, and polycystic ovaries on scan. Address insulin resistance; manage fertility, androgen and metabolic strands separately.',
  }),
  k('case-crohns', {
    title: 'Crampy pain, weight loss and mouth ulcers',
    presentation: 'A 24-year-old has three months of crampy right-sided abdominal pain, non-bloody diarrhoea, 7 kg weight loss and recurrent mouth ulcers. A smoker. There is a tender right iliac-fossa mass.',
    vitals: { Temperature: '37.8 °C', 'Heart rate': '92/min', 'Blood pressure': '116/72 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Faecal calprotectin': '600 µg/g (<50)',
      'C-reactive protein': '45 mg/L (<5)',
      'Colonoscopy': 'Patchy deep ulcers with skip lesions and a cobblestoned terminal ileum',
      'Biopsy': 'Transmural inflammation with non-caseating granulomas',
      'Albumin': '28 g/L',
    },
    diagnosis: 'crohns', disease: 'crohns',
    options: [
      { med: 'prednisone', mg: 40, every: 24, n: 28, correct: true, outcome: 'Correct for inducing remission in a flare: a tapering course of corticosteroid settles the inflammation, while a steroid-sparing agent (azathioprine) or a biologic is started for maintenance. Steroids are not for long-term control.' },
      { med: 'metronidazole', mg: 400, every: 8, n: 14, correct: false, outcome: 'Has a role in perianal disease but will not control this active ileocolitis on its own — the flare continues.' },
      { med: 'cipro', mg: 500, every: 12, n: 14, correct: false, outcome: 'This is not primarily an infection; an antibiotic alone leaves the immune-driven inflammation untreated.' },
    ],
    teaching: 'Crohn\'s is transmural and discontinuous, anywhere from mouth to anus, with granulomas — unlike the continuous mucosal disease of ulcerative colitis. Smoking worsens it. Induce remission, then maintain it.',
  }),
  k('case-lyme-dox', {
    title: 'An expanding rash after a country walk',
    presentation: 'A 40-year-old noticed a slowly enlarging red ring on the thigh ten days after hiking in long grass, now 12 cm across with central clearing. Mild fever, headache and aching joints.',
    vitals: { Temperature: '37.9 °C', 'Heart rate': '82/min', 'Blood pressure': '124/78 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Rash': 'Target-like erythema migrans, painless',
      'Tick exposure': 'Walking in tick-endemic grassland',
      'Serology': 'Early — may still be negative; clinical diagnosis',
      'ECG': 'Normal PR interval (no carditis)',
    },
    diagnosis: 'lyme', disease: 'lyme',
    options: [
      { med: 'doxycycline', mg: 100, every: 12, n: 14, correct: true, outcome: 'Correct: a 10–14 day course of doxycycline clears early Lyme disease and also covers possible co-infection. Treat on the classic rash alone — do not wait for serology, which lags behind.' },
      { med: 'aciclovir', mg: 400, every: 8, n: 14, correct: false, outcome: 'Wrong target entirely: this is a spirochaete, not a herpesvirus. The infection progresses toward joint and nerve involvement.' },
      { med: 'fluconazole', mg: 200, every: 24, n: 14, correct: false, outcome: 'An antifungal does nothing to a bacterium; the disease advances.' },
    ],
    teaching: 'Erythema migrans is diagnostic of early Lyme disease — treat clinically without waiting for antibody tests. Doxycycline is first-line in adults; untreated infection can spread to joints, heart and nerves.',
  }),
  k('case-gout-fbx', {
    title: 'A hot, swollen big toe at 3 a.m.',
    presentation: 'A 55-year-old man wakes with an exquisitely painful, red, swollen first toe joint, unable to bear even a bedsheet. Third such attack this year. Drinks beer daily; takes a thiazide for blood pressure.',
    vitals: { Temperature: '37.5 °C', 'Heart rate': '88/min', 'Blood pressure': '146/90 mmHg', 'O₂ saturation': '98%' },
    tests: {
      'Joint aspirate': 'Negatively birefringent needle-shaped crystals',
      'Serum urate': '560 µmol/L (<420)',
      'Creatinine': '110 µmol/L',
      'Liver enzymes': 'Mildly raised (alcohol)',
    },
    diagnosis: 'gout', disease: 'gout',
    options: [
      { med: 'febuxostat', mg: 80, every: 24, n: 90, correct: true, outcome: 'Correct for long-term prevention once the acute attack has settled: febuxostat blocks xanthine oxidase and lowers urate, dissolving the crystal stores. Start low with flare cover, and it suits those who cannot take allopurinol.' },
      { med: 'allopurinol', mg: 100, every: 24, n: 90, correct: false, outcome: 'Also a urate-lowering drug and usually first-line — a reasonable alternative — but here febuxostat is the intended answer; note neither should be started during the acute flare without cover.' },
      { med: 'aspirin', mg: 300, every: 8, n: 14, correct: false, outcome: 'Harmful here: low-dose salicylate actually raises urate by reducing its excretion, and can prolong the attack.' },
    ],
    teaching: 'Diagnose gout on negatively birefringent urate crystals. Treat the acute attack (NSAID, colchicine or steroid) separately from long-term urate lowering, which is started later with flare prophylaxis. Review the thiazide and the alcohol.',
  }),
  k('case-psoriasis', {
    title: 'Scaly plaques and sore joints',
    presentation: 'A 38-year-old has thick, silvery-scaled red plaques over both elbows, knees and scalp, worsening over a year, with pitted nails and stiff, swollen finger joints in the mornings.',
    vitals: { Temperature: '36.8 °C', 'Heart rate': '74/min', 'Blood pressure': '126/82 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Skin exam': 'Well-demarcated plaques with silvery scale; bleeding points on scale removal',
      'Nails': 'Pitting and onycholysis',
      'Joints': 'Dactylitis of two fingers; rheumatoid factor negative',
      'C-reactive protein': '12 mg/L',
    },
    diagnosis: 'psoriasis', disease: 'psoriasis',
    options: [
      { med: 'methotrexate', mg: 15, every: 168, n: 12, correct: true, outcome: 'Correct for moderate–severe disease with joint involvement: weekly methotrexate (with folic acid) treats both the skin and the psoriatic arthritis. Topicals and phototherapy cover milder skin-only disease; biologics if this fails.' },
      { med: 'prednisone', mg: 30, every: 24, n: 14, correct: false, outcome: 'Avoid: systemic steroids can trigger a severe rebound or pustular flare of psoriasis when withdrawn.' },
      { med: 'aciclovir', mg: 400, every: 8, n: 14, correct: false, outcome: 'This is not a viral rash; an antiviral does nothing and the plaques persist.' },
    ],
    teaching: 'Plaque psoriasis is T-cell–driven over-proliferation of keratinocytes. Match treatment to severity and to joint involvement; methotrexate and biologics treat both skin and arthritis. Beware triggering a flare with systemic steroids.',
  }),
];
