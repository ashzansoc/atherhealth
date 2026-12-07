import { useState } from 'react';
import type { FamilyProfile, TimeframeId } from '../types/health';

interface DailyHealthViewProps {
  profile: FamilyProfile;
  onAddWater: (liters: number) => void;
  onDeleteMeal: (mealId: string) => void;
  onOpenModal: (modal: 'log-meal' | 'log-symptoms' | 'mood-checkin' | 'log-workout') => void;
}

const TIMEFRAMES: TimeframeId[] = ['Day', 'Week', 'Month'];

export function DailyHealthView({
  profile,
  onAddWater,
  onDeleteMeal,
  onOpenModal,
}: DailyHealthViewProps) {
  const [timeframe, setTimeframe] = useState<TimeframeId>('Day');
  const [showMealList, setShowMealList] = useState(false);

  const stats = profile.timeframeStats[timeframe];

  const totalCalories = profile.meals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = profile.meals.reduce((sum, m) => sum + m.protein, 0);
  const totalCarbs = profile.meals.reduce((sum, m) => sum + m.carbs, 0);
  const totalFat = profile.meals.reduce((sum, m) => sum + m.fat, 0);
  const totalFiber = profile.meals.reduce((sum, m) => sum + m.fiber, 0);
  const kcalRemaining = Math.max(0, profile.calorieGoal - totalCalories);
  const kcalPct = Math.min(100, Math.round((totalCalories / profile.calorieGoal) * 100));

  const latestSymptom = profile.symptoms[0];
  const latestMood = profile.moods[0];

  // Build crisp SVG sparkline for heart rate series
  const hrSeries = stats.heartRateSeries;
  const minHr = Math.min(...hrSeries) - 2;
  const maxHr = Math.max(...hrSeries) + 2;
  const sparkPoints = hrSeries
    .map((val, idx) => {
      const x = (idx / Math.max(1, hrSeries.length - 1)) * 180;
      const y = 36 - ((val - minHr) / Math.max(1, maxHr - minHr)) * 28;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <>
      {/* Page Title & Timeframe Switcher */}
      <section
        aria-label="Daily Health header"
        className="px-4 sm:px-6 lg:px-8 pt-gutter-sm pb-gutter-md flex items-end justify-between gap-gutter-sm flex-wrap"
      >
        <div>
          <p className="font-label text-label-md text-light-on-primary-container dark:text-dark-primary">
            {profile.syncSource} · Synced
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Daily Health
          </h1>
        </div>
        <div
          role="tablist"
          aria-label="Timeframe"
          className="inline-flex rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-0.5"
        >
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf;
            return (
              <button
                key={tf}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTimeframe(tf)}
                className={`rounded-full px-gutter-md py-1.5 min-h-[40px] font-label text-label-sm transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tf}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Wearable Vitals Summary */}
          <section aria-label="Wearable vitals" className="grid grid-cols-3 gap-gutter-sm">
            <article className="rounded-xl bg-light-secondary dark:bg-dark-surface-container-low text-light-on-secondary p-gutter-md flex flex-col gap-1">
              <span className="font-body text-body-sm text-dark-primary">Resting HR</span>
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-mono-lg text-light-on-secondary tabular-nums">
                  {stats.restingHr}
                </span>
                <span className="font-body text-body-sm text-dark-primary">bpm</span>
              </div>
            </article>
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                HRV
              </span>
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {stats.hrv}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ms
                </span>
              </div>
            </article>
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                SpO2
              </span>
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {stats.spo2}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  %
                </span>
              </div>
            </article>
          </section>

          {/* Compact HR Trend Strip when Week or Month selected, or interactive trend preview */}
          <section aria-label="Heart rate trend">
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
              <div>
                <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                  {timeframe} Recovery Trend
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Avg {stats.stepsAvg.toLocaleString()} steps · Resting HR {stats.restingHr} bpm
                </p>
              </div>
              <svg
                viewBox="0 0 180 40"
                className="w-32 h-9 shrink-0 overflow-visible"
                aria-label="Resting heart rate trend chart"
              >
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
              </svg>
            </article>
          </section>

          {/* Nutrition & Food Diary */}
          <section aria-label="Nutrition tracker">
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Nutrition Diary
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Photo, voice, or search logging
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('log-meal')}
                  className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-2 min-h-[44px] font-label text-label-sm hover:opacity-90 transition-opacity shrink-0"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>Log meal</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {totalCalories.toLocaleString()}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      / {profile.calorieGoal.toLocaleString()} kcal
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                    {kcalRemaining.toLocaleString()} kcal left
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                    style={{ width: `${kcalPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Protein
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {totalProtein}g
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Carbs
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {totalCarbs}g
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Fat
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {totalFat}g
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Fiber
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {totalFiber}g
                  </span>
                </div>
              </div>

              {/* Logged Meals Toggle */}
              <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setShowMealList((prev) => !prev)}
                  className="w-full flex items-center justify-between font-label text-label-md text-light-primary dark:text-dark-primary py-1"
                >
                  <span>Today’s Meals ({profile.meals.length})</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showMealList ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {showMealList && (
                  <div className="mt-2 flex flex-col gap-2">
                    {profile.meals.map((meal) => (
                      <div
                        key={meal.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {meal.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {meal.mealType} · {meal.time} · {meal.calories} kcal · P {meal.protein}g
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteMeal(meal.id)}
                          aria-label={`Remove ${meal.name}`}
                          className="w-11 h-11 flex items-center justify-center text-light-on-surface-variant hover:text-status-critical shrink-0 rounded-full"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          {/* Hydration & Sleep Split */}
          <section aria-label="Hydration and sleep" className="grid grid-cols-2 gap-gutter-sm items-stretch">
            {/* Hydration */}
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Hydration
                </span>
                <span className="material-symbols-outlined text-status-info text-title-md" aria-hidden="true">
                  water_drop
                </span>
              </div>
              <div>
                <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {profile.waterLiters.toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1')}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {' '}
                  / {profile.waterGoalLiters} L
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAddWater(0.25)}
                className="w-full rounded-full bg-status-info-container text-status-info py-2 min-h-[44px] font-label text-label-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.98]"
              >
                + 250 ml
              </button>
            </article>

            {/* Sleep */}
            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Sleep
                </span>
                <span
                  className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md"
                  aria-hidden="true"
                >
                  dark_mode
                </span>
              </div>
              <div>
                <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {stats.sleepText}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Deep {stats.sleepDeep} · REM {stats.sleepRem}
                </p>
              </div>
              <span className="inline-flex items-center justify-center rounded-full bg-vital-lime text-botanical-green py-1.5 font-label text-label-sm font-semibold">
                {stats.sleepConsistency}% Consistency
              </span>
            </article>
          </section>

          {/* Exercise, Symptom Journal & Mood */}
          <section aria-label="Activity, symptoms, and mood" className="flex flex-col gap-gutter-sm">
            {profile.workouts.map((wk) => (
              <article
                key={wk.id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {wk.icon}
                    </span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {wk.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {wk.durationMin} min{wk.distanceKm ? ` · ${wk.distanceKm} km` : ''} ·{' '}
                      {wk.caloriesBurned} kcal
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0">
                  {wk.time}
                </span>
              </article>
            ))}

            <button
              type="button"
              onClick={() => onOpenModal('log-workout')}
              className="rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant py-2.5 font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-lowest/70 transition-colors"
            >
              + Log workout or activity
            </button>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-status-critical-container text-status-critical flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    healing
                  </span>
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Symptom Journal
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {latestSymptom
                      ? `${latestSymptom.symptom} (${latestSymptom.severity}/10)`
                      : 'Voice or quick severity log'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal('log-symptoms')}
                className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-gutter-md py-2 min-h-[44px] font-label text-label-sm shrink-0 hover:bg-light-surface-container-high transition-colors"
              >
                Log
              </button>
            </article>

            <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-full bg-status-attention-container text-status-attention flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    lock
                  </span>
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Private Mood &amp; Stress
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {latestMood
                      ? `${latestMood.mood} · Stress ${latestMood.stressLevel}/10`
                      : 'Separately encrypted · Personal only'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal('mood-checkin')}
                className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-gutter-md py-2 min-h-[44px] font-label text-label-sm shrink-0 hover:bg-light-surface-container-high transition-colors"
              >
                Check in
              </button>
            </article>
          </section>
        </div>
      </main>
    </>
  );
}
