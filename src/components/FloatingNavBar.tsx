import { memo } from 'react';
import { LayoutGroup, motion, MotionConfig } from 'motion/react';
import type { TabId } from '../types/health';

/**
 * LOCKED NAVIGATION BAR COMPONENT
 * Do NOT modify the navigation items, layout geometry, floating AI orb placement,
 * frosted glass styling, or spring animations when adding new screens or updating
 * other page designs, unless the user explicitly asks to change the navigation bar.
 */

export const LOCKED_PRIMARY_NAV_ITEMS: ReadonlyArray<{
  id: Exclude<TabId, 'ai'>;
  label: string;
  icon: string;
}> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'my-health', label: 'My Health', icon: 'folder_shared' },
  { id: 'daily', label: 'Daily', icon: 'vital_signs' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

interface FloatingNavBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export const DesktopNavBar = memo(function DesktopNavBar({
  activeTab,
  onSelectTab,
}: FloatingNavBarProps) {
  return (
    <nav aria-label="Desktop navigation" className="hidden lg:flex items-center gap-6">
      {LOCKED_PRIMARY_NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              isActive
                ? 'bg-light-secondary text-light-on-secondary dark:bg-dark-primary dark:text-dark-on-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-lowest/70 dark:hover:bg-dark-surface-container'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-md"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => onSelectTab('ai')}
        aria-current={activeTab === 'ai' ? 'page' : undefined}
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
          activeTab === 'ai'
            ? 'bg-gradient-to-tr from-spectrum-blue via-spectrum-violet to-spectrum-rose text-light-on-primary shadow-sm'
            : 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container hover:opacity-90'
        }`}
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          auto_awesome
        </span>
        <span>AI Assistant</span>
      </button>
    </nav>
  );
});

export const FloatingBottomNav = memo(function FloatingBottomNav({
  activeTab,
  onSelectTab,
}: FloatingNavBarProps) {
  const isAiActive = activeTab === 'ai';

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="aether-locked-floating-nav">
        <nav
          aria-label="Primary navigation"
          className="lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-0 z-40 px-3 sm:px-6 pointer-events-none select-none"
        >
          <div className="max-w-lg mx-auto flex items-center gap-2.5 pointer-events-auto">
            {/* Detached Left Floating AI Orb */}
            <div className="animate-orb-float shrink-0">
              <motion.button
                type="button"
                onClick={() => onSelectTab('ai')}
                aria-label="AI Assistant"
                aria-current={isAiActive ? 'page' : undefined}
                whileTap={{ scale: 0.92 }}
                animate={{ scale: isAiActive ? 1.04 : 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`relative w-[62px] h-[62px] rounded-full p-[5px] flex items-center justify-center bg-[#18181D]/88 dark:bg-[#0F1D28]/90 backdrop-blur-2xl border shadow-[0_14px_30px_rgba(15,23,42,0.36),inset_0_1px_0_rgba(255,255,255,0.18)] ${
                  isAiActive
                    ? 'border-white/75 ring-2 ring-spectrum-rose/50'
                    : 'border-white/15'
                }`}
              >
                <span className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-[#3B82F6] via-[#8B5CF6] to-[#FB7185] shadow-[inset_0_2px_6px_rgba(255,255,255,0.35)]">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-6 h-6 text-white drop-shadow-sm"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="4.5" r="1.35" />
                    <circle cx="12" cy="8.2" r="1.5" />
                    <circle cx="12" cy="12" r="1.65" />
                    <circle cx="12" cy="15.8" r="1.5" />
                    <circle cx="12" cy="19.5" r="1.35" />
                    <circle cx="4.5" cy="12" r="1.35" />
                    <circle cx="8.2" cy="12" r="1.5" />
                    <circle cx="15.8" cy="12" r="1.5" />
                    <circle cx="19.5" cy="12" r="1.35" />
                    <circle cx="9.2" cy="9.2" r="1.15" />
                    <circle cx="14.8" cy="9.2" r="1.15" />
                    <circle cx="9.2" cy="14.8" r="1.15" />
                    <circle cx="14.8" cy="14.8" r="1.15" />
                  </svg>
                </span>
              </motion.button>
            </div>

            {/* Right Floating Frosted Glass Pill Dock */}
            <div className="flex-1 min-w-0 h-[62px] rounded-full bg-[#18181D]/88 dark:bg-[#0F1D28]/90 backdrop-blur-2xl border border-white/15 shadow-[0_14px_34px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.16)] p-1.5 flex items-center">
              <ul className="grid grid-cols-4 items-center w-full">
                {LOCKED_PRIMARY_NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id} className="relative">
                      <button
                        type="button"
                        onClick={() => onSelectTab(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative w-full h-[50px] rounded-full flex flex-col items-center justify-center gap-0.5 px-1 transition-colors duration-150 ${
                          isActive ? 'text-white' : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="aether-nav-active-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 430,
                              damping: 32,
                              mass: 0.75,
                            }}
                            className="absolute inset-0 rounded-full bg-white/18 backdrop-blur-md border border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                            aria-hidden="true"
                          />
                        )}
                        <motion.span
                          animate={{
                            scale: isActive ? 1.08 : 1,
                            y: isActive ? -0.5 : 0,
                          }}
                          transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                          className={`relative z-10 material-symbols-outlined text-[21px] ${
                            isActive
                              ? 'text-[#FB7185] drop-shadow-[0_1px_6px_rgba(251,113,133,0.45)]'
                              : ''
                          }`}
                          style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </motion.span>
                        <span
                          className={`relative z-10 font-label text-[11px] leading-tight whitespace-nowrap ${
                            isActive ? 'font-semibold text-white' : 'font-medium text-white/80'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </nav>
      </LayoutGroup>
    </MotionConfig>
  );
});
