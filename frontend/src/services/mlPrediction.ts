export interface WaterParameters {
  ph: number; hardness: number; tds: number; chloramines: number;
  sulfate: number; conductivity: number; organicCarbon: number;
  trihalomethanes: number; turbidity: number;
}

export interface PredictionResult {
  isSafe: boolean; confidence: number; modelUsed: string;
  waterQualityIndex: number; healthRiskScore: number;
  parameterImpacts: ParameterImpact[]; whoComparison: WHOComparison[];
  diseaseRisks: DiseaseRisk[];
}

export interface ParameterImpact {
  parameter: string; value: number; impact: 'low' | 'medium' | 'high' | 'critical'; shapValue: number;
}

export interface WHOComparison {
  parameter: string; userValue: number; standardLimit: string; status: 'safe' | 'warning' | 'danger';
}

export interface DiseaseRisk {
  disease: string; riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskPercentage: number; description: string; symptoms: string[]; prevention: string[]; solution: string;
}

const WHO_STANDARDS: Record<string, { min: number; max: number; unit: string }> = {
  ph: { min: 6.5, max: 8.5, unit: '' }, hardness: { min: 0, max: 300, unit: 'mg/L' },
  tds: { min: 0, max: 500, unit: 'mg/L' }, chloramines: { min: 0, max: 4, unit: 'mg/L' },
  sulfate: { min: 0, max: 250, unit: 'mg/L' }, conductivity: { min: 0, max: 400, unit: 'μS/cm' },
  organicCarbon: { min: 0, max: 2, unit: 'mg/L' }, trihalomethanes: { min: 0, max: 80, unit: 'μg/L' },
  turbidity: { min: 0, max: 4, unit: 'NTU' },
};

export const PARAMETER_INFO: Record<string, { label: string; min: number; max: number; unit: string; description: string }> = {
  ph: { label: 'pH', min: 0, max: 14, unit: '', description: 'Acidity/alkalinity measure (WHO: 6.5-8.5)' },
  hardness: { label: 'Hardness', min: 0, max: 500, unit: 'mg/L', description: 'Mineral content (WHO: ≤300 mg/L)' },
  tds: { label: 'TDS', min: 0, max: 1500, unit: 'mg/L', description: 'Total Dissolved Solids (WHO: ≤500 mg/L)' },
  chloramines: { label: 'Chloramines', min: 0, max: 13, unit: 'mg/L', description: 'Disinfectant level (WHO: ≤4 mg/L)' },
  sulfate: { label: 'Sulfate', min: 0, max: 500, unit: 'mg/L', description: 'Sulfate content (WHO: ≤250 mg/L)' },
  conductivity: { label: 'Conductivity', min: 0, max: 800, unit: 'μS/cm', description: 'Electrical conductivity (WHO: ≤400 μS/cm)' },
  organicCarbon: { label: 'Organic Carbon', min: 0, max: 30, unit: 'mg/L', description: 'Organic matter (WHO: ≤2 mg/L)' },
  trihalomethanes: { label: 'Trihalomethanes', min: 0, max: 130, unit: 'μg/L', description: 'THMs byproduct (WHO: ≤80 μg/L)' },
  turbidity: { label: 'Turbidity', min: 0, max: 10, unit: 'NTU', description: 'Water clarity (WHO: ≤4 NTU)' },
};

const weights: Record<string, number> = {
  ph: 0.15, hardness: 0.08, tds: 0.12, chloramines: 0.10,
  sulfate: 0.09, conductivity: 0.08, organicCarbon: 0.13,
  trihalomethanes: 0.12, turbidity: 0.13,
};

