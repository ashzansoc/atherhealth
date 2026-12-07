export type TabId = 'home' | 'my-health' | 'ai' | 'daily' | 'profile';

export type TimeframeId = 'Day' | 'Week' | 'Month';

export type RecordCategory = 'All' | 'Blood reports' | 'Prescriptions' | 'Radiology';

export interface LabValue {
  id: string;
  name: string;
  value: string;
  numericValue: number;
  unit: string;
  refRange: string;
  date: string;
  status: 'normal' | 'attention' | 'critical';
  history: Array<{ date: string; value: number }>;
}

export interface MedicalRecord {
  id: string;
  title: string;
  category: Exclude<RecordCategory, 'All'>;
  provider: string;
  date: string;
  summary: string;
  icon: string;
  iconTone: 'primary' | 'info' | 'attention';
  findings: string[];
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  timing: string;
  time: string;
  taken: boolean;
}

export interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  clinic: string;
  dateLabel: string;
  shortDate: string;
  timeLabel: string;
  avatarUrl?: string;
  status: 'Confirmed' | 'Pending' | 'Completed';
}

export interface MealEntry {
  id: string;
  name: string;
  mealType: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  notes?: string;
}

export interface WorkoutEntry {
  id: string;
  title: string;
  durationMin: number;
  distanceKm?: number;
  caloriesBurned: number;
  time: string;
  icon: string;
}

export interface SymptomEntry {
  id: string;
  symptom: string;
  severity: number; // 1-10
  time: string;
  notes: string;
}

export interface MoodEntry {
  id: string;
  mood: 'Calm' | 'Energized' | 'Focused' | 'Tired' | 'Stressed';
  stressLevel: number; // 1-10
  note: string;
  time: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  type: string;
  title: string;
  tone: 'primary' | 'info' | 'attention';
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  read: boolean;
  targetTab: TabId;
}

export interface ConsentGrant {
  id: string;
  doctorName: string;
  clinic: string;
  scope: string;
  expiresIn: string;
  active: boolean;
}

export interface ConnectedDevice {
  id: string;
  name: string;
  subtitle: string;
  connected: boolean;
  lastSynced: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export interface InsurancePolicy {
  provider: string;
  planName: string;
  policyNumber: string;
  coverAmount: string;
  expiry: string;
  status: 'Active' | 'Expiring';
  deductible: string;
  noClaimBonus: string;
  cashlessHospitals: string;
}

export interface TimeframeStats {
  restingHr: number;
  hrv: number;
  spo2: number;
  heartRateSeries: number[];
  stepsAvg: number;
  sleepText: string;
  sleepDeep: string;
  sleepRem: string;
  sleepConsistency: number;
}

export interface AllergyItem {
  id: string;
  name: string;
  category: 'Medication' | 'Food' | 'Environment';
  severity: 'mild' | 'moderate' | 'severe';
  notes?: string;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface FamilyProfile {
  id: string;
  firstName: string;
  fullName: string;
  relation: string;
  initials: string;
  age: number;
  dob?: string;
  sex?: 'Male' | 'Female' | 'Other';
  phone?: string;
  phoneVerified?: boolean;
  email?: string;
  city?: string;
  avatarUrl?: string;
  abhaId: string;
  heightCm: number;
  weightKg: number;
  bloodGroup: string;
  bloodVerified: boolean;
  allergies: string;
  allergyItems?: AllergyItem[];
  clinicalFocus?: string;
  emergencyContact?: EmergencyContact;
  surgeries: string;
  elderlyCareMode?: boolean;
  statusNote: string;
  syncSource: string;
  syncTime: string;
  syncedRecordsCount: number;
  syncedLabsCount: number;
  profileCompleteness: number;
  heartRate: number;
  heartRateStatus: string;
  stepsToday: number;
  stepsGoal: number;
  waterLiters: number;
  waterGoalLiters: number;
  calorieGoal: number;
  aiInsightTitle: string;
  aiInsightSource: string;
  aiInsightBody: string;
  timeframeStats: Record<TimeframeId, TimeframeStats>;
  labValues: LabValue[];
  records: MedicalRecord[];
  medications: Medication[];
  appointments: Appointment[];
  meals: MealEntry[];
  workouts: WorkoutEntry[];
  symptoms: SymptomEntry[];
  moods: MoodEntry[];
  timeline: TimelineEvent[];
  insurance: InsurancePolicy;
  consents: ConsentGrant[];
  devices: ConnectedDevice[];
  auditLogs: AuditLogEntry[];
}
