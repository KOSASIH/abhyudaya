export type Language = 'id' | 'en';
export type AppTheme = 'futuristic' | 'light';

export type MainView =
  | 'landing'
  | 'app'
  | 'leaderboard'
  | 'profile'
  | 'whitepaper'
  | 'roadmap'
  | 'github';

export type AppTab =
  | 'home'
  | 'wallet'
  | 'market'
  | 'health'
  | 'edu'
  | 'governance'
  | 'scan';

export type ScanFilter = 'all' | 'ksatria' | 'petani' | 'ubi';

export type ScanCategory =
  | 'wallet'
  | 'market'
  | 'health'
  | 'edu'
  | 'governance'
  | 'public';

export interface KsatriaProfile {
  // A. Data Diri
  fullName: string;
  nickname: string;
  email: string;
  whatsapp: string;
  birthDate: string;
  gender: 'Pria' | 'Wanita' | 'Lainnya' | '';

  // B. Alamat Lengkap
  streetAddress: string;
  village: string;
  district: string;
  regency: string;
  province: string;
  postalCode: string;

  // C. Data Peradaban
  occupation: string;
  ksatriaRole: string;
  motto: string;

  // D. Keamanan
  transactionPin: string;

  // Foto Profil
  avatarDataUrl?: string;

  // Status Verifikasi & Founder
  isFounder?: boolean;
  isVerified: boolean;
  verificationBonusClaimed: boolean;
  updatedAt?: string;
}

export interface KsatriaAccount extends KsatriaProfile {
  digitalSoulId: string;
  balanceAbh: number;
  balanceHistory: number[];
  streakDays: number;
  joinedAt: string;
  referralCount: number;
  farmerHelpCount: number;
  earnedCertificates: string[];
  votedChoices: Record<string, string>;
}

export interface ScanTransaction {
  id: string;
  txCode: string;
  hash: string;
  blockNumber: number;
  timestamp: string;
  category: ScanCategory;
  tags: ('ksatria' | 'petani' | 'ubi')[];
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
  stock: number;
  unitId: string;
  unitEn: string;
  middlemanSavedPct: number;
  image?: string;
  sellerDsId?: string;
  descriptionId: string;
  descriptionEn: string;
}

export interface EduQuizQuestion {
  questionId: string;
  questionEn: string;
  optionsId: string[];
  optionsEn: string[];
  correctIndex: number;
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
  quiz: EduQuizQuestion[];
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
  accountDsId?: string;
  timestamp: string;
  symptomInput: string;
  diagnosisId: string;
  diagnosisEn: string;
  foodAdviceId: string;
  foodAdviceEn: string;
  restAdviceId: string;
  restAdviceEn: string;
  herbalCare?: string;
  urgencyLevel?: 'ringan' | 'pantau' | 'klinik';
  accuracyPct: string;
  savedToScan: boolean;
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
  isError?: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  digitalSoulId: string;
  region: string;
  balanceAbh: number;
  ubiDays: number;
  farmerHelpCount: number;
  referralsCount: number;
  isCurrentUser?: boolean;
  isFounder?: boolean;
}

export interface QrPaymentParams {
  recipientName: string;
  recipientId?: string;
  amountAbh: number;
  note?: string;
  isMerchant?: boolean;
}

export type RedeemItemType = 'rice' | 'water' | 'electricity';
export type RedeemStatus = 'processing' | 'dispatched' | 'delivered';

export interface RedeemOrder {
  id: string;
  orderCode: string;
  accountDsId: string;
  itemType: RedeemItemType;
  titleId: string;
  titleEn: string;
  quantityLabel: string;
  costAbh: number;
  recipientName: string;
  destinationAddress: string;
  status: RedeemStatus;
  createdAt: string;
  etaLabel: string;
}

