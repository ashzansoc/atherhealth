import { useState, useEffect } from 'react';
import type {
  Appointment,
  FamilyProfile,
  MealEntry,
  MedicalRecord,
  Medication,
  MoodEntry,
  NotificationItem,
  SymptomEntry,
  TabId,
  WorkoutEntry,
} from './types/health';
import { INITIAL_NOTIFICATIONS, INITIAL_PROFILES } from './data/initialProfiles';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { MyHealthView } from './components/MyHealthView';
import { DailyHealthView } from './components/DailyHealthView';
import { ProfileView } from './components/ProfileView';
import { UserInfoView } from './components/UserInfoView';
import { AiAssistantView } from './components/AiAssistantView';
import { HealthModals, type ActiveModalType } from './components/HealthModals';
import { initNativeBridge, syncNativeSystemUI, triggerHaptic } from './lib/native';

const STORAGE_KEY = 'aetherhealth_state_v2';

export default function App() {
  const [profiles, setProfiles] = useState<FamilyProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { profiles?: FamilyProfile[] };
        if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          return parsed.profiles;
        }
      }
    } catch {
      // Ignore invalid localStorage
    }
    return INITIAL_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { activeProfileId?: string };
        if (parsed.activeProfileId) return parsed.activeProfileId;
      }
    } catch {
      // Ignore
    }
    return INITIAL_PROFILES[0].id;
  });

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [showUserInfo, setShowUserInfo] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [modalState, setModalState] = useState<{ type: ActiveModalType; payload?: string }>({
    type: null,
  });
  const [aiSeedPrompt, setAiSeedPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0];

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profiles, activeProfileId })
      );
    } catch {
      // Ignore quota errors
    }
  }, [profiles, activeProfileId]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    void syncNativeSystemUI(darkMode);
  }, [darkMode]);

  useEffect(() => {
    return initNativeBridge({
      onHardwareBack: () => {
        if (modalState.type !== null) {
          setModalState({ type: null });
          return true;
        }
        if (activeTab === 'profile' && showUserInfo) {
          setShowUserInfo(false);
          return true;
        }
        if (activeTab !== 'home') {
          setActiveTab('home');
          return true;
        }
        return false;
      },
    });
  }, [modalState.type, activeTab, showUserInfo]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }

  function updateActiveProfile(updater: (prev: FamilyProfile) => FamilyProfile) {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updater(p) : p))
    );
  }

  function handleToggleMedication(medId: string) {
    let medName = '';
    let nextTaken = false;
    updateActiveProfile((p) => ({
      ...p,
      medications: p.medications.map((m) => {
        if (m.id === medId) {
          medName = m.name;
          nextTaken = !m.taken;
          return { ...m, taken: nextTaken };
        }
        return m;
      }),
    }));
    if (medName) {
      void triggerHaptic('light');
      showToast(nextTaken ? `Marked ${medName} taken` : `Marked ${medName} pending`);
    }
  }

  function handleAddWater(liters: number) {
    void triggerHaptic('light');
    updateActiveProfile((p) => ({
      ...p,
      waterLiters: Number((p.waterLiters + liters).toFixed(2)),
    }));
    showToast('Added +250 ml water');
  }

  function handleAddMedication(med: Omit<Medication, 'id' | 'taken'>) {
    updateActiveProfile((p) => ({
      ...p,
      medications: [
        { ...med, id: `med-${Date.now()}`, taken: false },
        ...p.medications,
      ],
    }));
    showToast(`Added ${med.name}`);
  }

  function handleAddAppointment(apt: Omit<Appointment, 'id' | 'status'>) {
    updateActiveProfile((p) => ({
      ...p,
      appointments: [
        { ...apt, id: `apt-${Date.now()}`, status: 'Confirmed' },
        ...p.appointments,
      ],
    }));
    showToast(`Booked ${apt.doctorName}`);
  }

  function handleAddSymptom(sym: Omit<SymptomEntry, 'id' | 'time'>) {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateActiveProfile((p) => ({
      ...p,
      symptoms: [
        { ...sym, id: `sym-${Date.now()}`, time: `Today · ${nowTime}` },
        ...p.symptoms,
      ],
    }));
    showToast('Symptom logged');
  }

  function handleAddMeal(meal: Omit<MealEntry, 'id' | 'time'>) {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateActiveProfile((p) => ({
      ...p,
      meals: [{ ...meal, id: `meal-${Date.now()}`, time: nowTime }, ...p.meals],
    }));
    showToast(`Logged ${meal.name}`);
  }

  function handleDeleteMeal(mealId: string) {
    updateActiveProfile((p) => ({
      ...p,
      meals: p.meals.filter((m) => m.id !== mealId),
    }));
    showToast('Meal removed');
  }

  function handleAddWorkout(wk: Omit<WorkoutEntry, 'id' | 'time'>) {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateActiveProfile((p) => ({
      ...p,
      workouts: [{ ...wk, id: `wk-${Date.now()}`, time: nowTime }, ...p.workouts],
    }));
    showToast(`Logged ${wk.title}`);
  }

  function handleAddMood(mood: Omit<MoodEntry, 'id' | 'time'>) {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateActiveProfile((p) => ({
      ...p,
      moods: [{ ...mood, id: `mood-${Date.now()}`, time: `Today · ${nowTime}` }, ...p.moods],
    }));
    showToast('Private check-in saved');
  }

  function handleAddRecord(
    rec: Omit<MedicalRecord, 'id' | 'icon' | 'iconTone'>,
    extractedLabs?: Array<{
      name: string;
      value: string;
      unit: string;
      refRange: string;
      status: 'normal' | 'attention';
    }>
  ) {
    const iconMap: Record<
      MedicalRecord['category'],
      { icon: string; tone: MedicalRecord['iconTone'] }
    > = {
      'Blood reports': { icon: 'science', tone: 'primary' },
      Prescriptions: { icon: 'prescriptions', tone: 'info' },
      Radiology: { icon: 'radiology', tone: 'attention' },
    };
    const meta = iconMap[rec.category];

    updateActiveProfile((p) => {
      const nextLabs = [...p.labValues];
      if (extractedLabs && extractedLabs.length > 0) {
        extractedLabs.forEach((el, idx) => {
          const num = parseFloat(el.value) || 0;
          nextLabs.unshift({
            id: `lab-${Date.now()}-${idx}`,
            name: el.name,
            value: `${el.value} ${el.unit}`.trim(),
            numericValue: num,
            unit: el.unit,
            refRange: el.refRange,
            date: 'Dec 07',
            status: el.status === 'attention' ? 'attention' : 'normal',
            history: [{ date: 'Dec', value: num }],
          });
        });
      }

      return {
        ...p,
        syncedRecordsCount: p.syncedRecordsCount + 1,
        records: [
          {
            ...rec,
            id: `rec-${Date.now()}`,
            icon: meta.icon,
            iconTone: meta.tone,
          },
          ...p.records,
        ],
        labValues: nextLabs,
        timeline: [
          {
            id: `tl-${Date.now()}`,
            date: `${rec.date} · ${rec.category}`,
            type: rec.category,
            title: rec.title,
            tone: meta.tone,
          },
          ...p.timeline,
        ],
      };
    });
    showToast(`Added ${rec.title} to Vault`);
  }

  function handleAddFamilyMember(member: {
    fullName: string;
    relation: string;
    age: number;
    bloodGroup: string;
    elderlyCareMode: boolean;
  }) {
    const firstName = member.fullName.split(' ')[0];
    const initials = member.fullName
      .split(' ')
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    const id = `member-${Date.now()}`;

    const relLower = member.relation.toLowerCase();
    const inferredSex: 'Male' | 'Female' | 'Other' =
      /(mother|mom|daughter|sister|wife|aunt|grandmother|niece|female)/.test(relLower)
        ? 'Female'
        : /(father|dad|son|brother|husband|uncle|grandfather|nephew|male)/.test(relLower)
        ? 'Male'
        : 'Other';

    const newProfile: FamilyProfile = {
      ...INITIAL_PROFILES[0],
      id,
      firstName,
      fullName: member.fullName,
      relation: member.relation,
      initials: initials || 'FM',
      age: member.age,
      dob: '01 Jan 1995',
      sex: inferredSex,
      phone: '+91 98204 51290',
      phoneVerified: true,
      email: `${firstName.toLowerCase()}@aetherhealth.in`,
      city: 'Bengaluru, Karnataka',
      avatarUrl: undefined,
      abhaId: `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-1024`,
      bloodGroup: member.bloodGroup,
      bloodVerified: true,
      allergies: 'None known',
      allergyItems: [],
      clinicalFocus: 'Annual preventive health check-up',
      emergencyContact: {
        name: INITIAL_PROFILES[0].fullName,
        relation: 'Primary Account Holder',
        phone: '+91 98204 51290',
      },
      surgeries: 'None',
      elderlyCareMode: member.elderlyCareMode,
      statusNote: member.elderlyCareMode
        ? 'Elderly Care Mode · Daily check-in active'
        : `${member.relation} profile · Synced`,
      syncedRecordsCount: 1,
      syncedLabsCount: 1,
      records: [
        {
          id: `rec-${Date.now()}`,
          title: 'Initial Onboarding Health Summary',
          category: 'Blood reports',
          provider: 'AetherHealth Vault',
          date: 'Dec 07, 2026',
          summary: `Profile initialized for ${member.fullName}.`,
          icon: 'science',
          iconTone: 'primary',
          findings: [`Blood group: ${member.bloodGroup}`],
        },
      ],
      meals: [],
      symptoms: [],
      moods: [],
    };

    setProfiles((prev) => [...prev, newProfile]);
    setActiveProfileId(id);
    showToast(`Added ${member.fullName}`);
  }

  function handleToggleConsent(consentId: string) {
    updateActiveProfile((p) => ({
      ...p,
      consents: p.consents.map((c) =>
        c.id === consentId ? { ...c, active: !c.active } : c
      ),
    }));
  }

  function handleToggleDevice(deviceId: string) {
    updateActiveProfile((p) => ({
      ...p,
      devices: p.devices.map((d) =>
        d.id === deviceId ? { ...d, connected: !d.connected } : d
      ),
    }));
  }

  function handleAskAiWithPrompt(prompt: string) {
    setAiSeedPrompt(prompt);
    setActiveTab('ai');
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        void triggerHaptic('selection');
        setShowUserInfo(false);
        setActiveTab(tab);
      }}
      profiles={profiles}
      activeProfile={activeProfile}
      onSwitchProfile={(id) => {
        void triggerHaptic('light');
        setActiveProfileId(id);
        const found = profiles.find((p) => p.id === id);
        if (found) showToast(`Switched to ${found.firstName}`);
      }}
      unreadNotifications={unreadCount}
      onOpenSearch={() => setModalState({ type: 'search' })}
      onOpenNotifications={() => setModalState({ type: 'notifications' })}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
      hideMobileHeader={activeTab === 'profile' && showUserInfo}
    >
      {activeTab === 'home' && (
        <HomeView
          profile={activeProfile}
          onNavigate={setActiveTab}
          onToggleMedication={handleToggleMedication}
          onAddWater={handleAddWater}
          onOpenModal={(type, payload) => setModalState({ type, payload })}
          onAskAiWithPrompt={handleAskAiWithPrompt}
        />
      )}

      {activeTab === 'my-health' && (
        <MyHealthView
          profile={activeProfile}
          onOpenModal={(type, payload) => setModalState({ type, payload })}
        />
      )}

      {activeTab === 'daily' && (
        <DailyHealthView
          profile={activeProfile}
          onAddWater={handleAddWater}
          onDeleteMeal={handleDeleteMeal}
          onOpenModal={(type) => setModalState({ type })}
        />
      )}

      {activeTab === 'profile' && !showUserInfo && (
        <ProfileView
          profiles={profiles}
          activeProfile={activeProfile}
          onSwitchProfile={(id) => {
            setActiveProfileId(id);
            const found = profiles.find((p) => p.id === id);
            if (found) showToast(`Switched to ${found.firstName}`);
          }}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onAskAiWithPrompt={handleAskAiWithPrompt}
          onOpenUserInfo={() => {
            void triggerHaptic('selection');
            setShowUserInfo(true);
          }}
          onOpenModal={(type) => setModalState({ type })}
        />
      )}

      {activeTab === 'profile' && showUserInfo && (
        <UserInfoView
          profile={activeProfile}
          onBack={() => {
            void triggerHaptic('selection');
            setShowUserInfo(false);
          }}
          onSave={(updates) => {
            updateActiveProfile((p) => ({ ...p, ...updates }));
            showToast('User information saved');
          }}
        />
      )}

      {activeTab === 'ai' && (
        <AiAssistantView
          profile={activeProfile}
          seedPrompt={aiSeedPrompt}
          onClearSeedPrompt={() => setAiSeedPrompt(null)}
          onOpenEmergencyId={() => setModalState({ type: 'emergency-id' })}
          onShowToast={showToast}
        />
      )}

      <HealthModals
        modal={modalState.type}
        payload={modalState.payload}
        onClose={() => setModalState({ type: null })}
        profile={activeProfile}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onNavigate={setActiveTab}
        onToggleMedication={handleToggleMedication}
        onAddMedication={handleAddMedication}
        onAddAppointment={handleAddAppointment}
        onAddSymptom={handleAddSymptom}
        onAddMeal={handleAddMeal}
        onAddWorkout={handleAddWorkout}
        onAddMood={handleAddMood}
        onAddRecord={handleAddRecord}
        onUpdateProfile={(updates) => {
          updateActiveProfile((p) => ({ ...p, ...updates }));
          showToast('Profile updated');
        }}
        onAddFamilyMember={handleAddFamilyMember}
        onToggleConsent={handleToggleConsent}
        onToggleDevice={handleToggleDevice}
        onAskAiWithPrompt={handleAskAiWithPrompt}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-toast-safe lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-light-secondary text-light-on-secondary px-4 py-2 font-label text-label-md shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
