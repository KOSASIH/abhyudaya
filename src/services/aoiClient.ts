import { AssistantMessage, Language, ScanTransaction } from '../types/abhyudaya';

export interface LayerSimulationResult {
  situationAnalysis: string;
  concreteAction: string;
  impactMetric: string;
  confidencePct: string;
}

export interface HealthAiResponse {
  diagnosis: string;
  foodAdvice: string;
  restAdvice: string;
  herbalCare: string;
  urgencyLevel: 'ringan' | 'pantau' | 'klinik';
  accuracyPct: string;
}

export interface VisionCropResponse {
  subject: string;
  qualityGrade: string;
  healthFindings: string;
  recommendedAction: string;
}

export interface PolicyImpactResponse {
  summary: string;
  farmerImpact: string;
  prosperityScore: string;
  recommendation: string;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Permintaan AI gagal (${res.status}).`);
  }
  return data;
}

export async function askAoiAssistant(params: {
  prompt: string;
  targetLang: string;
  history: AssistantMessage[];
  citizenContext: {
    citizenName: string;
    balanceAbh: number;
    streakDays: number;
    region?: string;
  };
}): Promise<{ reply: string; model: string }> {
  return postJson('/api/aoi/assistant', params);
}

export async function runAoiLayerSimulation(params: {
  layerLevel: number;
  layerCode: string;
  scenario: string;
  lang: Language;
}): Promise<LayerSimulationResult> {
  return postJson('/api/aoi/layer-simulation', params);
}

export async function diagnoseHealthWithAoi(params: {
  symptomInput: string;
  lang: Language;
}): Promise<HealthAiResponse> {
  return postJson('/api/aoi/health-diagnose', params);
}

export async function askFarmerAdvisor(params: {
  question: string;
  region: string;
  balanceAbh: number;
  lang: Language;
}): Promise<{ answer: string }> {
  return postJson('/api/aoi/farmer-advisor', params);
}

export async function auditScanWithAoi(params: {
  transactions: ScanTransaction[];
  lang: Language;
}): Promise<{ auditReport: string }> {
  return postJson('/api/aoi/scan-audit', params);
}

export async function analyzeCropPhotoWithAoi(params: {
  imageBase64: string;
  mimeType: string;
  note?: string;
  lang: Language;
}): Promise<VisionCropResponse> {
  return postJson('/api/aoi/vision-crop', params);
}

export async function askEduTutorWithAoi(params: {
  courseTitle: string;
  lessonSummary: string;
  question: string;
  lang: Language;
}): Promise<{ explanation: string }> {
  return postJson('/api/aoi/edu-tutor', params);
}

export async function analyzePolicyImpactWithAoi(params: {
  title: string;
  description: string;
  region: string;
  budgetAbh: number;
  options?: string[];
  lang: Language;
}): Promise<PolicyImpactResponse> {
  return postJson('/api/aoi/policy-impact', params);
}

export interface OiDispatchResult {
  routePlan: string;
  etaLabel: string;
  caloriesOrUnitsDelivered: string;
  stabilityNote: string;
}

export type TtsVoiceName = 'Kore' | 'Puck' | 'Zephyr';

export async function dispatchOiCorridor(params: {
  surplusRegion: string;
  deficitRegion: string;
  resourceType: 'Beras' | 'Air' | 'Listrik';
  amount: number;
  lang: Language;
}): Promise<OiDispatchResult> {
  return postJson('/api/aoi/oi-dispatch', params);
}

export async function generateVoiceAudio(params: {
  text: string;
  lang: string;
  voiceName?: TtsVoiceName;
}): Promise<{ audioBase64: string; mimeType: string }> {
  return postJson('/api/aoi/tts', params);
}
