import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { AllergyItem, EmergencyContact, FamilyProfile } from '../types/health';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';
import { triggerHaptic } from '../lib/native';
import { getUserMemojiUrl } from '../lib/memoji';

interface UserInfoViewProps {
  profile: FamilyProfile;
  onBack: () => void;
  onSave: (updates: Partial<FamilyProfile>) => void;
}

const QUICK_ALLERGENS = ['Sulfa Drugs', 'Peanuts', 'Shellfish', 'Latex', 'Ibuprofen'];
const BLOOD_GROUP_OPTIONS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

function formatBloodGroupLabel(group: string): string {
  const map: Record<string, string> = {
    'O+': 'O Positive',
    'O-': 'O Negative',
    'A+': 'A Positive',
    'A-': 'A Negative',
    'B+': 'B Positive',
    'B-': 'B Negative',
    'AB+': 'AB Positive',
    'AB-': 'AB Negative',
  };
  return map[group] ?? group;
}

function getInitialAllergies(profile: FamilyProfile): AllergyItem[] {
  if (profile.allergyItems && profile.allergyItems.length > 0) {
    return profile.allergyItems;
  }
  const raw = (profile.allergies ?? '').trim();
  if (!raw || raw.toLowerCase() === 'none known' || raw.toLowerCase() === 'none') {
    return [];
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((name, idx) => ({
      id: `alg-legacy-${idx}`,
      name,
      category: 'Medication' as const,
      severity: idx === 0 ? ('severe' as const) : ('moderate' as const),
    }));
}

function getContactInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'EC'
  );
}

function computeBmiInfo(heightCm: number, weightKg: number): {
  bmi: string;
  label: string;
  tone: 'normal' | 'attention' | 'critical';
} {
  if (!heightCm || heightCm <= 0 || !weightKg || weightKg <= 0) {
    return { bmi: '—', label: 'N/A', tone: 'normal' };
  }
  const heightM = heightCm / 100;
  const val = weightKg / (heightM * heightM);
  const bmi = val.toFixed(1);
  if (val < 18.5) return { bmi, label: 'Underweight', tone: 'attention' };
  if (val < 25) return { bmi, label: 'Normal', tone: 'normal' };
  if (val < 30) return { bmi, label: 'Overweight', tone: 'attention' };
  return { bmi, label: 'Elevated', tone: 'critical' };
}

