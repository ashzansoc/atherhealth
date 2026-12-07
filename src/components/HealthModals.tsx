import { useState, type ChangeEvent } from 'react';
import type {
  Appointment,
  FamilyProfile,
  MealEntry,
  MedicalRecord,
  Medication,
  NotificationItem,
  RecordCategory,
  SymptomEntry,
  TabId,
  MoodEntry,
  WorkoutEntry,
} from '../types/health';
import { ModalSheet } from './ModalSheet';
import { getApiUrl } from '../lib/api';

export type ActiveModalType =
  | null
  | 'search'
  | 'notifications'
  | 'upload-report'
  | 'add-prescription'
  | 'book-visit'
  | 'log-symptoms'
  | 'log-meal'
  | 'log-workout'
  | 'mood-checkin'
  | 'medications'
  | 'schedule'
  | 'appointment'
  | 'emergency-id'
  | 'compare-labs'
  | 'record-detail'
  | 'timeline'
  | 'edit-profile'
  | 'add-member'
  | 'insurance'
  | 'consents'
  | 'devices'
  | 'export-audit';

interface HealthModalsProps {
  modal: ActiveModalType;
  payload?: string;
  onClose: () => void;
  profile: FamilyProfile;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (tab: TabId) => void;
  onToggleMedication: (medId: string) => void;
  onAddMedication: (med: Omit<Medication, 'id' | 'taken'>) => void;
  onAddAppointment: (apt: Omit<Appointment, 'id' | 'status'>) => void;
  onAddSymptom: (sym: Omit<SymptomEntry, 'id' | 'time'>) => void;
  onAddMeal: (meal: Omit<MealEntry, 'id' | 'time'>) => void;
  onAddWorkout: (wk: Omit<WorkoutEntry, 'id' | 'time'>) => void;
  onAddMood: (mood: Omit<MoodEntry, 'id' | 'time'>) => void;
  onAddRecord: (
    rec: Omit<MedicalRecord, 'id' | 'icon' | 'iconTone'>,
    extractedLabs?: Array<{
      name: string;
      value: string;
      unit: string;
      refRange: string;
      status: 'normal' | 'attention';
    }>
  ) => void;
  onUpdateProfile: (updates: Partial<FamilyProfile>) => void;
  onAddFamilyMember: (member: {
    fullName: string;
    relation: string;
    age: number;
    bloodGroup: string;
    elderlyCareMode: boolean;
  }) => void;
  onToggleConsent: (consentId: string) => void;
  onToggleDevice: (deviceId: string) => void;
  onAskAiWithPrompt: (prompt: string) => void;
}

