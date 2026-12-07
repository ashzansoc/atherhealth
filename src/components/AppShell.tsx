import { useState, useRef, useEffect, type ReactNode } from 'react';
import type { FamilyProfile, TabId } from '../types/health';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';

interface AppShellProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  profiles: FamilyProfile[];
  activeProfile: FamilyProfile;
  onSwitchProfile: (id: string) => void;
  unreadNotifications: number;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: Exclude<TabId, 'ai'>; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'my-health', label: 'My Health', icon: 'folder_shared' },
  { id: 'daily', label: 'Daily', icon: 'vital_signs' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export function AppShell({
  activeTab,
  onSelectTab,
  profiles,
  activeProfile,
  onSwitchProfile,
  unreadNotifications,
  onOpenSearch,
  onOpenNotifications,
  darkMode,
  onToggleDarkMode,
  children,
}: AppShellProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    }
    if (switcherOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [switcherOpen]);

  return (
    <div className="min-h-[100dvh] bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface flex flex-col">
      <div className="min-h-[100dvh] w-full lg:max-w-6xl mx-auto bg-gradient-to-b from-light-primary-container via-light-background to-light-background dark:from-dark-surface-container-low dark:via-dark-background dark:to-dark-background flex flex-col relative">
        {/* Top Brand & Utility Bar */}
        <header className="px-4 sm:px-6 lg:px-8 pt-safe-top lg:pt-5 pb-gutter-sm lg:pb-5 flex items-center justify-between gap-2 lg:gap-8">
          {/* Brand & Active Profile Avatar */}
          <div className="flex items-center gap-gutter-sm min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2 min-w-0 min-h-[44px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full"
              aria-label="Go to AetherHealth Home"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-light-primary-container dark:bg-dark-primary-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                <Avatar
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.fullName}
                  initials={activeProfile.initials}
                  className="w-full h-full"
                />
              </div>
              <div className="flex items-center gap-1 min-w-0">
                <BrandMark variant="color" alt="AetherHealth logo" className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="font-headline text-sm sm:text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
                  <strong className="font-bold">aether</strong>
                  <span className="font-normal text-light-primary dark:text-dark-primary">health</span>
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav aria-label="Desktop navigation" className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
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

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
            {/* Family Profile Switcher */}
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-expanded={switcherOpen}
                aria-label={`Switch family profile, currently ${activeProfile.firstName}`}
                className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 sm:px-gutter-md py-1.5 min-h-[44px] font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="w-2 h-2 rounded-full bg-emerald" aria-hidden="true" />
                <span className="max-w-[72px] sm:max-w-none truncate">{activeProfile.firstName}</span>
                <span
                  className="material-symbols-outlined text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {switcherOpen && (
                <div
                  role="menu"
                  aria-label="Family profiles"
                  className="absolute right-0 mt-2 w-64 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-lg p-2 z-50"
                >
                  <div className="px-3 py-1.5 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Family Health Vault
                  </div>
                  {profiles.map((p) => {
                    const selected = p.id === activeProfile.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          onSwitchProfile(p.id);
                          setSwitcherOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left transition-colors ${
                          selected
                            ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                            : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            src={p.avatarUrl}
                            alt={p.fullName}
                            initials={p.initials}
                            className="w-8 h-8"
                          />
                          <div className="min-w-0">
                            <p className="font-title text-title-md truncate">{p.fullName}</p>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {p.relation} · {p.age} yrs
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <span
                            className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-md shrink-0"
                            aria-hidden="true"
                          >
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Search Icon Button */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search health records"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                search
              </span>
            </button>

            {/* Notification Icon Button */}
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Notifications, ${unreadNotifications} unread`}
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                notifications
              </span>
              {unreadNotifications > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald"
                />
              )}
            </button>

            {/* Desktop Theme Toggle */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="hidden lg:inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 flex flex-col pb-nav-safe lg:pb-10">{children}</div>

        {/* Mobile & Tablet Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 w-full bg-light-secondary dark:bg-dark-surface-container-lowest text-light-on-secondary rounded-t-2xl px-2 pt-2 pb-safe-bottom z-40 shadow-lg border-t border-transparent dark:border-dark-outline-variant select-none"
        >
          <ul className="grid grid-cols-5 items-center max-w-lg mx-auto">
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={`w-full flex flex-col items-center gap-0.5 py-1 min-h-[44px] justify-center ${
                  activeTab === 'home'
                    ? 'text-light-on-secondary'
                    : 'text-dark-on-surface-variant hover:text-light-on-secondary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={activeTab === 'home' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  home
                </span>
                <span className="font-label text-label-sm">Home</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('my-health')}
                aria-current={activeTab === 'my-health' ? 'page' : undefined}
                className={`w-full flex flex-col items-center gap-0.5 py-1 min-h-[44px] justify-center ${
                  activeTab === 'my-health'
                    ? 'text-light-on-secondary'
                    : 'text-dark-on-surface-variant hover:text-light-on-secondary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={activeTab === 'my-health' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  folder_shared
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">My Health</span>
              </button>
            </li>
            <li className="flex justify-center">
              <button
                type="button"
                onClick={() => onSelectTab('ai')}
                aria-label="AI Assistant"
                aria-current={activeTab === 'ai' ? 'page' : undefined}
                className="flex flex-col items-center gap-0.5 -mt-5 min-w-[48px]"
              >
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center border-2 border-light-secondary dark:border-dark-surface-container-lowest shadow-sm transition-transform active:scale-95 bg-gradient-to-tr from-spectrum-blue via-spectrum-violet to-spectrum-rose text-light-on-primary ${
                    activeTab === 'ai' ? 'ring-2 ring-vital-lime' : ''
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    auto_awesome
                  </span>
                </span>
                <span className="font-label text-label-sm text-light-on-secondary">AI</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('daily')}
                aria-current={activeTab === 'daily' ? 'page' : undefined}
                className={`w-full flex flex-col items-center gap-0.5 py-1 min-h-[44px] justify-center ${
                  activeTab === 'daily'
                    ? 'text-light-on-secondary'
                    : 'text-dark-on-surface-variant hover:text-light-on-secondary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={activeTab === 'daily' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  vital_signs
                </span>
                <span className="font-label text-label-sm">Daily</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('profile')}
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                className={`w-full flex flex-col items-center gap-0.5 py-1 min-h-[44px] justify-center ${
                  activeTab === 'profile'
                    ? 'text-light-on-secondary'
                    : 'text-dark-on-surface-variant hover:text-light-on-secondary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={activeTab === 'profile' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  person
                </span>
                <span className="font-label text-label-sm">Profile</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
