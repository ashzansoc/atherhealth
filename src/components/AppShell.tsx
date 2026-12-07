import { useState, useRef, useEffect, type ReactNode } from 'react';
import type { FamilyProfile, TabId } from '../types/health';
import { Avatar } from './Avatar';
import { BrandMark } from './BrandMark';
import { DesktopNavBar, FloatingBottomNav } from './FloatingNavBar';
import { getUserMemojiUrl } from '../lib/memoji';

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
  hideMobileHeader?: boolean;
  children: ReactNode;
}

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
  hideMobileHeader = false,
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
      <div
        className={`min-h-[100dvh] w-full lg:max-w-6xl mx-auto flex flex-col relative ${
          activeTab === 'ai'
            ? 'bg-gradient-to-b from-light-primary-container via-light-surface-container-lowest to-light-background dark:from-dark-surface-container-low dark:via-dark-background dark:to-dark-background'
            : 'bg-gradient-to-b from-light-primary-container via-light-background to-light-background dark:from-dark-surface-container-low dark:via-dark-background dark:to-dark-background'
        }`}
      >
        {/* Top Brand & Utility Bar */}
        <header
          className={`px-4 sm:px-6 lg:px-8 pt-safe-top lg:pt-5 pb-gutter-sm lg:pb-5 items-center justify-between gap-2 lg:gap-8 ${
            activeTab === 'ai' || hideMobileHeader ? 'hidden lg:flex' : 'flex'
          }`}
        >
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
                  src={getUserMemojiUrl(activeProfile)}
                  alt={activeProfile.fullName}
                  initials={activeProfile.initials}
                  className="w-full h-full"
                />
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <BrandMark variant="color" alt="AetherHealth logo" className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="font-headline text-sm sm:text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
                  <strong className="font-bold">aether</strong>
                  <span className="font-normal text-light-primary dark:text-dark-primary">health</span>
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Tabs (Locked) */}
          <DesktopNavBar activeTab={activeTab} onSelectTab={onSelectTab} />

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
                            src={getUserMemojiUrl(p)}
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

        {/* Locked Floating Liquid-Glass Bottom Navigation */}
        <FloatingBottomNav activeTab={activeTab} onSelectTab={onSelectTab} />
      </div>
    </div>
  );
}
