import type { FamilyProfile } from '../types/health';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';

interface ProfileViewProps {
  profiles: FamilyProfile[];
  activeProfile: FamilyProfile;
  onSwitchProfile: (id: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAskAiWithPrompt: (prompt: string) => void;
  onOpenModal: (
    modal:
      | 'edit-profile'
      | 'add-member'
      | 'insurance'
      | 'consents'
      | 'devices'
      | 'export-audit'
  ) => void;
}

export function ProfileView({
  profiles,
  activeProfile,
  onSwitchProfile,
  darkMode,
  onToggleDarkMode,
  onAskAiWithPrompt,
  onOpenModal,
}: ProfileViewProps) {
  const familyMembers = profiles.filter((p) => p.id !== activeProfile.id);

  return (
    <>
      {/* Page Title */}
      <section
        aria-label="Profile header"
        className="px-4 sm:px-6 lg:px-8 pt-gutter-sm pb-gutter-md flex items-end justify-between gap-gutter-sm"
      >
        <div>
          <p className="font-label text-label-md text-light-on-primary-container dark:text-dark-primary">
            Account, Family &amp; Privacy
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2 min-h-[44px] font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {darkMode ? 'light_mode' : 'dark_mode'}
          </span>
          <span>{darkMode ? 'Light' : 'Dark'}</span>
        </button>
      </section>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Patient Identity Card */}
          <section aria-label="Patient identity">
            <article className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-vital-lime shrink-0">
                  <Avatar
                    src={activeProfile.avatarUrl}
                    alt={activeProfile.fullName}
                    initials={activeProfile.initials}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <BrandMark variant="white" alt="AetherHealth mark" className="w-4 h-4" />
                    <h2 className="font-headline text-title-lg text-light-on-secondary truncate">
                      {activeProfile.fullName}
                    </h2>
                  </div>
                  <p className="font-mono text-mono-sm text-dark-primary truncate">
                    ABHA: {activeProfile.abhaId}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    {activeProfile.heightCm} cm · {activeProfile.weightKg} kg ·{' '}
                    {activeProfile.bloodGroup}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal('edit-profile')}
                aria-label="Edit profile"
                className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit
                </span>
              </button>
            </article>
          </section>

          {/* Family Health Management */}
          <section aria-label="Family health management" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Family Profiles
              </h2>
              <button
                type="button"
                onClick={() => onOpenModal('add-member')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                + Add member
              </button>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              {familyMembers.map((member, idx) => {
                const isLast = idx === familyMembers.length - 1;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => onSwitchProfile(member.id)}
                    className={`w-full text-left flex items-center justify-between gap-gutter-sm py-gutter-xs hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/40 rounded-lg px-1 transition-colors ${
                      !isLast
                        ? 'border-b border-light-outline-variant dark:border-dark-outline-variant'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-md font-semibold shrink-0 ${
                          member.elderlyCareMode
                            ? 'bg-status-attention-container text-status-attention'
                            : 'bg-status-info-container text-status-info'
                        }`}
                      >
                        {member.initials}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {member.fullName} · {member.relation}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {member.statusNote}
                        </p>
                      </div>
                    </div>
                    {member.elderlyCareMode ? (
                      <span className="inline-flex items-center rounded-full bg-vital-lime text-botanical-green px-gutter-sm py-0.5 font-label text-label-sm font-semibold shrink-0">
                        Caregiver
                      </span>
                    ) : (
                      <span
                        className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    )}
                  </button>
                );
              })}
            </article>
          </section>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          {/* Health Insurance Management */}
          <section aria-label="Health insurance" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Health Insurance
              </h2>
              <button
                type="button"
                onClick={() =>
                  onAskAiWithPrompt(
                    `Summarize my ${activeProfile.insurance.planName} policy (${activeProfile.insurance.coverAmount} cover, expires ${activeProfile.insurance.expiry}) and what preventive checkups are typically covered.`
                  )
                }
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Ask AI about policy
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenModal('insurance')}
              className="w-full text-left rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shield
                  </span>
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {activeProfile.insurance.planName}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    Cover: {activeProfile.insurance.coverAmount} · Exp:{' '}
                    {activeProfile.insurance.expiry}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-status-normal-container text-status-normal px-gutter-sm py-0.5 font-label text-label-sm shrink-0">
                {activeProfile.insurance.status}
              </span>
            </button>
          </section>

          {/* Privacy, Consent & Devices */}
          <section aria-label="Privacy and connected devices" className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Privacy &amp; Integrations
            </h2>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => onOpenModal('consents')}
                className="w-full text-left flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40 rounded-lg px-1 transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg shrink-0"
                    aria-hidden="true"
                  >
                    verified_user
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Doctor Access &amp; Consent
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {activeProfile.consents.filter((c) => c.active).length} active ·{' '}
                      {activeProfile.consents[0]?.doctorName ?? 'Manage access'}
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('devices')}
                className="w-full text-left flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40 rounded-lg px-1 transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg shrink-0"
                    aria-hidden="true"
                  >
                    watch
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Connected Devices
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {activeProfile.devices.length > 0
                        ? activeProfile.devices.map((d) => d.name).join(' & ')
                        : 'Pair wearable or BP monitor'}
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('export-audit')}
                className="w-full text-left flex items-center justify-between gap-gutter-sm py-gutter-xs hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40 rounded-lg px-1 transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg shrink-0"
                    aria-hidden="true"
                  >
                    download
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Data Export &amp; Audit Log
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      View access history or download records
                    </p>
                  </div>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>
            </article>
          </section>
        </div>
      </main>
    </>
  );
}