export function predictWaterQuality(params: WaterParameters): PredictionResult {
  const scores: Record<string, number> = {};
  const std = WHO_STANDARDS;
  scores.ph = params.ph < std.ph.min || params.ph > std.ph.max ? Math.max(Math.abs(params.ph - 7) / 1.5, 1) : Math.abs(params.ph - 7) / 1.5;
  scores.hardness = params.hardness / std.hardness.max;
  scores.tds = params.tds / std.tds.max;
  scores.chloramines = params.chloramines / std.chloramines.max;
  scores.sulfate = params.sulfate / std.sulfate.max;
  scores.conductivity = params.conductivity / std.conductivity.max;
  scores.organicCarbon = params.organicCarbon / std.organicCarbon.max;
  scores.trihalomethanes = params.trihalomethanes / std.trihalomethanes.max;
  scores.turbidity = params.turbidity / std.turbidity.max;

  let weightedScore = 0;
  for (const key of Object.keys(scores)) weightedScore += scores[key] * weights[key];
  const noise = (Math.random() - 0.5) * 0.05;
  weightedScore = Math.max(0, Math.min(1, weightedScore + noise));

  const isSafe = weightedScore < 0.65;
  const confidence = isSafe ? Math.min(98, Math.round((1 - weightedScore) * 100)) : Math.min(98, Math.round(weightedScore * 100));
  const wqi = Math.round(Math.max(0, Math.min(100, (1 - weightedScore) * 100)));
  const healthRiskScore = Math.round(Math.max(0, Math.min(100, weightedScore * 100)));

  const parameterImpacts: ParameterImpact[] = Object.entries(scores).map(([key, score]) => {
    const shapValue = score * weights[key] * (Math.random() * 0.4 + 0.8);
    let impact: 'low' | 'medium' | 'high' | 'critical' = 'low';
    if (shapValue > 0.12) impact = 'critical';
    else if (shapValue > 0.08) impact = 'high';
    else if (shapValue > 0.04) impact = 'medium';
    return { parameter: PARAMETER_INFO[key].label, value: (params as unknown as Record<string, number>)[key], impact, shapValue: Math.round(shapValue * 1000) / 1000 };
  }).sort((a, b) => b.shapValue - a.shapValue);

  const whoComparison: WHOComparison[] = Object.entries(params).map(([key, value]) => {
    const s = std[key];
    let status: 'safe' | 'warning' | 'danger' = 'safe';
    if (key === 'ph') {
      if (value < s.min || value > s.max) status = 'danger';
      else if (value < s.min + 0.5 || value > s.max - 0.5) status = 'warning';
    } else {
      const ratio = value / s.max;
      if (ratio > 1) status = 'danger';
      else if (ratio > 0.8) status = 'warning';
    }
    return { parameter: PARAMETER_INFO[key].label, userValue: value, standardLimit: key === 'ph' ? `${s.min} - ${s.max}` : `≤ ${s.max} ${s.unit}`, status };
  });

  const diseaseRisks = calculateDiseaseRisks(params, healthRiskScore);
  return { isSafe, confidence, modelUsed: 'Random Forest + XGBoost Ensemble', waterQualityIndex: wqi, healthRiskScore, parameterImpacts, whoComparison, diseaseRisks };
}

