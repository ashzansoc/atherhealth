import { useState } from 'react';
import type { FamilyProfile, RecordCategory } from '../types/health';
import { BrandMark } from './BrandMark';

interface MyHealthViewProps {
  profile: FamilyProfile;
  onOpenModal: (
    modal: 'upload-report' | 'emergency-id' | 'compare-labs' | 'record-detail' | 'timeline',
    payload?: string
  ) => void;
}

const CATEGORIES: RecordCategory[] = ['All', 'Blood reports', 'Prescriptions', 'Radiology'];

export function MyHealthView({ profile, onOpenModal }: MyHealthViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<RecordCategory>('All');
  const [showAllRecords, setShowAllRecords] = useState(false);

  const filteredRecords =
    selectedCategory === 'All'
      ? profile.records
      : profile.records.filter((r) => r.category === selectedCategory);

  const visibleRecords = showAllRecords ? filteredRecords : filteredRecords.slice(0, 6);

  const toneClasses: Record<'primary' | 'info' | 'attention', string> = {
    primary:
      'bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container',
    info: 'bg-status-info-container text-status-info',
    attention: 'bg-status-attention-container text-status-attention',
  };

  return (
    <>
      {/* Page Title & Upload CTA */}
      <section
        aria-label="My Health header"
        className="px-4 sm:px-6 lg:px-8 pt-gutter-sm pb-gutter-md flex items-end justify-between gap-gutter-sm"
      >
        <div>
          <p className="font-label text-label-md text-light-on-primary-container dark:text-dark-primary">
            Unified Medical Vault
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            My Health
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onOpenModal('upload-report')}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm min-h-[44px] font-label text-label-md shrink-0 hover:opacity-90 transition-opacity"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            upload_file
          </span>
          <span>Upload</span>
        </button>
      </section>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Medical Profile Summary & Emergency ID Card */}
          <section aria-label="Medical summary and emergency ID" className="flex flex-col gap-gutter-sm">
            <article className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <div className="flex items-center gap-1.5">
                    <BrandMark variant="white" alt="AetherHealth mark" className="w-4 h-4" />
                    <span className="font-label text-label-sm text-dark-primary">Medical Profile</span>
                  </div>
                  <h2 className="font-headline text-title-lg text-light-on-secondary">
                    {profile.fullName} · {profile.age} yrs
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('emergency-id')}
                  className="inline-flex items-center gap-1 rounded-full bg-vital-lime text-botanical-green px-gutter-md py-2 min-h-[44px] font-label text-label-sm font-semibold shrink-0 hover:opacity-90 transition-opacity"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    qr_code_2
                  </span>
                  <span>Emergency ID</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs border-t border-dark-outline-variant">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-primary">Blood group</span>
                  <span className="font-mono text-mono-md text-light-on-secondary">
                    {profile.bloodGroup} {profile.bloodVerified ? '(Verified)' : '(Unverified)'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-primary">Allergies</span>
                  <span className="font-body text-body-md text-light-on-secondary font-medium truncate">
                    {profile.allergies}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-primary">Surgeries</span>
                  <span className="font-body text-body-md text-light-on-secondary font-medium truncate">
                    {profile.surgeries}
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* Category Filter Chips */}
          <section
            aria-label="Record categories"
            className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1"
          >
            {CATEGORIES.map((category) => {
              const pressed = selectedCategory === category;
              const label =
                category === 'All' ? `All (${profile.syncedRecordsCount})` : category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-gutter-md py-2 min-h-[44px] font-label text-label-md shrink-0 whitespace-nowrap transition-colors ${
                    pressed
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </section>

          {/* Structured Laboratory Results */}
          <section aria-label="Latest laboratory results" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Latest Lab Values
              </h2>
              <button
                type="button"
                onClick={() => onOpenModal('compare-labs')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Compare reports
              </button>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              {profile.labValues.map((lab, idx) => {
                const isLast = idx === profile.labValues.length - 1;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => onOpenModal('compare-labs', lab.id)}
                    className={`w-full text-left flex items-center justify-between gap-gutter-sm py-gutter-xs hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40 rounded-lg px-1 transition-colors ${
                      !isLast
                        ? 'border-b border-light-outline-variant dark:border-dark-outline-variant'
                        : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {lab.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Ref: {lab.refRange} · {lab.date}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {lab.value}
                      </span>
                      {lab.status === 'attention' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-status-attention-container text-status-attention px-gutter-sm py-0.5 font-label text-label-sm">
                          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                            schedule
                          </span>
                          <span>Below range</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-status-normal-container text-status-normal px-gutter-sm py-0.5 font-label text-label-sm">
                          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                            check_circle
                          </span>
                          <span>Normal</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </article>
          </section>
        </div>

        {/* Right Column: Document Vault & Timeline */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Document Vault */}
          <section aria-label="Document vault" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Recent Records
              </h2>
              <button
                type="button"
                onClick={() => setShowAllRecords((prev) => !prev)}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                {showAllRecords ? 'Show recent' : `See all (${profile.syncedRecordsCount})`}
              </button>
            </div>

            {visibleRecords.length === 0 ? (
              <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No records in {selectedCategory} yet.
                </p>
              </div>
            ) : (
              visibleRecords.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onOpenModal('record-detail', rec.id)}
                  className="w-full text-left rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        toneClasses[rec.iconTone]
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {rec.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {rec.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {rec.provider} · {rec.date}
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
              ))
            )}
          </section>

          {/* Medical Timeline Preview */}
          <section aria-label="Medical timeline" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Medical Timeline
              </h2>
              <button
                type="button"
                onClick={() => onOpenModal('timeline')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                Full timeline
              </button>
            </div>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              {profile.timeline.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-start gap-gutter-md">
                  <span
                    className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                      item.tone === 'primary'
                        ? 'bg-light-primary'
                        : item.tone === 'info'
                        ? 'bg-status-info'
                        : 'bg-status-attention'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.date}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-medium">
                      {item.title}
                    </p>
                  </div>
                </div>
              ))}
            </article>
          </section>
        </div>
      </main>
    </>
  );
}
