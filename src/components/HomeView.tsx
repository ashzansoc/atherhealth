import type { FamilyProfile, TabId } from '../types/health';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';

interface HomeViewProps {
  profile: FamilyProfile;
  onNavigate: (tab: TabId) => void;
  onToggleMedication: (medId: string) => void;
  onAddWater: (liters: number) => void;
  onOpenModal: (
    modal:
      | 'upload-report'
      | 'add-prescription'
      | 'book-visit'
      | 'log-symptoms'
      | 'log-meal'
      | 'medications'
      | 'schedule'
      | 'appointment',
    payload?: string
  ) => void;
  onAskAiWithPrompt: (prompt: string) => void;
}

export function HomeView({
  profile,
  onNavigate,
  onToggleMedication,
  onAddWater,
  onOpenModal,
  onAskAiWithPrompt,
}: HomeViewProps) {
  const activeMedsCount = profile.medications.length;
  const takenMedsCount = profile.medications.filter((m) => m.taken).length;
  const nextAppointment = profile.appointments[0];
  const nextPendingMed =
    profile.medications.find((m) => !m.taken) ?? profile.medications[0];
  const attentionLab = profile.labValues.find((l) => l.status !== 'normal');
  const attentionCount = profile.labValues.filter((l) => l.status !== 'normal').length;
  const stepsPct = Math.min(
    100,
    Math.round((profile.stepsToday / profile.stepsGoal) * 100)
  );
  const currentStats = profile.timeframeStats.Day;
  const primaryWorkout = profile.workouts[0];

  const greetingHour = new Date().getHours();
  const greetingPrefix =
    greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      {/* Editorial Greeting */}
      <section
        aria-label="Greeting"
        className="px-4 sm:px-6 lg:px-8 pt-gutter-sm pb-gutter-lg text-center lg:text-left flex flex-col items-center lg:items-start gap-gutter-xs"
      >
        <p className="font-label text-label-lg text-light-on-primary-container dark:text-dark-primary">
          {greetingPrefix}, {profile.firstName}
        </p>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance max-w-sm lg:max-w-none">
          Your health, unified today.
        </h1>
      </section>

      {/* Main Content Grid */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Health Overview Summary Card */}
          <section aria-label="Health overview">
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-gutter-xs">
                    <BrandMark variant="dark" alt="AetherHealth mark" className="w-5 h-5" />
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Health Overview
                    </h2>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {profile.syncSource} · Synced {profile.syncTime}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('my-health')}
                  aria-label="Open full health overview"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary hover:opacity-90 transition-opacity shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    north_east
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onNavigate('my-health')}
                  className="flex flex-col gap-1 text-left group"
                >
                  <span className="font-label text-label-sm text-teal-accent dark:text-dark-primary">
                    Records
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {attentionCount}
                    </span>
                    <span className="font-body text-body-sm text-status-attention dark:text-amber-400 truncate">
                      {attentionLab ? 'Vit D' : 'All ok'}
                    </span>
                  </div>
                </button>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    Medications
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenModal('medications')}
                    className="inline-flex items-center justify-center rounded-full bg-light-secondary dark:bg-dark-surface-container-high text-light-on-secondary px-gutter-md py-1 font-label text-label-sm w-fit whitespace-nowrap hover:opacity-90 transition-opacity"
                  >
                    <span>{activeMedsCount} Active</span>
                  </button>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-status-attention dark:text-amber-400">
                    Appointments
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      nextAppointment
                        ? onOpenModal('appointment', nextAppointment.id)
                        : onOpenModal('book-visit')
                    }
                    className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-md py-1 font-label text-label-sm w-fit whitespace-nowrap hover:opacity-90 transition-opacity"
                  >
                    <span>{nextAppointment ? nextAppointment.shortDate : 'Book'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-gutter-xs">
                <div className="w-full h-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-spectrum-blue via-spectrum-green to-spectrum-amber transition-all duration-300"
                    style={{ width: `${profile.profileCompleteness}%` }}
                  />
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Unified Profile
                  </strong>{' '}
                  · {profile.syncedRecordsCount} records synced across {profile.syncedLabsCount}{' '}
                  labs
                </p>
              </div>
            </article>
          </section>

          {/* Today's Vitals Split Cards */}
          <section aria-label="Today's vitals" className="grid grid-cols-2 gap-gutter-sm items-stretch">
            {/* Dark Botanical Green Vital Card */}
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-lg flex flex-col justify-between gap-gutter-md h-full text-left hover:opacity-95 transition-opacity"
            >
              <div className="flex items-center justify-between gap-gutter-xs w-full">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-spectrum-rose text-light-on-primary">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    favorite
                  </span>
                </span>
                <span className="inline-flex items-center rounded-full bg-vital-lime text-botanical-green px-gutter-sm py-0.5 font-label text-label-sm font-semibold">
                  {profile.heartRateStatus}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-dark-primary">Heart rate</span>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-display-lg-mobile text-light-on-secondary tabular-nums">
                    {profile.heartRate}
                  </span>
                  <span className="font-body text-body-sm text-dark-primary">bpm</span>
                </div>
              </div>
            </button>

            {/* Light Crisp Vital Card */}
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full text-left hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="flex items-center justify-between gap-gutter-xs w-full">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    directions_walk
                  </span>
                </span>
                <span className="inline-flex items-center rounded-full bg-vital-lime text-botanical-green px-gutter-sm py-0.5 font-label text-label-sm font-semibold tabular-nums">
                  {stepsPct}%
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Steps today
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {profile.stepsToday.toLocaleString()}
                  </span>
                </div>
              </div>
            </button>
          </section>

          {/* Compact Daily Metrics Strip */}
          <section aria-label="Daily wellness metrics" className="grid grid-cols-4 gap-1.5 sm:gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-1.5 py-2.5 sm:p-gutter-sm min-h-[76px] flex flex-col items-center justify-center text-center gap-1 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md"
                aria-hidden="true"
              >
                dark_mode
              </span>
              <span className="font-mono text-xs sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                {currentStats.sleepText}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sleep
              </span>
            </button>
            <button
              type="button"
              onClick={() => onAddWater(0.25)}
              title="Tap to add 250 ml water"
              className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-1.5 py-2.5 sm:p-gutter-sm min-h-[76px] flex flex-col items-center justify-center text-center gap-1 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md"
                aria-hidden="true"
              >
                water_drop
              </span>
              <span className="font-mono text-xs sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                {profile.waterLiters.toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1')} L
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Water
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('medications')}
              className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-1.5 py-2.5 sm:p-gutter-sm min-h-[76px] flex flex-col items-center justify-center text-center gap-1 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md"
                aria-hidden="true"
              >
                medication
              </span>
              <span className="font-mono text-xs sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                {takenMedsCount}/{activeMedsCount}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Meds
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('daily')}
              className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-1.5 py-2.5 sm:p-gutter-sm min-h-[76px] flex flex-col items-center justify-center text-center gap-1 hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md"
                aria-hidden="true"
              >
                directions_run
              </span>
              <span className="font-mono text-xs sm:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                {primaryWorkout ? `${primaryWorkout.durationMin}m` : '0m'}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Walk
              </span>
            </button>
          </section>

          {/* AI Health Insights Card */}
          <section aria-label="AI health insights">
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg"
                    aria-hidden="true"
                  >
                    auto_awesome
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      AI Health Insights
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {profile.aiInsightTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAskAiWithPrompt(
                      `Please analyze my latest insight: "${profile.aiInsightBody}" and suggest practical next steps.`
                    )
                  }
                  aria-label="Explore AI insights"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary dark:bg-dark-primary text-light-on-secondary dark:text-dark-on-primary hover:opacity-90 transition-opacity shrink-0"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    north_east
                  </span>
                </button>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {profile.aiInsightBody}
              </p>
            </article>
          </section>
        </div>

        {/* Right / Action & Schedule Column */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Quick Actions */}
          <section aria-label="Quick actions" className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Quick Actions
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-3 gap-gutter-sm">
              <button
                type="button"
                onClick={() => onOpenModal('upload-report')}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-3 sm:p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change text-left min-h-[92px] sm:min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload_file
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Upload Report
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('add-prescription')}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change text-left min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-status-info-container text-status-info flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    prescriptions
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Add Prescription
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('book-visit')}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change text-left min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-status-attention-container text-status-attention flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    calendar_add_on
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Book Visit
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('log-symptoms')}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change text-left min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    healing
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Log Symptoms
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('log-meal')}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change text-left min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    restaurant
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Log Food
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="rounded-lg bg-light-primary-container dark:bg-dark-primary-container border border-light-primary dark:border-dark-primary p-gutter-md flex flex-col items-start justify-between gap-gutter-md hover:opacity-95 transition-opacity duration-state-change text-left min-h-[96px]"
              >
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    auto_awesome
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-primary-container dark:text-dark-on-primary-container font-semibold">
                  Ask AI
                </span>
              </button>
            </div>
          </section>

          {/* Medication Reminder & Upcoming Appointment */}
          <section aria-label="Today's schedule" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Today’s Schedule
              </h2>
              <button
                type="button"
                onClick={() => onOpenModal('schedule')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                See all
              </button>
            </div>

            {nextPendingMed && (
              <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      pill
                    </span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {nextPendingMed.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {nextPendingMed.timing} ·{' '}
                      <span className="font-mono text-mono-sm tabular-nums">
                        {nextPendingMed.time}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMedication(nextPendingMed.id)}
                  className={`rounded-full px-gutter-md py-2 min-h-[44px] font-label text-label-md shrink-0 transition-colors ${
                    nextPendingMed.taken
                      ? 'bg-status-normal-container text-status-normal'
                      : 'bg-light-primary text-light-on-primary hover:opacity-90'
                  }`}
                >
                  {nextPendingMed.taken ? 'Taken' : 'Take'}
                </button>
              </article>
            )}

            {nextAppointment && (
              <button
                type="button"
                onClick={() => onOpenModal('appointment', nextAppointment.id)}
                className="w-full text-left rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-light-primary-container border border-light-outline-variant shrink-0">
                    <Avatar
                      src={nextAppointment.avatarUrl}
                      alt={nextAppointment.doctorName}
                      initials={nextAppointment.doctorName
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {nextAppointment.doctorName}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {nextAppointment.clinic} · {nextAppointment.dateLabel}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container px-gutter-sm py-1 font-label text-label-sm shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald" aria-hidden="true" />
                  <span>{nextAppointment.shortDate}</span>
                </span>
              </button>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