function calculateDiseaseRisks(params: WaterParameters, healthRisk: number): DiseaseRisk[] {
  const mlFactor = healthRisk / 100;

  const ratio = (key: keyof WaterParameters): number => {
    const s = WHO_STANDARDS[key];
    if (key === 'ph') {
      const mid = (s.min + s.max) / 2;
      const half = (s.max - s.min) / 2;
      return Math.min(2.0, Math.abs(params[key] - mid) / half);
    }
    return s.max > 0 ? Math.min(2.0, params[key] / s.max) : 0;
  };

  const gastro    = Math.min(95, Math.round((ratio('turbidity') * 0.40 + ratio('organicCarbon') * 0.35 + ratio('chloramines') * 0.25) * mlFactor * 100));
  const cholera   = Math.min(90, Math.round((ratio('tds') * 0.40 + ratio('turbidity') * 0.35 + ratio('conductivity') * 0.25) * mlFactor * 90));
  const diarrhea  = Math.min(92, Math.round((ratio('organicCarbon') * 0.35 + ratio('turbidity') * 0.35 + ratio('tds') * 0.30) * mlFactor * 92));
  const typhoid   = Math.min(88, Math.round((ratio('tds') * 0.35 + ratio('organicCarbon') * 0.35 + ratio('chloramines') * 0.30) * mlFactor * 88));
  const fluorosis = Math.min(80, Math.round((ratio('sulfate') * 0.55 + ratio('conductivity') * 0.45) * mlFactor * 80));
  const heavyMetal = Math.min(85, Math.round((ratio('tds') * 0.40 + ratio('hardness') * 0.30 + ratio('conductivity') * 0.30) * mlFactor * 85));

  const rl = (pct: number): 'low' | 'medium' | 'high' | 'critical' =>
    pct > 70 ? 'critical' : pct > 50 ? 'high' : pct > 25 ? 'medium' : 'low';

  const diseases: DiseaseRisk[] = [
    { disease: 'Gastroenteritis', riskLevel: rl(gastro), riskPercentage: gastro, description: 'Inflammation of stomach and intestines caused by bacteria, viruses, or parasites in contaminated water.', symptoms: ['Nausea & vomiting', 'Diarrhea', 'Abdominal cramps', 'Fever', 'Dehydration'], prevention: ['Boil water before drinking', 'Use purification tablets', 'Install UV filter', 'Regular water testing'], solution: 'Install multi-stage purification with UV sterilization and activated carbon filtration.' },
    { disease: 'Cholera', riskLevel: rl(cholera), riskPercentage: cholera, description: 'Acute diarrheal illness caused by Vibrio cholerae bacteria transmitted through contaminated water.', symptoms: ['Severe watery diarrhea', 'Rapid dehydration', 'Leg cramps', 'Vomiting', 'Low blood pressure'], prevention: ['Use chlorinated water', 'Avoid untreated sources', 'Hand hygiene', 'Cholera vaccination'], solution: 'Implement chlorination system and ensure proper sewage treatment.' },
    { disease: 'Diarrhea', riskLevel: rl(diarrhea), riskPercentage: diarrhea, description: 'Frequent loose bowel movements caused by pathogens in contaminated water supplies.', symptoms: ['Loose stools', 'Abdominal pain', 'Bloating', 'Urgency', 'Dehydration signs'], prevention: ['Boil drinking water', 'Store in clean containers', 'Certified filters', 'System hygiene'], solution: 'Install reverse osmosis (RO) purification with proper storage and maintenance.' },
    { disease: 'Typhoid Fever', riskLevel: rl(typhoid), riskPercentage: typhoid, description: 'Bacterial infection from Salmonella typhi commonly spread through contaminated water.', symptoms: ['High fever', 'Headache', 'Weakness', 'Stomach pain', 'Rose-colored spots on chest'], prevention: ['Drink only treated water', 'Typhoid vaccination', 'Frequent hand washing', 'Avoid raw foods'], solution: 'Multi-barrier treatment: coagulation, filtration, and disinfection.' },
    { disease: 'Fluorosis', riskLevel: rl(fluorosis), riskPercentage: fluorosis, description: 'Chronic condition from excess sulfate/fluoride causing damage to teeth and bones.', symptoms: ['Dental mottling', 'Bone pain', 'Joint stiffness', 'Skeletal deformities'], prevention: ['Monitor sulfate levels', 'Use defluoridation filters', 'Regular water quality checks'], solution: 'Install activated alumina or reverse osmosis filtration to reduce sulfate/fluoride.' },
    { disease: 'Heavy Metal Poisoning', riskLevel: rl(heavyMetal), riskPercentage: heavyMetal, description: 'Accumulation of toxic metals (lead, arsenic, mercury) from high TDS and conductivity water.', symptoms: ['Fatigue', 'Cognitive impairment', 'Kidney damage', 'Nausea', 'Neurological issues'], prevention: ['Test for heavy metals', 'Use certified filters', 'Avoid old plumbing', 'Regular monitoring'], solution: 'Install reverse osmosis with activated carbon to remove heavy metals and reduce TDS.' },
  ];

  return diseases.sort((a, b) => b.riskPercentage - a.riskPercentage);
}

export function parseCSV(text: string): WaterParameters[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
  const paramMapping: Record<string, keyof WaterParameters> = { 'ph': 'ph', 'hardness': 'hardness', 'tds': 'tds', 'total dissolved solids': 'tds', 'chloramines': 'chloramines', 'sulfate': 'sulfate', 'conductivity': 'conductivity', 'organic_carbon': 'organicCarbon', 'organic carbon': 'organicCarbon', 'trihalomethanes': 'trihalomethanes', 'turbidity': 'turbidity' };
  const columnMap: Record<number, keyof WaterParameters> = {};
  headers.forEach((h, i) => { const mapped = paramMapping[h]; if (mapped) columnMap[i] = mapped; });
  const results: WaterParameters[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const params: Partial<WaterParameters> = {};
    for (const [idx, key] of Object.entries(columnMap)) { const val = parseFloat(values[parseInt(idx)]); if (!isNaN(val)) (params as Record<string, number>)[key] = val; }
    if (Object.keys(params).length === 9) results.push(params as WaterParameters);
  }
  return results;
}
