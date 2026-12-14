// DOCTOR MODE patient cases — expansion pack 4. Teaching material only, not medical advice.
const k = (id, o) => ({ id, ...o });

export const CASES4 = [
  k('case-pneumonia', {
    title: 'Fever, cough and breathlessness',
    presentation: 'A 62-year-old has three days of fever, a cough productive of rusty sputum, right-sided pleuritic chest pain and increasing breathlessness. Crackles are heard over the right lower lung.',
    vitals: { Temperature: '38.9 °C', 'Heart rate': '108/min', 'Blood pressure': '118/74 mmHg', 'O₂ saturation': '91% on air' },
    tests: {
      'Chest X-ray': 'Right lower-lobe consolidation',
      'White cell count': '17 ×10⁹/L with neutrophilia',
      'C-reactive protein': '180 mg/L',
      'Urea': '6.5 mmol/L',
      'Blood/sputum culture': 'Gram-positive diplococci — Streptococcus pneumoniae',
    },
    diagnosis: 'pneumonia', disease: 'pneumonia',
    options: [
      { med: 'amoxicillin', mg: 500, every: 8, n: 21, correct: true, outcome: 'Correct for community-acquired pneumonia of moderate severity: amoxicillin covers the pneumococcus well, and oral therapy is fine if the patient can swallow and is not severe. Add a macrolide if an atypical organism is suspected.' },
      { med: 'aciclovir', mg: 400, every: 8, n: 14, correct: false, outcome: 'Wrong: this is a bacterial pneumonia, not a herpesvirus. The patient deteriorates while the real infection goes untreated.' },
      { med: 'fluconazole', mg: 200, every: 24, n: 14, correct: false, outcome: 'An antifungal does nothing to a pneumococcus. No improvement.' },
    ],
    teaching: 'Score severity (e.g. CURB-65) to decide oral vs IV and ward vs ICU. Amoxicillin is first-line for most non-severe community-acquired pneumonia; cover atypicals if the picture fits.',
  }),
  k('case-glaucoma', {
    title: 'Gradual loss of side vision',
    presentation: 'A 66-year-old is found on a routine optician visit to have raised eye pressure and a suspicious optic disc. No pain or redness. A relative went blind from "eye pressure".',
    vitals: { Temperature: '36.6 °C', 'Heart rate': '72/min', 'Blood pressure': '138/84 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'Intra-ocular pressure': '28 mmHg (10–21)',
      'Cup-to-disc ratio': '0.8 (enlarged)',
      'Visual fields': 'Early arcuate peripheral defect',
      'Gonioscopy': 'Open drainage angle',
    },
    diagnosis: 'glaucoma', disease: 'glaucoma',
    options: [
      { med: 'latanoprost', mg: 1, every: 24, n: 90, correct: true, outcome: 'Correct first-line: a once-nightly prostaglandin-analogue drop opens uveoscleral outflow and reliably lowers pressure, protecting the optic nerve. Vision already lost cannot return, so the aim is to stop further loss.' },
      { med: 'prednisone', mg: 20, every: 24, n: 14, correct: false, outcome: 'Harmful: steroids can actually raise intra-ocular pressure. The glaucoma worsens.' },
      { med: 'metformin', mg: 500, every: 12, n: 60, correct: false, outcome: 'Unrelated to eye pressure; the optic-nerve damage continues unchecked.' },
    ],
    teaching: 'Open-angle glaucoma is painless and steals peripheral vision first, so it is often found late. Lower the pressure — drops first — to preserve the remaining nerve; damage already done is permanent.',
  }),
  k('case-copd', {
    title: 'Breathless smoker with a morning cough',
    presentation: 'A 68-year-old with a 40-pack-year smoking history has progressive breathlessness on exertion and a daily productive cough. Breath sounds are quiet with a prolonged expiratory phase.',
    vitals: { Temperature: '36.8 °C', 'Heart rate': '84/min', 'Blood pressure': '140/86 mmHg', 'O₂ saturation': '93%' },
    tests: {
      'Spirometry': 'FEV1/FVC 0.58, not reversible with a bronchodilator',
      'Chest X-ray': 'Hyperinflated lungs, flattened diaphragms',
      'FEV1': '55% predicted',
      'Blood gas': 'Mild chronic CO₂ retention',
    },
    diagnosis: 'copd', disease: 'copd',
    options: [
      { med: 'tiotropium', mg: 1, every: 24, n: 90, correct: true, outcome: 'Correct maintenance: a long-acting antimuscarinic opens the airways once daily and reduces flare-ups in COPD. Pair with stopping smoking — the only thing that slows the decline — and pulmonary rehab.' },
      { med: 'amoxicillin', mg: 500, every: 8, n: 7, correct: false, outcome: 'Antibiotics help an infective exacerbation, not stable COPD; given now they do nothing for the daily breathlessness and risk resistance.' },
      { med: 'omeprazole', mg: 20, every: 24, n: 28, correct: false, outcome: 'Treats acid reflux, not airflow obstruction. No benefit to the breathing.' },
    ],
    teaching: 'COPD is fixed (non-reversible) airflow obstruction, usually from smoking. Long-acting bronchodilators relieve symptoms and cut exacerbations, but only smoking cessation and oxygen (when hypoxic) change survival.',
  }),
  k('case-gerd', {
    title: 'Burning behind the breastbone after meals',
    presentation: 'A 45-year-old describes months of burning chest discomfort after large meals and when lying down, with occasional acid regurgitation and a nocturnal cough. No weight loss or difficulty swallowing.',
    vitals: { Temperature: '36.7 °C', 'Heart rate': '70/min', 'Blood pressure': '126/80 mmHg', 'O₂ saturation': '99%' },
    tests: {
      'ECG / troponin': 'Normal — cardiac pain excluded',
      'Endoscopy': 'Mild distal oesophagitis, no Barrett or stricture',
      'H. pylori test': 'Negative',
      '24-h pH study': 'Acid exposure 9% of the day (<4.2)',
    },
    diagnosis: 'gerd', disease: 'gerd',
    options: [
      { med: 'omeprazole', mg: 20, every: 24, n: 56, correct: true, outcome: 'Correct: a proton-pump inhibitor taken before breakfast suppresses acid and heals oesophagitis, alongside weight loss, smaller meals and raising the head of the bed. Review the need after 4–8 weeks.' },
      { med: 'cipro', mg: 500, every: 12, n: 14, correct: false, outcome: 'No infection to treat here (H. pylori negative); an antibiotic risks side effects for no benefit.' },
      { med: 'prednisone', mg: 20, every: 24, n: 14, correct: false, outcome: 'Steroids do not treat reflux and can worsen ulceration. The symptoms persist.' },
    ],
    teaching: 'Typical reflux without alarm features (weight loss, dysphagia, bleeding) can be treated with lifestyle measures and a PPI without endoscopy. Investigate the alarm features and long-standing reflux for Barrett\'s change.',
  }),
];