export function HealthModals({
  modal,
  payload,
  onClose,
  profile,
  notifications,
  onMarkAllRead,
  onNavigate,
  onToggleMedication,
  onAddMedication,
  onAddAppointment,
  onAddSymptom,
  onAddMeal,
  onAddWorkout,
  onAddMood,
  onAddRecord,
  onUpdateProfile,
  onAddFamilyMember,
  onToggleConsent,
  onToggleDevice,
  onAskAiWithPrompt,
}: HealthModalsProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Upload report state
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] =
    useState<Exclude<RecordCategory, 'All'>>('Blood reports');
  const [reportProvider, setReportProvider] = useState('Dr. Lal PathLabs');
  const [reportText, setReportText] = useState('');
  const [reportParsing, setReportParsing] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Add prescription state
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medTiming, setMedTiming] = useState('After breakfast');
  const [medTime, setMedTime] = useState('08:30 AM');

  // Book visit state
  const [docName, setDocName] = useState('Dr. Ananya Sharma');
  const [docSpecialty, setDocSpecialty] = useState('Internal Medicine');
  const [docClinic, setDocClinic] = useState('Apollo Clinic');
  const [docDate, setDocDate] = useState('Dec 16');
  const [docTime, setDocTime] = useState('11:00 AM');

  // Symptom log state
  const [symptomText, setSymptomText] = useState('');
  const [symptomSeverity, setSymptomSeverity] = useState(3);
  const [symptomNotes, setSymptomNotes] = useState('');

  // Meal log state
  const [mealDesc, setMealDesc] = useState('');
  const [mealType, setMealType] = useState<MealEntry['mealType']>('Dinner');
  const [mealCalories, setMealCalories] = useState('450');
  const [mealProtein, setMealProtein] = useState('26');
  const [mealCarbs, setMealCarbs] = useState('44');
  const [mealFat, setMealFat] = useState('15');
  const [mealFiber, setMealFiber] = useState('6');
  const [mealEstimating, setMealEstimating] = useState(false);
  const [mealError, setMealError] = useState<string | null>(null);

  // Workout log state
  const [wkTitle, setWkTitle] = useState('Evening Cycling');
  const [wkDuration, setWkDuration] = useState('30');
  const [wkCalories, setWkCalories] = useState('210');

  // Mood check-in state
  const [moodChoice, setMoodChoice] = useState<MoodEntry['mood']>('Calm');
  const [stressLevel, setStressLevel] = useState(3);
  const [moodNote, setMoodNote] = useState('');

  // Edit profile state
  const [editName, setEditName] = useState(profile.fullName);
  const [editHeight, setEditHeight] = useState(String(profile.heightCm));
  const [editWeight, setEditWeight] = useState(String(profile.weightKg));
  const [editBlood, setEditBlood] = useState(profile.bloodGroup);
  const [editAllergies, setEditAllergies] = useState(profile.allergies);
  const [editSurgeries, setEditSurgeries] = useState(profile.surgeries);

  // Add family member state
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('Spouse');
  const [newMemberAge, setNewMemberAge] = useState('30');
  const [newMemberBlood, setNewMemberBlood] = useState('B+');
  const [newMemberElderly, setNewMemberElderly] = useState(false);

  // Selected lab for compare-labs
  const selectedLab =
    profile.labValues.find((l) => l.id === payload) ?? profile.labValues[0];
  const selectedRecord = profile.records.find((r) => r.id === payload);
  const selectedAppointment =
    profile.appointments.find((a) => a.id === payload) ?? profile.appointments[0];

  async function handleAnalyzeMealWithAi(imageBase64?: string, mimeType?: string) {
    setMealEstimating(true);
    setMealError(null);
    try {
      const res = await fetch(getApiUrl('/api/ai/analyze-meal'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: mealDesc, imageBase64, mimeType }),
      });
      const data = (await res.json()) as {
        name?: string;
        calories?: number;
        protein?: number;
        carbs?: number;
        fat?: number;
        fiber?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not estimate meal');
      }
      if (data.name) setMealDesc(data.name);
      if (data.calories !== undefined) setMealCalories(String(data.calories));
      if (data.protein !== undefined) setMealProtein(String(data.protein));
      if (data.carbs !== undefined) setMealCarbs(String(data.carbs));
      if (data.fat !== undefined) setMealFat(String(data.fat));
      if (data.fiber !== undefined) setMealFiber(String(data.fiber));
    } catch (err) {
      setMealError(err instanceof Error ? err.message : 'Failed to estimate macros');
    } finally {
      setMealEstimating(false);
    }
  }

  function handleMealPhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const base64 = result.split(',')[1];
      if (base64) {
        void handleAnalyzeMealWithAi(base64, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleReportFileOrText(file?: File) {
    setReportParsing(true);
    setReportError(null);
    try {
      let imageBase64: string | undefined;
      let mimeType: string | undefined;
      let textPayload = reportText;

      if (file) {
        if (file.type.startsWith('image/')) {
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ''));
            reader.readAsDataURL(file);
          });
          imageBase64 = dataUrl.split(',')[1];
          mimeType = file.type;
        } else {
          textPayload = await file.text();
          setReportText(textPayload.slice(0, 2000));
        }
      }

      const res = await fetch(getApiUrl('/api/ai/analyze-report'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: textPayload,
          fileName: file?.name,
          imageBase64,
          mimeType,
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        category?: Exclude<RecordCategory, 'All'>;
        provider?: string;
        date?: string;
        summary?: string;
        labValues?: Array<{
          name: string;
          value: string;
          unit: string;
          refRange: string;
          status: 'normal' | 'attention';
        }>;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not parse report');
      }
      if (data.title) setReportTitle(data.title);
      if (
        data.category === 'Blood reports' ||
        data.category === 'Prescriptions' ||
        data.category === 'Radiology'
      ) {
        setReportCategory(data.category);
      }
      if (data.provider) setReportProvider(data.provider);
      if (data.summary) setReportText(data.summary);

      if (data.title && data.summary) {
        onAddRecord(
          {
            title: data.title,
            category:
              data.category === 'Prescriptions' || data.category === 'Radiology'
                ? data.category
                : 'Blood reports',
            provider: data.provider || 'Uploaded Lab',
            date: data.date || 'Dec 07, 2026',
            summary: data.summary,
            findings: (data.labValues ?? []).map(
              (l) => `${l.name}: ${l.value} ${l.unit} (Ref: ${l.refRange})`
            ),
          },
          data.labValues
        );
        onClose();
      }
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Unable to parse report');
    } finally {
      setReportParsing(false);
    }
  }

  function handleDownloadExport() {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetherhealth-${profile.id}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const inputClass =
    'w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary';

  const labelClass =
    'block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1';

  return (
    <>
      {/* SEARCH MODAL */}
      <ModalSheet
        open={modal === 'search'}
        onClose={onClose}
        title="Search Health Vault"
        subtitle={`Searching across ${profile.fullName}’s records, labs & medications`}
      >
        <input
          type="search"
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Vitamin D, Apollo, Telmisartan, X-Ray…"
          className={inputClass}
        />
        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
          {profile.records
            .filter((r) =>
              `${r.title} ${r.provider} ${r.summary}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            )
            .map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onNavigate('my-health');
                  onClose();
                }}
                className="text-left rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3 hover:border-light-primary transition-colors"
              >
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {r.title}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {r.category} · {r.provider} · {r.date}
                </p>
              </button>
            ))}

          {profile.labValues
            .filter((l) => l.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  onNavigate('my-health');
                  onClose();
                }}
                className="text-left rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between hover:border-light-primary transition-colors"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {l.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Lab Marker · Ref {l.refRange}
                  </p>
                </div>
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  {l.value}
                </span>
              </button>
            ))}

          {profile.medications
            .filter((m) => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {m.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Medication · {m.timing} · {m.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMedication(m.id)}
                  className="rounded-full bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm"
                >
                  {m.taken ? 'Taken' : 'Take'}
                </button>
              </div>
            ))}
        </div>
      </ModalSheet>

      {/* NOTIFICATIONS MODAL */}
      <ModalSheet
        open={modal === 'notifications'}
        onClose={onClose}
        title="Notifications"
        subtitle="Medication reminders & clinic updates"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
          >
            Mark all as read
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onNavigate(n.targetTab);
                onClose();
              }}
              className={`text-left rounded-xl border p-3 transition-colors ${
                n.read
                  ? 'border-light-outline-variant dark:border-dark-outline-variant opacity-75'
                  : 'border-light-primary bg-light-primary-container/50 dark:bg-dark-primary-container/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {n.title}
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                  {n.time}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {n.subtitle}
              </p>
            </button>
          ))}
        </div>
      </ModalSheet>

      {/* UPLOAD REPORT MODAL */}
      <ModalSheet
        open={modal === 'upload-report'}
        onClose={onClose}
        title="Upload Medical Report"
        subtitle="Add manually or extract biomarkers automatically with AI"
      >
        <div className="flex flex-col gap-3">
          <label className="rounded-xl border border-dashed border-light-primary bg-light-primary-container/40 dark:bg-dark-primary-container/20 p-4 flex flex-col items-center justify-center gap-1 cursor-pointer text-center">
            <span className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary">
              upload_file
            </span>
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {reportParsing ? 'Analyzing document with AI…' : 'Select report image or text file'}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              JPG, PNG, TXT or CSV
            </span>
            <input
              type="file"
              accept="image/*,.txt,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleReportFileOrText(file);
              }}
            />
          </label>

          <div>
            <label className={labelClass}>Report Title</label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="e.g. Lipid & Thyroid Panel"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Category</label>
              <select
                value={reportCategory}
                onChange={(e) =>
                  setReportCategory(e.target.value as Exclude<RecordCategory, 'All'>)
                }
                className={inputClass}
              >
                <option value="Blood reports">Blood reports</option>
                <option value="Prescriptions">Prescriptions</option>
                <option value="Radiology">Radiology</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Lab / Clinic</label>
              <input
                type="text"
                value={reportProvider}
                onChange={(e) => setReportProvider(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Report Notes or Raw Lab Text</label>
            <textarea
              rows={3}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Paste lab results (e.g. Vitamin D: 28 ng/mL, TSH: 2.1 mIU/L) or summary…"
              className={inputClass}
            />
          </div>

          {reportError && (
            <p className="font-body text-body-sm text-status-critical">{reportError}</p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={reportParsing || !reportText.trim()}
              onClick={() => void handleReportFileOrText()}
              className="flex-1 rounded-full bg-light-primary-container text-light-on-primary-container py-2.5 font-label text-label-md font-semibold disabled:opacity-50"
            >
              {reportParsing ? 'Parsing…' : 'Parse with AI'}
            </button>
            <button
              type="button"
              disabled={!reportTitle.trim()}
              onClick={() => {
                onAddRecord({
                  title: reportTitle.trim(),
                  category: reportCategory,
                  provider: reportProvider.trim() || 'Uploaded Vault',
                  date: 'Dec 07, 2026',
                  summary: reportText.trim() || 'Added directly to Medical Vault.',
                  findings: reportText.trim() ? [reportText.trim()] : [],
                });
                setReportTitle('');
                setReportText('');
                onClose();
              }}
              className="flex-1 rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold disabled:opacity-50"
            >
              Save Record
            </button>
          </div>
        </div>
      </ModalSheet>

      {/* ADD PRESCRIPTION MODAL */}
      <ModalSheet
        open={modal === 'add-prescription'}
        onClose={onClose}
        title="Add Prescription"
        subtitle="Adds directly to Today’s Schedule & Medication tracker"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!medName.trim()) return;
            onAddMedication({
              name: medDosage ? `${medName.trim()} · ${medDosage.trim()}` : medName.trim(),
              dosage: medDosage.trim() || '1 tablet',
              timing: medTiming,
              time: medTime,
            });
            setMedName('');
            setMedDosage('');
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Medication Name</label>
            <input
              type="text"
              required
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              placeholder="e.g. Vitamin B12 Methylcobalamin"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Dosage</label>
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="e.g. 1500 mcg"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Time</label>
              <input
                type="text"
                value={medTime}
                onChange={(e) => setMedTime(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Instruction</label>
            <select
              value={medTiming}
              onChange={(e) => setMedTiming(e.target.value)}
              className={inputClass}
            >
              <option>After breakfast</option>
              <option>Empty stomach</option>
              <option>After lunch</option>
              <option>With dinner</option>
              <option>Before bed</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold mt-1"
          >
            Save Prescription
          </button>
        </form>
      </ModalSheet>

      {/* BOOK VISIT MODAL */}
      <ModalSheet
        open={modal === 'book-visit'}
        onClose={onClose}
        title="Book Clinic Visit"
        subtitle="Schedule an appointment for this profile"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddAppointment({
              doctorName: docName.trim(),
              specialty: docSpecialty.trim(),
              clinic: docClinic.trim(),
              dateLabel: `${docDate} · ${docTime}`,
              shortDate: docDate,
              timeLabel: docTime,
            });
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Doctor Name</label>
            <input
              type="text"
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Specialty</label>
              <input
                type="text"
                value={docSpecialty}
                onChange={(e) => setDocSpecialty(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Clinic / Hospital</label>
              <input
                type="text"
                value={docClinic}
                onChange={(e) => setDocClinic(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Date</label>
              <input
                type="text"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Time</label>
              <input
                type="text"
                value={docTime}
                onChange={(e) => setDocTime(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold mt-1"
          >
            Confirm Appointment
          </button>
        </form>
      </ModalSheet>

      {/* LOG SYMPTOMS MODAL */}
      <ModalSheet
        open={modal === 'log-symptoms'}
        onClose={onClose}
        title="Symptom Journal"
        subtitle="Track severity and triggers over time"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!symptomText.trim()) return;
            onAddSymptom({
              symptom: symptomText.trim(),
              severity: symptomSeverity,
              notes: symptomNotes.trim() || 'Logged via AetherHealth',
            });
            setSymptomText('');
            setSymptomNotes('');
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Symptom</label>
            <input
              type="text"
              required
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              placeholder="e.g. Mild tension headache, knee stiffness"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Severity ({symptomSeverity} / 10)</label>
            <input
              type="range"
              min={1}
              max={10}
              value={symptomSeverity}
              onChange={(e) => setSymptomSeverity(Number(e.target.value))}
              className="w-full accent-light-primary"
            />
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea
              rows={2}
              value={symptomNotes}
              onChange={(e) => setSymptomNotes(e.target.value)}
              placeholder="Optional context or triggers…"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
          >
            Save Entry
          </button>
        </form>
      </ModalSheet>

      {/* LOG MEAL MODAL */}
      <ModalSheet
        open={modal === 'log-meal'}
        onClose={onClose}
        title="Log Meal"
        subtitle="Describe or upload a meal photo for AI macro estimation"
      >
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Meal Description</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={mealDesc}
                onChange={(e) => setMealDesc(e.target.value)}
                placeholder="e.g. 2 rotis, palak paneer & cucumber salad"
                className={inputClass}
              />
              <label className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant px-3 flex items-center justify-center cursor-pointer shrink-0">
                <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                  photo_camera
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleMealPhotoUpload}
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={mealEstimating || !mealDesc.trim()}
            onClick={() => void handleAnalyzeMealWithAi()}
            className="w-full rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container py-2 font-label text-label-sm font-semibold disabled:opacity-50"
          >
            {mealEstimating ? 'Estimating macros with AI…' : 'Estimate Macros with AI'}
          </button>

          {mealError && <p className="font-body text-body-sm text-status-critical">{mealError}</p>}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Meal Type</label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealEntry['mealType'])}
                className={inputClass}
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Snack">Snack</option>
                <option value="Dinner">Dinner</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Calories (kcal)</label>
              <input
                type="number"
                value={mealCalories}
                onChange={(e) => setMealCalories(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className={labelClass}>Protein (g)</label>
              <input
                type="number"
                value={mealProtein}
                onChange={(e) => setMealProtein(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Carbs (g)</label>
              <input
                type="number"
                value={mealCarbs}
                onChange={(e) => setMealCarbs(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Fat (g)</label>
              <input
                type="number"
                value={mealFat}
                onChange={(e) => setMealFat(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Fiber (g)</label>
              <input
                type="number"
                value={mealFiber}
                onChange={(e) => setMealFiber(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!mealDesc.trim()}
            onClick={() => {
              onAddMeal({
                name: mealDesc.trim(),
                mealType,
                calories: Number(mealCalories) || 0,
                protein: Number(mealProtein) || 0,
                carbs: Number(mealCarbs) || 0,
                fat: Number(mealFat) || 0,
                fiber: Number(mealFiber) || 0,
              });
              setMealDesc('');
              onClose();
            }}
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold disabled:opacity-50"
          >
            Add to Nutrition Diary
          </button>
        </div>
      </ModalSheet>

      {/* LOG WORKOUT MODAL */}
      <ModalSheet
        open={modal === 'log-workout'}
        onClose={onClose}
        title="Log Workout"
        subtitle="Add an activity to today’s log"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddWorkout({
              title: wkTitle.trim() || 'Workout',
              durationMin: Number(wkDuration) || 30,
              caloriesBurned: Number(wkCalories) || 150,
              icon: 'directions_run',
            });
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Activity Name</label>
            <input
              type="text"
              required
              value={wkTitle}
              onChange={(e) => setWkTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Duration (min)</label>
              <input
                type="number"
                value={wkDuration}
                onChange={(e) => setWkDuration(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Calories (kcal)</label>
              <input
                type="number"
                value={wkCalories}
                onChange={(e) => setWkCalories(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
          >
            Save Workout
          </button>
        </form>
      </ModalSheet>

      {/* MOOD CHECK-IN MODAL */}
      <ModalSheet
        open={modal === 'mood-checkin'}
        onClose={onClose}
        title="Private Mood & Stress"
        subtitle="Encrypted personal check-in — visible only to you"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddMood({
              mood: moodChoice,
              stressLevel,
              note: moodNote.trim() || 'Checked in',
            });
            setMoodNote('');
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-wrap gap-2">
            {(['Calm', 'Energized', 'Focused', 'Tired', 'Stressed'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMoodChoice(m)}
                className={`rounded-full px-3 py-1.5 font-label text-label-sm transition-colors ${
                  moodChoice === m
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div>
            <label className={labelClass}>Stress Level ({stressLevel} / 10)</label>
            <input
              type="range"
              min={1}
              max={10}
              value={stressLevel}
              onChange={(e) => setStressLevel(Number(e.target.value))}
              className="w-full accent-light-primary"
            />
          </div>
          <div>
            <label className={labelClass}>Private Reflection</label>
            <textarea
              rows={2}
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              placeholder="How are you feeling today?"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
          >
            Save Private Check-in
          </button>
        </form>
      </ModalSheet>

      {/* MEDICATIONS LIST MODAL */}
      <ModalSheet
        open={modal === 'medications'}
        onClose={onClose}
        title="Active Medications"
        subtitle={`${profile.medications.filter((m) => m.taken).length} of ${profile.medications.length} taken today`}
      >
        <div className="flex flex-col gap-2">
          {profile.medications.map((med) => (
            <div
              key={med.id}
              className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {med.name}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {med.timing} · {med.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleMedication(med.id)}
                className={`rounded-full px-3.5 py-1.5 font-label text-label-sm font-semibold ${
                  med.taken
                    ? 'bg-status-normal-container text-status-normal'
                    : 'bg-light-primary text-light-on-primary'
                }`}
              >
                {med.taken ? 'Taken ✓' : 'Mark Taken'}
              </button>
            </div>
          ))}
        </div>
      </ModalSheet>

      {/* SCHEDULE MODAL */}
      <ModalSheet
        open={modal === 'schedule'}
        onClose={onClose}
        title="Today’s Full Schedule"
        subtitle="Medications & upcoming clinic appointments"
      >
        <div className="flex flex-col gap-3">
          {profile.medications.map((med) => (
            <div
              key={med.id}
              className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-title text-title-md">{med.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {med.timing} · {med.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleMedication(med.id)}
                className={`rounded-full px-3 py-1 font-label text-label-sm ${
                  med.taken
                    ? 'bg-status-normal-container text-status-normal'
                    : 'bg-light-primary text-light-on-primary'
                }`}
              >
                {med.taken ? 'Taken' : 'Take'}
              </button>
            </div>
          ))}
          {profile.appointments.map((apt) => (
            <div
              key={apt.id}
              className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-title text-title-md">{apt.doctorName}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {apt.clinic} · {apt.dateLabel}
                </p>
              </div>
              <span className="rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-1 font-label text-label-sm">
                {apt.shortDate}
              </span>
            </div>
          ))}
        </div>
      </ModalSheet>

      {/* APPOINTMENT DETAIL MODAL */}
      <ModalSheet
        open={modal === 'appointment' && Boolean(selectedAppointment)}
        onClose={onClose}
        title={selectedAppointment?.doctorName ?? 'Appointment'}
        subtitle={`${selectedAppointment?.specialty ?? ''} · ${selectedAppointment?.clinic ?? ''}`}
      >
        {selectedAppointment && (
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex flex-col gap-1.5">
              <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                Confirmed Visit
              </p>
              <p className="font-headline text-title-lg">
                {selectedAppointment.shortDate} · {selectedAppointment.timeLabel}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {selectedAppointment.clinic} · Records shared via 7-day consent
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAiWithPrompt(
                  `Prepare a concise checklist of questions and recent lab trends to discuss with ${selectedAppointment.doctorName} on ${selectedAppointment.shortDate}.`
                );
              }}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
            >
              Prepare Visit Questions with AI
            </button>
          </div>
        )}
      </ModalSheet>

      {/* EMERGENCY ID QR MODAL */}
      <ModalSheet
        open={modal === 'emergency-id'}
        onClose={onClose}
        title="Emergency Medical ID"
        subtitle="Scannable ABHA & emergency clinical summary"
      >
        <div className="rounded-2xl bg-light-secondary text-light-on-secondary p-5 flex flex-col items-center gap-4 text-center">
          <div className="bg-white p-3 rounded-xl">
            <svg viewBox="0 0 100 100" className="w-32 h-32" aria-label="Emergency Medical QR Code">
              <rect x="4" y="4" width="28" height="28" fill="#111827" rx="3" />
              <rect x="10" y="10" width="16" height="16" fill="#FFFFFF" rx="1" />
              <rect x="14" y="14" width="8" height="8" fill="#111827" />
              <rect x="68" y="4" width="28" height="28" fill="#111827" rx="3" />
              <rect x="74" y="10" width="16" height="16" fill="#FFFFFF" rx="1" />
              <rect x="78" y="14" width="8" height="8" fill="#111827" />
              <rect x="4" y="68" width="28" height="28" fill="#111827" rx="3" />
              <rect x="10" y="74" width="16" height="16" fill="#FFFFFF" rx="1" />
              <rect x="14" y="78" width="8" height="8" fill="#111827" />
              <rect x="40" y="10" width="8" height="8" fill="#111827" />
              <rect x="52" y="14" width="8" height="16" fill="#111827" />
              <rect x="40" y="36" width="18" height="18" fill="#2563EB" rx="2" />
              <rect x="12" y="44" width="16" height="8" fill="#111827" />
              <rect x="68" y="44" width="22" height="8" fill="#111827" />
              <rect x="44" y="68" width="14" height="12" fill="#111827" />
              <rect x="68" y="68" width="10" height="10" fill="#111827" />
              <rect x="82" y="80" width="12" height="14" fill="#111827" />
            </svg>
          </div>
          <div>
            <p className="font-headline text-title-lg">{profile.fullName}</p>
            <p className="font-mono text-mono-sm text-dark-primary">ABHA: {profile.abhaId}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 w-full pt-3 border-t border-dark-outline-variant text-left">
            <div>
              <p className="font-body text-body-sm text-dark-primary">Blood</p>
              <p className="font-mono text-mono-md">{profile.bloodGroup}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-dark-primary">Allergies</p>
              <p className="font-body text-body-md font-medium">{profile.allergies}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-dark-primary">Surgeries</p>
              <p className="font-body text-body-md font-medium">{profile.surgeries}</p>
            </div>
          </div>
        </div>
      </ModalSheet>

      {/* COMPARE LABS MODAL */}
      <ModalSheet
        open={modal === 'compare-labs' && Boolean(selectedLab)}
        onClose={onClose}
        title="Lab Trend Comparison"
        subtitle={selectedLab ? `${selectedLab.name} · Ref ${selectedLab.refRange}` : undefined}
      >
        {selectedLab && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex items-center justify-between">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">Latest Reading</p>
                <p className="font-mono text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface">
                  {selectedLab.value}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-label text-label-sm font-semibold ${
                  selectedLab.status === 'attention'
                    ? 'bg-status-attention-container text-status-attention'
                    : 'bg-status-normal-container text-status-normal'
                }`}
              >
                {selectedLab.status === 'attention' ? 'Below range' : 'Normal'}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {selectedLab.history.map((pt) => {
                const maxVal = Math.max(...selectedLab.history.map((h) => h.value), 1);
                const pct = Math.round((pt.value / maxVal) * 100);
                return (
                  <div key={pt.date} className="flex items-center gap-3">
                    <span className="w-10 font-mono text-mono-sm text-light-on-surface-variant">
                      {pt.date}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-20 text-right font-mono text-mono-sm tabular-nums">
                      {pt.value} {selectedLab.unit}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAiWithPrompt(
                  `Compare my ${selectedLab.name} history (${selectedLab.history
                    .map((h) => `${h.date}: ${h.value} ${selectedLab.unit}`)
                    .join(', ')}) against reference range ${selectedLab.refRange}.`
                );
              }}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
            >
              Explain Trend with AI
            </button>
          </div>
        )}
      </ModalSheet>

      {/* RECORD DETAIL MODAL */}
      <ModalSheet
        open={modal === 'record-detail' && Boolean(selectedRecord)}
        onClose={onClose}
        title={selectedRecord?.title ?? 'Medical Record'}
        subtitle={selectedRecord ? `${selectedRecord.provider} · ${selectedRecord.date}` : undefined}
      >
        {selectedRecord && (
          <div className="flex flex-col gap-3">
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {selectedRecord.summary}
            </p>
            {selectedRecord.findings.length > 0 && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-3 flex flex-col gap-1.5">
                <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                  Extracted Findings
                </p>
                {selectedRecord.findings.map((f, i) => (
                  <p key={i} className="font-body text-body-sm">
                    · {f}
                  </p>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAiWithPrompt(
                  `Summarize the clinical meaning and next actions for my "${selectedRecord.title}" record from ${selectedRecord.provider} (${selectedRecord.date}).`
                );
              }}
              className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
            >
              Ask AI about this report
            </button>
          </div>
        )}
      </ModalSheet>

      {/* FULL TIMELINE MODAL */}
      <ModalSheet
        open={modal === 'timeline'}
        onClose={onClose}
        title="Full Medical Timeline"
        subtitle={`${profile.fullName} · Chronological history`}
      >
        <div className="flex flex-col gap-3">
          {profile.timeline.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-start gap-3"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                  item.tone === 'primary'
                    ? 'bg-light-primary'
                    : item.tone === 'info'
                    ? 'bg-status-info'
                    : 'bg-status-attention'
                }`}
              />
              <div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">{item.date}</p>
                <p className="font-body text-body-md font-medium">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </ModalSheet>

      {/* EDIT PROFILE MODAL */}
      <ModalSheet
        open={modal === 'edit-profile'}
        onClose={onClose}
        title="Edit Patient Identity"
        subtitle={`Updating ${profile.fullName}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({
              fullName: editName.trim() || profile.fullName,
              firstName: (editName.trim() || profile.fullName).split(' ')[0],
              heightCm: Number(editHeight) || profile.heightCm,
              weightKg: Number(editWeight) || profile.weightKg,
              bloodGroup: editBlood.trim() || profile.bloodGroup,
              allergies: editAllergies.trim() || 'None',
              surgeries: editSurgeries.trim() || 'None',
            });
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelClass}>Height (cm)</label>
              <input
                type="number"
                value={editHeight}
                onChange={(e) => setEditHeight(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Weight (kg)</label>
              <input
                type="number"
                value={editWeight}
                onChange={(e) => setEditWeight(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Blood</label>
              <input
                type="text"
                value={editBlood}
                onChange={(e) => setEditBlood(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass}>Allergies</label>
              <input
                type="text"
                value={editAllergies}
                onChange={(e) => setEditAllergies(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Surgeries</label>
              <input
                type="text"
                value={editSurgeries}
                onChange={(e) => setEditSurgeries(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold mt-1"
          >
            Save Profile
          </button>
        </form>
      </ModalSheet>

      {/* ADD FAMILY MEMBER MODAL */}
      <ModalSheet
        open={modal === 'add-member'}
        onClose={onClose}
        title="Add Family Member"
        subtitle="Create a linked profile in your family vault"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newMemberName.trim()) return;
            onAddFamilyMember({
              fullName: newMemberName.trim(),
              relation: newMemberRelation,
              age: Number(newMemberAge) || 30,
              bloodGroup: newMemberBlood,
              elderlyCareMode: newMemberElderly,
            });
            setNewMemberName('');
            onClose();
          }}
          className="flex flex-col gap-3"
        >
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              required
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="e.g. Priya Verma"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelClass}>Relation</label>
              <input
                type="text"
                value={newMemberRelation}
                onChange={(e) => setNewMemberRelation(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Age</label>
              <input
                type="number"
                value={newMemberAge}
                onChange={(e) => setNewMemberAge(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Blood Group</label>
              <input
                type="text"
                value={newMemberBlood}
                onChange={(e) => setNewMemberBlood(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 font-body text-body-md cursor-pointer">
            <input
              type="checkbox"
              checked={newMemberElderly}
              onChange={(e) => setNewMemberElderly(e.target.checked)}
              className="rounded accent-light-primary"
            />
            <span>Enable Elderly Care Mode (daily caregiver check-in)</span>
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold mt-1"
          >
            Add Member
          </button>
        </form>
      </ModalSheet>

      {/* INSURANCE MODAL */}
      <ModalSheet
        open={modal === 'insurance'}
        onClose={onClose}
        title={profile.insurance.planName}
        subtitle={`Policy #${profile.insurance.policyNumber}`}
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-4">
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Cover Amount</p>
              <p className="font-mono text-mono-lg">{profile.insurance.coverAmount}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">No-Claim Bonus</p>
              <p className="font-mono text-mono-md">{profile.insurance.noClaimBonus}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Deductible</p>
              <p className="font-body text-body-md font-medium">{profile.insurance.deductible}</p>
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Network</p>
              <p className="font-body text-body-md font-medium">
                {profile.insurance.cashlessHospitals}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onAskAiWithPrompt(
                `Explain my ${profile.insurance.planName} benefits, cashless hospitalization process, and what annual preventive health checkups are covered.`
              );
            }}
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold"
          >
            Ask AI about this Policy
          </button>
        </div>
      </ModalSheet>

      {/* CONSENTS MODAL */}
      <ModalSheet
        open={modal === 'consents'}
        onClose={onClose}
        title="Doctor Access & Consent"
        subtitle="Manage time-bound ABHA & vault permissions"
      >
        <div className="flex flex-col gap-2">
          {profile.consents.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              No external doctor consents active for {profile.firstName}.
            </p>
          ) : (
            profile.consents.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-title-md truncate">{c.doctorName}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {c.scope} · {c.expiresIn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleConsent(c.id)}
                  className={`rounded-full px-3 py-1.5 font-label text-label-sm font-semibold shrink-0 ${
                    c.active
                      ? 'bg-status-normal-container text-status-normal'
                      : 'bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  {c.active ? 'Active' : 'Revoked'}
                </button>
              </div>
            ))
          )}
        </div>
      </ModalSheet>

      {/* DEVICES MODAL */}
      <ModalSheet
        open={modal === 'devices'}
        onClose={onClose}
        title="Connected Devices"
        subtitle="Wearables & home diagnostics integrations"
      >
        <div className="flex flex-col gap-2">
          {profile.devices.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              No wearables paired for {profile.firstName} yet.
            </p>
          ) : (
            profile.devices.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-title-md truncate">{d.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {d.subtitle} · Synced {d.lastSynced}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleDevice(d.id)}
                  className={`rounded-full px-3 py-1.5 font-label text-label-sm font-semibold shrink-0 ${
                    d.connected
                      ? 'bg-status-normal-container text-status-normal'
                      : 'bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  {d.connected ? 'Connected' : 'Paused'}
                </button>
              </div>
            ))
          )}
        </div>
      </ModalSheet>

      {/* DATA EXPORT & AUDIT LOG MODAL */}
      <ModalSheet
        open={modal === 'export-audit'}
        onClose={onClose}
        title="Data Export & Audit Log"
        subtitle="Transparent access history & portable export"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
            {profile.auditLogs.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No recent external access events recorded.
              </p>
            ) : (
              profile.auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-3"
                >
                  <p className="font-title text-title-md">{log.actor}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {log.action}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant mt-1">
                    {log.timestamp}
                  </p>
                </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={handleDownloadExport}
            className="w-full rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-label-md font-semibold flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Download Portable JSON Export</span>
          </button>
        </div>
      </ModalSheet>
    </>
  );
}