export function UserInfoView({ profile, onBack, onSave }: UserInfoViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [dob, setDob] = useState(profile.dob ?? '14 Aug 1995');
  const [sex, setSex] = useState<'Male' | 'Female' | 'Other'>(profile.sex ?? 'Male');
  const [phone, setPhone] = useState(profile.phone ?? '+91 98204 51290');
  const [email, setEmail] = useState(profile.email ?? 'ashutosh.verma@aetherhealth.in');
  const [city, setCity] = useState(profile.city ?? 'Bengaluru, Karnataka');
  const [heightInput, setHeightInput] = useState(String(profile.heightCm));
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup || 'O+');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl);
  const [allergyItems, setAllergyItems] = useState<AllergyItem[]>(() =>
    getInitialAllergies(profile)
  );
  const [clinicalFocus, setClinicalFocus] = useState(
    profile.clinicalFocus ?? 'Mild Vitamin D deficiency · Annual preventive lipid monitoring'
  );
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>(
    profile.emergencyContact ?? {
      name: 'Priya Verma',
      relation: 'Spouse',
      phone: '+91 98204 88312',
    }
  );

  const [savedFeedback, setSavedFeedback] = useState(false);

  // Add Allergy Modal state
  const [allergyModalOpen, setAllergyModalOpen] = useState(false);
  const [newAllergyName, setNewAllergyName] = useState('');
  const [newAllergyCategory, setNewAllergyCategory] =
    useState<AllergyItem['category']>('Medication');
  const [newAllergySeverity, setNewAllergySeverity] =
    useState<AllergyItem['severity']>('moderate');
  const [newAllergyNotes, setNewAllergyNotes] = useState('');

  // Emergency Contact Modal state
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [draftContactName, setDraftContactName] = useState(emergencyContact.name);
  const [draftContactRelation, setDraftContactRelation] = useState(emergencyContact.relation);
  const [draftContactPhone, setDraftContactPhone] = useState(emergencyContact.phone);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const allergyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(profile.fullName);
    setDob(profile.dob ?? '14 Aug 1995');
    setSex(profile.sex ?? 'Male');
    setPhone(profile.phone ?? '+91 98204 51290');
    setEmail(profile.email ?? 'ashutosh.verma@aetherhealth.in');
    setCity(profile.city ?? 'Bengaluru, Karnataka');
    setHeightInput(String(profile.heightCm));
    setWeightInput(String(profile.weightKg));
    setBloodGroup(profile.bloodGroup || 'O+');
    setAvatarUrl(profile.avatarUrl);
    setAllergyItems(getInitialAllergies(profile));
    setClinicalFocus(
      profile.clinicalFocus ?? 'Mild Vitamin D deficiency · Annual preventive lipid monitoring'
    );
    const ec = profile.emergencyContact ?? {
      name: 'Priya Verma',
      relation: 'Spouse',
      phone: '+91 98204 88312',
    };
    setEmergencyContact(ec);
    setDraftContactName(ec.name);
    setDraftContactRelation(ec.relation);
    setDraftContactPhone(ec.phone);
  }, [profile]);

  const parsedHeight = Math.max(40, Math.min(250, Number(heightInput) || profile.heightCm));
  const parsedWeight = Math.max(2, Math.min(300, Number(weightInput) || profile.weightKg));
  const bmiInfo = computeBmiInfo(parsedHeight, parsedWeight);

  const shortCity = city.includes(',')
    ? `${city.split(',')[0].trim()}, IN`
    : city.trim() || 'Bengaluru, IN';
  const roleLabel = profile.relation === 'Self' ? 'Primary Member' : profile.relation;

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        setAvatarUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSaveAll() {
    const cleanedName = fullName.trim() || profile.fullName;
    const firstName = cleanedName.split(/\s+/)[0] || profile.firstName;
    const initials =
      cleanedName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || profile.initials;

    const allergiesSummary =
      allergyItems.length > 0 ? allergyItems.map((a) => a.name).join(', ') : 'None known';

    onSave({
      fullName: cleanedName,
      firstName,
      initials,
      dob: dob.trim() || profile.dob,
      sex,
      phone: phone.trim() || profile.phone,
      phoneVerified: true,
      email: email.trim() || profile.email,
      city: city.trim() || profile.city,
      heightCm: parsedHeight,
      weightKg: Number(parsedWeight.toFixed(1)),
      bloodGroup,
      avatarUrl,
      allergyItems,
      allergies: allergiesSummary,
      clinicalFocus: clinicalFocus.trim(),
      emergencyContact,
    });

    void triggerHaptic('medium');
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1600);
  }

  function handleOpenAllergyModal() {
    setNewAllergyName('');
    setNewAllergyCategory('Medication');
    setNewAllergySeverity('moderate');
    setNewAllergyNotes('');
    setAllergyModalOpen(true);
    window.setTimeout(() => allergyInputRef.current?.focus(), 60);
  }

  function handleConfirmAddAllergy() {
    const trimmed = newAllergyName.trim();
    if (!trimmed) {
      allergyInputRef.current?.focus();
      return;
    }
    const nextItem: AllergyItem = {
      id: `alg-${Date.now()}`,
      name: trimmed,
      category: newAllergyCategory,
      severity: newAllergySeverity,
      notes: newAllergyNotes.trim() || undefined,
    };
    setAllergyItems((prev) => [...prev, nextItem]);
    setAllergyModalOpen(false);
    void triggerHaptic('light');
  }

  function handleRemoveAllergy(id: string) {
    setAllergyItems((prev) => prev.filter((item) => item.id !== id));
    void triggerHaptic('light');
  }

  function handleOpenContactModal() {
    setDraftContactName(emergencyContact.name);
    setDraftContactRelation(emergencyContact.relation);
    setDraftContactPhone(emergencyContact.phone);
    setContactModalOpen(true);
  }

  function handleConfirmEmergencyContact() {
    const cleanName = draftContactName.trim();
    const cleanPhone = draftContactPhone.trim();
    if (!cleanName || !cleanPhone) return;
    setEmergencyContact({
      name: cleanName,
      relation: draftContactRelation.trim() || 'Family',
      phone: cleanPhone,
    });
    setContactModalOpen(false);
    void triggerHaptic('light');
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Contextual Header */}
      <header className="px-4 sm:px-6 lg:px-8 pt-safe-top lg:pt-gutter-sm pb-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Profile"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-light-on-primary-container dark:text-dark-primary">
              Account &amp; Clinical Bio
            </p>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
              User Information
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-gutter-lg min-h-[44px] py-gutter-sm font-label text-label-md hover:bg-light-secondary transition-colors duration-state-change shrink-0"
        >
          {savedFeedback ? (
            <>
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                check_circle
              </span>
              <span>Saved</span>
            </>
          ) : (
            <span>Save</span>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left Column on Desktop: Identity Banner + Personal Details */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Rich Identity Banner */}
          <section aria-label="Identity summary">
            <article className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  aria-label="Upload profile picture"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change profile photo"
                  className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-spectrum-blue via-spectrum-violet to-spectrum-rose shrink-0 cursor-pointer"
                >
                  <div className="w-full h-full rounded-full overflow-hidden border-2 border-light-secondary dark:border-dark-surface-container-low">
                    <Avatar
                      src={getUserMemojiUrl({
                        id: profile.id,
                        firstName: profile.firstName,
                        fullName: fullName || profile.fullName,
                        sex,
                        relation: profile.relation,
                        age: profile.age,
                        avatarUrl,
                      })}
                      alt={fullName || profile.fullName}
                      initials={profile.initials}
                      className="w-full h-full"
                    />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center border-2 border-light-secondary dark:border-dark-surface-container-low">
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      photo_camera
                    </span>
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <BrandMark variant="white" alt="AetherHealth mark" className="w-4 h-4" />
                    <h2 className="font-headline text-title-lg text-light-on-secondary truncate">
                      {fullName || profile.fullName}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className="material-symbols-outlined text-body-md text-emerald shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <p className="font-mono text-mono-sm text-dark-primary tabular-nums truncate">
                      ABHA: {profile.abhaId}
                    </p>
                  </div>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-0.5 truncate">
                    {roleLabel} · {shortCity}
                  </p>
                </div>
              </div>

              {/* High-contrast Vitals Strip */}
              <div className="grid grid-cols-4 gap-gutter-xs pt-gutter-sm border-t border-dark-outline-variant">
                <div className="rounded-md bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-center">
                  <p className="font-label text-label-sm text-dark-on-surface-variant">Age</p>
                  <p className="font-mono text-mono-md text-light-on-secondary tabular-nums">
                    {profile.age}y
                  </p>
                </div>
                <div className="rounded-md bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-center">
                  <p className="font-label text-label-sm text-dark-on-surface-variant">Blood</p>
                  <p className="font-mono text-mono-md text-dark-error tabular-nums">
                    {bloodGroup}
                  </p>
                </div>
                <div className="rounded-md bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-center">
                  <p className="font-label text-label-sm text-dark-on-surface-variant">Height</p>
                  <p className="font-mono text-mono-md text-light-on-secondary tabular-nums">
                    {parsedHeight}
                  </p>
                </div>
                <div className="rounded-md bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-center">
                  <p className="font-label text-label-sm text-dark-on-surface-variant">Weight</p>
                  <p className="font-mono text-mono-md text-dark-primary tabular-nums">
                    {parsedWeight}kg
                  </p>
                </div>
              </div>
            </article>
          </section>

          {/* Personal Details Form */}
          <section aria-label="Personal details" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-7 h-7 rounded-full bg-status-info-container text-status-info flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  badge
                </span>
              </span>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Personal Details
              </h2>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Full Legal Name
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Date of Birth
                  </span>
                  <input
                    type="text"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-mono text-[16px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Biological Sex
                  </span>
                  <select
                    value={sex}
                    onChange={(e) => setSex(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Phone Number
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-status-normal-container text-status-normal px-gutter-sm py-0.5 font-label text-label-sm">
                    {profile.phoneVerified !== false ? 'Verified' : 'Unverified'}
                  </span>
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-mono text-[16px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Primary City
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>
            </article>
          </section>
        </div>

        {/* Right Column on Desktop: Clinical Baseline + Allergies + Emergency Contact + Save CTA */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Body & Clinical Baseline */}
          <section aria-label="Clinical baseline" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-spectrum-violet dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    monitoring
                  </span>
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Body &amp; Clinical Baseline
                </h2>
              </div>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary shrink-0">
                Synced · {profile.syncSource === 'Apple Watch' ? 'Apple Health' : profile.syncSource}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
              <label className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md cursor-text focus-within:border-light-primary">
                <span className="w-9 h-9 rounded-full bg-status-info-container text-status-info flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    straighten
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Height
                  </p>
                  <div className="flex items-baseline gap-1">
                    <input
                      type="number"
                      min={40}
                      max={250}
                      value={heightInput}
                      onChange={(e) => setHeightInput(e.target.value)}
                      aria-label="Height in centimeters"
                      className="w-12 bg-transparent font-mono text-[16px] sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none p-0 border-0"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      cm
                    </span>
                  </div>
                </div>
              </label>

              <label className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md cursor-text focus-within:border-light-primary">
                <span className="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-spectrum-violet dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    scale
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Weight
                  </p>
                  <div className="flex items-baseline gap-1">
                    <input
                      type="number"
                      step="0.1"
                      min={2}
                      max={300}
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      aria-label="Weight in kilograms"
                      className="w-12 bg-transparent font-mono text-[16px] sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none p-0 border-0"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      kg
                    </span>
                  </div>
                </div>
              </label>

              <label className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md focus-within:border-light-primary">
                <span className="w-9 h-9 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    bloodtype
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Blood Group
                  </p>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    aria-label="Blood Group"
                    className="w-full bg-transparent font-mono text-[16px] sm:text-mono-md text-light-on-surface dark:text-dark-on-surface focus:outline-none p-0 border-0 cursor-pointer truncate"
                  >
                    {BLOOD_GROUP_OPTIONS.map((group) => (
                      <option
                        key={group}
                        value={group}
                        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface"
                      >
                        {formatBloodGroupLabel(group)}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md">
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    bmiInfo.tone === 'normal'
                      ? 'bg-status-normal-container text-status-normal'
                      : bmiInfo.tone === 'attention'
                      ? 'bg-status-attention-container text-status-attention'
                      : 'bg-status-critical-container text-status-critical'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {bmiInfo.tone === 'normal' ? 'check_circle' : 'info'}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    BMI Index
                  </p>
                  <p
                    className={`font-mono text-mono-md tabular-nums truncate ${
                      bmiInfo.tone === 'normal'
                        ? 'text-status-normal'
                        : bmiInfo.tone === 'attention'
                        ? 'text-status-attention'
                        : 'text-status-critical'
                    }`}
                  >
                    {bmiInfo.bmi} · {bmiInfo.label}
                  </p>
                </div>
              </article>
            </div>
          </section>

          {/* Allergies & Medical Notes */}
          <section aria-label="Allergies and conditions" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-7 h-7 rounded-full bg-status-attention-container text-status-attention flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  medical_information
                </span>
              </span>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Allergies &amp; Medical Notes
              </h2>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-sm">
                  Known Allergies
                </p>
                <div className="flex flex-wrap gap-gutter-sm">
                  {allergyItems.map((item) => {
                    const toneClasses =
                      item.severity === 'severe'
                        ? 'bg-status-critical-container text-status-critical'
                        : item.severity === 'moderate'
                        ? 'bg-status-attention-container text-status-attention'
                        : 'bg-status-info-container text-status-info';

                    return (
                      <span
                        key={item.id}
                        title={item.notes || `${item.category} · ${item.severity}`}
                        className={`inline-flex items-center gap-1 rounded-full px-gutter-md py-1 font-label text-label-md ${toneClasses}`}
                      >
                        {item.severity === 'severe' && (
                          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                            warning
                          </span>
                        )}
                        <span>{item.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAllergy(item.id)}
                          aria-label={`Remove ${item.name} allergy`}
                          className="ml-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-black/10 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      </span>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleOpenAllergyModal}
                    aria-haspopup="dialog"
                    className="inline-flex items-center gap-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container px-gutter-md py-1 min-h-[36px] font-label text-label-md hover:bg-status-info-container transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      add
                    </span>
                    <span>Add allergy</span>
                  </button>
                </div>
              </div>

              <label className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active Clinical Focus
                </span>
                <textarea
                  rows={2}
                  value={clinicalFocus}
                  onChange={(e) => setClinicalFocus(e.target.value)}
                  className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none resize-none"
                />
              </label>
            </article>
          </section>

          {/* Emergency Contact */}
          <section aria-label="Emergency contact" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    emergency
                  </span>
                </span>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Emergency Contact
                </h2>
              </div>
              <button
                type="button"
                onClick={handleOpenContactModal}
                className="font-label text-label-md text-light-primary dark:text-dark-primary min-h-[44px] px-2 hover:underline"
              >
                Change
              </button>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center font-label text-label-md font-semibold shrink-0">
                  {getContactInitials(emergencyContact.name)}
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {emergencyContact.name} · {emergencyContact.relation}
                  </h3>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {emergencyContact.phone}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-status-normal-container text-status-normal px-gutter-sm py-0.5 font-label text-label-sm shrink-0">
                Primary
              </span>
            </article>
          </section>

          {/* Primary Save CTA */}
          <button
            type="button"
            onClick={handleSaveAll}
            className="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md min-h-[48px] font-label text-label-lg hover:bg-light-secondary transition-colors duration-state-change"
          >
            {savedFeedback ? (
              <>
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  check_circle
                </span>
                <span>Saved user information</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  check
                </span>
                <span>Save user information</span>
              </>
            )}
          </button>
        </div>
      </main>

      {/* Floating Add Allergy Modal / Sheet */}
      {allergyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-allergy-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAllergyModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-secondary/50 px-4 py-gutter-lg pb-safe-bottom"
        >
          <div className="w-full max-w-[380px] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-lg">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="w-9 h-9 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    medical_information
                  </span>
                </span>
                <div className="min-w-0">
                  <h2
                    id="add-allergy-title"
                    className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Add Allergy
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Flag triggers for doctors &amp; AI checks
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAllergyModalOpen(false)}
                aria-label="Close add allergy dialog"
                className="w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Allergen Name Input + Quick Picks */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="allergy-name-input"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Allergen Name
              </label>
              <input
                ref={allergyInputRef}
                id="allergy-name-input"
                type="text"
                value={newAllergyName}
                onChange={(e) => setNewAllergyName(e.target.value)}
                placeholder="e.g., Sulfa drugs, Peanuts, Latex"
                className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs" aria-label="Common allergens">
                {QUICK_ALLERGENS.map((allergen) => (
                  <button
                    key={allergen}
                    type="button"
                    onClick={() => setNewAllergyName(allergen)}
                    className="rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container px-gutter-sm py-1.5 font-label text-label-sm hover:bg-status-info-container transition-colors duration-state-change"
                  >
                    {allergen}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Category
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs">
                {(['Medication', 'Food', 'Environment'] as const).map((cat) => {
                  const selected = newAllergyCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewAllergyCategory(cat)}
                      className={`rounded-DEFAULT border py-gutter-xs px-gutter-sm min-h-[40px] font-label text-label-sm text-center transition-colors ${
                        selected
                          ? 'border-light-primary bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-semibold'
                          : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Reaction Severity
              </span>
              <div className="grid grid-cols-3 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => setNewAllergySeverity('mild')}
                  className={`rounded-DEFAULT border py-gutter-xs px-gutter-sm min-h-[40px] font-label text-label-sm text-center bg-status-info-container text-status-info ${
                    newAllergySeverity === 'mild'
                      ? 'border-light-primary font-semibold'
                      : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  Mild
                </button>
                <button
                  type="button"
                  onClick={() => setNewAllergySeverity('moderate')}
                  className={`rounded-DEFAULT border py-gutter-xs px-gutter-sm min-h-[40px] font-label text-label-sm text-center bg-status-attention-container text-status-attention ${
                    newAllergySeverity === 'moderate'
                      ? 'border-status-attention font-semibold'
                      : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  Moderate
                </button>
                <button
                  type="button"
                  onClick={() => setNewAllergySeverity('severe')}
                  className={`rounded-DEFAULT border py-gutter-xs px-gutter-sm min-h-[40px] font-label text-label-sm text-center bg-status-critical-container text-status-critical ${
                    newAllergySeverity === 'severe'
                      ? 'border-status-critical font-semibold'
                      : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  Severe
                </button>
              </div>
            </div>

            {/* Reaction Notes */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="allergy-notes-input"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Reaction Notes (optional)
              </label>
              <input
                id="allergy-notes-input"
                type="text"
                value={newAllergyNotes}
                onChange={(e) => setNewAllergyNotes(e.target.value)}
                placeholder="e.g., Skin rash, hives, or swelling"
                className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setAllergyModalOpen(false)}
                className="rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container py-gutter-sm px-gutter-md min-h-[44px] font-label text-label-md hover:bg-light-surface-container-high transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAddAllergy}
                className="rounded-full bg-light-primary text-light-on-primary py-gutter-sm px-gutter-md min-h-[44px] font-label text-label-md hover:bg-light-secondary transition-colors duration-state-change"
              >
                Add to profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Contact Editor Modal */}
      {contactModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="emergency-contact-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-secondary/50 px-4 py-gutter-lg pb-safe-bottom"
        >
          <div className="w-full max-w-[380px] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-lg">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-9 h-9 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    emergency
                  </span>
                </span>
                <div>
                  <h2
                    id="emergency-contact-modal-title"
                    className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Emergency Contact
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Shown on Emergency ID &amp; care alerts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactModalOpen(false)}
                aria-label="Close emergency contact dialog"
                className="w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Full Name
              </span>
              <input
                type="text"
                value={draftContactName}
                onChange={(e) => setDraftContactName(e.target.value)}
                className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Relationship
              </span>
              <input
                type="text"
                value={draftContactRelation}
                onChange={(e) => setDraftContactRelation(e.target.value)}
                placeholder="e.g., Spouse, Parent, Sibling"
                className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-body text-[16px] sm:text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Phone Number
              </span>
              <input
                type="tel"
                value={draftContactPhone}
                onChange={(e) => setDraftContactPhone(e.target.value)}
                className="w-full rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm min-h-[44px] font-mono text-[16px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setContactModalOpen(false)}
                className="rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container py-gutter-sm px-gutter-md min-h-[44px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmEmergencyContact}
                className="rounded-full bg-light-primary text-light-on-primary py-gutter-sm px-gutter-md min-h-[44px] font-label text-label-md"
              >
                Update contact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
