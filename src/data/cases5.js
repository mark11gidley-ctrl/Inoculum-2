// DOCTOR MODE patient cases — expansion pack 5. Teaching material only, not medical advice.
const k = (id, o) => ({ id, ...o });

export const CASES5 = [
  k('case-sarcoidosis', {
    title: 'Dry cough, fatigue and tender shins',
    presentation: 'A 34-year-old has weeks of a dry cough, breathlessness on the stairs, fatigue and painful red lumps on the shins. No fever or weight loss, and no foreign travel.',
    vitals: { Temperature: '37.0 °C', 'Heart rate': '82/min', 'Blood pressure': '124/78 mmHg', 'O₂ saturation': '96% on air' },
    tests: {
      'Chest X-ray': 'Bilateral hilar lymphadenopathy',
      'Serum ACE': '92 U/L (8–52)',
      'Serum calcium': '2.75 mmol/L (2.2–2.6)',
      'Biopsy': 'Non-caseating granulomas, no organisms',
    },
    diagnosis: 'sarcoidosis', disease: 'sarcoidosis',
    options: [
      { med: 'prednisone', mg: 30, every: 24, n: 60, correct: true, outcome: 'Correct: a tapering course of oral corticosteroid is first-line for symptomatic sarcoidosis with lung and systemic involvement or high calcium. The granulomas settle, calcium falls and the cough eases; many milder cases need only observation.' },
      { med: 'amoxicillin', mg: 500, every: 8, n: 7, correct: false, outcome: 'Wrong: the granulomas are non-infective and no organism was seen. An antibiotic does nothing and the breathlessness continues.' },
      { med: 'metformin', mg: 500, every: 12, n: 60, correct: false, outcome: 'Unrelated to granulomatous inflammation; no benefit and the raised calcium goes untreated.' },
    ],
    teaching: 'Sarcoidosis is granulomatous inflammation of unknown cause, classically with bilateral hilar nodes. Many cases remit on their own; corticosteroids are reserved for organ-threatening disease, troublesome symptoms or hypercalcaemia.',
  }),
  k('case-conn', {
    title: 'Hard-to-treat high blood pressure with low potassium',
    presentation: 'A 48-year-old has hypertension poorly controlled on three drugs, with muscle cramps and excess urination. Blood pressure today is 170/104 mmHg.',
    vitals: { Temperature: '36.7 °C', 'Heart rate': '76/min', 'Blood pressure': '170/104 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Serum potassium': '3.0 mmol/L (3.5–5.0)',
      'Aldosterone:renin ratio': '60 (<20)',
      'Adrenal CT': 'A small left adrenal adenoma',
      'Saline-suppression test': 'Aldosterone fails to suppress',
    },
    diagnosis: 'conn', disease: 'conn',
    options: [
      { med: 'eplerenone', mg: 50, every: 24, n: 90, correct: true, outcome: 'Correct: a mineralocorticoid-receptor antagonist directly opposes the excess aldosterone, lowering the blood pressure and correcting the low potassium. Surgery is an option for a single adenoma; medical blockade suits bilateral disease or non-surgical patients.' },
      { med: 'furosemide', mg: 40, every: 24, n: 30, correct: false, outcome: 'Harmful here: a loop diuretic drops potassium further, worsening the cramps, while ignoring the aldosterone excess driving the pressure.' },
      { med: 'amlodipine', mg: 10, every: 24, n: 90, correct: false, outcome: 'Treats the pressure non-specifically but misses the cause; the potassium stays low and control remains poor.' },
    ],
    teaching: 'Resistant hypertension with spontaneous hypokalaemia should prompt an aldosterone:renin ratio. Primary aldosteronism is a common, treatable secondary cause — blocked with an MR antagonist or cured by removing a unilateral adenoma.',
  }),
  k('case-gca', {
    title: 'New headache and jaw pain in an older adult',
    presentation: 'A 72-year-old has a new, severe left temporal headache for two weeks, scalp tenderness when combing the hair, and aching in the jaw while chewing. This morning the vision in the left eye briefly greyed out.',
    vitals: { Temperature: '37.3 °C', 'Heart rate': '80/min', 'Blood pressure': '150/84 mmHg', 'O₂ saturation': '98%' },
    tests: {
      'ESR': '92 mm/h (<20)',
      'C-reactive protein': '84 mg/L (<5)',
      'Temporal artery biopsy': 'Giant cells, fragmented elastic lamina',
      'Fundoscopy': 'Early pallor of the optic disc',
    },
    diagnosis: 'giantCellArteritis', disease: 'giantCellArteritis',
    options: [
      { med: 'prednisone', mg: 60, every: 24, n: 60, correct: true, outcome: 'Correct and urgent: high-dose corticosteroid is started immediately — before the biopsy if needed — to prevent blindness in the other eye. Symptoms settle within days; the dose is then tapered slowly over many months.' },
      { med: 'sumatriptan', mg: 50, every: 24, n: 10, correct: false, outcome: 'Wrong: this is not a migraine. Delaying steroids while treating the pain as migraine risks irreversible blindness.' },
      { med: 'amoxicillin', mg: 500, every: 8, n: 7, correct: false, outcome: 'There is no infection; the arteritis progresses untreated and the threat to vision remains.' },
    ],
    teaching: 'Giant-cell arteritis is a medical emergency: a new headache with jaw claudication and a very high ESR in someone over 50 warrants immediate high-dose steroids to save sight, with biopsy to confirm.',
  }),
  k('case-hemochromatosis', {
    title: 'Fatigue, aching joints and bronze skin',
    presentation: 'A 52-year-old has months of tiredness, aching knuckles, loss of libido and a gradually bronzed complexion despite little sun. A brother has "iron overload".',
    vitals: { Temperature: '36.6 °C', 'Heart rate': '74/min', 'Blood pressure': '128/80 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Transferrin saturation': '78% (20–45)',
      'Serum ferritin': '1300 µg/L (30–300)',
      'HFE genotype': 'C282Y homozygous',
      'Fasting glucose': '7.4 mmol/L (raised)',
    },
    diagnosis: 'hereditaryHemochromatosis', disease: 'hereditaryHemochromatosis',
    options: [
      { med: 'deferasirox', mg: 1000, every: 24, n: 180, correct: true, outcome: 'Correct when venesection is not tolerated: an oral iron chelator steadily unloads the iron stored in the liver, pancreas and heart, easing fatigue and protecting the organs. Regular blood-letting (venesection) is first-line where feasible.' },
      { med: 'omeprazole', mg: 20, every: 24, n: 56, correct: false, outcome: 'Wrong target: a proton-pump inhibitor actually reduces dietary iron absorption slightly but does nothing for the huge stored load already damaging the organs.' },
      { med: 'metformin', mg: 500, every: 12, n: 90, correct: false, outcome: 'Treats the secondary diabetes but ignores the iron overload that caused it; the liver and heart stay at risk.' },
    ],
    teaching: 'Hereditary haemochromatosis presents with fatigue, arthralgia, bronze skin and diabetes. Confirm with transferrin saturation, ferritin and HFE genotyping; treat by removing iron — venesection first, chelation when that is not possible.',
  }),
];
