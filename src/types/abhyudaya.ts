export type Language = 'id' | 'en';

export type MainView = 'landing' | 'app' | 'whitepaper' | 'roadmap' | 'github';

export type AppTab =
  | 'home'
  | 'wallet'
  | 'market'
  | 'health'
  | 'edu'
  | 'governance'
  | 'scan';

export type ScanCategory =
  | 'all'
  | 'wallet'
  | 'market'
  | 'health'
  | 'edu'
  | 'governance'
  | 'public';

export interface ScanTransaction {
  id: string;
  txCode: string;
  hash: string;
  blockNumber: number;
  timestamp: string;
  category: Exclude<ScanCategory, 'all'>;
  titleId: string;
  titleEn: string;
  from: string;
  to: string;
  amountAbh: number;
  signedLabel: string;
  citizenShareAbh: number;
  genesisFeeAbh: number;
  feeAbh: number;
  storageProof: string;
  verifiedByLayer: string;
  isUserGenerated?: boolean;
}

export interface MarketProduct {
  id: string;
  titleId: string;
  titleEn: string;
  sellerName: string;
  originRegion: string;
  category: 'food' | 'energy' | 'craft' | 'herbal';
  priceAbh: number;
  unitId: string;
  unitEn: string;
  middlemanSavedPct: number;
  image?: string;
  descriptionId: string;
  descriptionEn: string;
}

export interface EduCourse {
  id: string;
  titleId: string;
  titleEn: string;
  level: string;
  languageLabel: string;
  durationId: string;
  durationEn: string;
  instructorLayer: string;
  summaryId: string;
  summaryEn: string;
  questionId: string;
  questionEn: string;
  optionsId: string[];
  optionsEn: string[];
  correctIndex: number;
}

export interface GovernanceOption {
  id: string;
  labelId: string;
  labelEn: string;
  votes: number;
}

export interface GovernanceProposal {
  id: string;
  titleId: string;
  titleEn: string;
  region: string;
  budgetAbh: number;
  descriptionId: string;
  descriptionEn: string;
  mode: 'multi' | 'binary';
  options?: GovernanceOption[];
  votesYes: number;
  votesNo: number;
  executedStatusId: string;
  executedStatusEn: string;
}

export interface HealthDiagnosisResult {
  id: string;
  timestamp: string;
  symptomInput: string;
  diagnosisId: string;
  diagnosisEn: string;
  accuracyPct: string;
  prescriptionId: string;
  prescriptionEn: string;
  pharmacyName: string;
  dispatched: boolean;
}

export interface IntelligenceLayer {
  level: number;
  code: string;
  nameId: string;
  nameEn: string;
  smpLineId: string;
  smpLineEn: string;
  roleId: string;
  roleEn: string;
  summaryId: string;
  summaryEn: string;
  exampleId: string;
  exampleEn: string;
  autonomous: boolean;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
