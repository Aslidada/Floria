import { useEffect, useState } from 'react';
import { Award, Check, Heart, Sparkles, Users, X } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { PassportBadgeStatus, PassportProgressSummary } from '../utils/passport';
import type { ExplorerAvatarId, ExplorerProfile } from '../utils/explorerProfiles';
import { SpeciesPortrait } from './SpeciesPortrait';
import { ExplorerAvatarBadge } from './ExplorerAvatarBadge';
import { ExplorerProfilesPanel } from './ExplorerProfilesPanel';

type PassportTab = 'overview' | 'favorites' | 'profiles';

interface FieldPassportModalProps {
  open: boolean;
  progress: PassportProgressSummary;
  profiles: ExplorerProfile[];
  activeProfile: ExplorerProfile;
  favoriteSpecies: SpeciesRecord[];
  onClose: () => void;
  onOpenSpecies: (species: SpeciesRecord) => void;
  onToggleFavorite: (speciesId: string) => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (options: { avatarId: ExplorerAvatarId; nickname: string }) => {
    ok: boolean;
    error?: string;
  };
  onUpdateActiveIdentity: (updates: { avatarId?: ExplorerAvatarId; nickname?: string }) => void;
  onDeleteProfile: (profileId: string) => { ok: boolean; error?: string };
  onResetPassport: () => void;
  onImportBackup: (
    code: string,
    mode: 'new-profile' | 'merge-active',
  ) => { ok: boolean; message: string };
}

const BADGE_TONE_STYLES: Record<
  PassportBadgeStatus['tone'],
  { unlockedCard: string; iconBg: string; bar: string }
> = {
  emerald: {
    unlockedCard: 'bg-[#EEF9F2] border-[#9CD3B2] text-[#14532D]',
    iconBg: 'bg-[#15803D] text-white',
    bar: 'bg-[#15803D]',
  },
  amber: {
    unlockedCard: 'bg-amber-50 border-amber-300 text-amber-950',
    iconBg: 'bg-amber-600 text-white',
    bar: 'bg-amber-600',
  },
  sky: {
    unlockedCard: 'bg-sky-50 border-sky-300 text-sky-950',
    iconBg: 'bg-sky-600 text-white',
    bar: 'bg-sky-600',
  },
  indigo: {
    unlockedCard: 'bg-indigo-50 border-indigo-300 text-indigo-950',
    iconBg: 'bg-indigo-600 text-white',
    bar: 'bg-indigo-600',
  },
  teal: {
    unlockedCard: 'bg-teal-50 border-teal-300 text-teal-950',
    iconBg: 'bg-teal-700 text-white',
    bar: 'bg-teal-700',
  },
  rose: {
    unlockedCard: 'bg-rose-50 border-rose-300 text-rose-950',
    iconBg: 'bg-rose-600 text-white',
    bar: 'bg-rose-600',
  },
};

export function FieldPassportModal({
  open,
  progress,
  profiles,
  activeProfile,
  favoriteSpecies,
  onClose,
  onOpenSpecies,
  onToggleFavorite,
  onSelectProfile,
  onCreateProfile,
  onUpdateActiveIdentity,
  onDeleteProfile,
  onResetPassport,
  onImportBackup,
}: FieldPassportModalProps) {
  const [activeTab, setActiveTab] = useState<PassportTab>('overview');

  useEffect(() => {
    if (!open) {
      setActiveTab('overview');
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = progress.totalSpeciesCount || 355;
  const pct =
    progress.discoveredCount > 0
      ? Math.max(1, Math.min(100, Math.round((progress.discoveredCount / totalCount) * 100)))
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-passport-title"
      data-testid="field-passport-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF7] border-t sm:border border-[#E5DEC9] shadow-2xl pb-[env(safe-area-inset-bottom)] animate-branch-in">
        {/* Sticky Header + Segmented Navigation */}
        <div className="sticky top-0 z-10 bg-[#FCFBF6]/95 backdrop-blur-md border-b border-[#EBE4D1]">
          <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-[#D6CEB8]" />
          </div>
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-3 pb-2.5 sm:pt-4">
            <div className="flex items-center gap-3 min-w-0">
              <ExplorerAvatarBadge avatarId={activeProfile.avatarId} size="md" />
              <div className="min-w-0">
                <h2
                  id="field-passport-title"
                  className="font-display text-lg sm:text-2xl font-bold text-[#172B24] leading-tight truncate"
                >
                  {activeProfile.nickname}&apos;s Passport
                </h2>
                <p className="text-xs text-[#4B6359] truncate">
                  Saved on this device · No account needed
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Field Passport"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#E5DEC9] text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented Tab Bar */}
          <div className="px-4 sm:px-6 pb-3">
            <div
              role="tablist"
              aria-label="Passport sections"
              className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EFEAD8]/75 border border-[#E5DEC9]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'overview'}
                data-testid="passport-tab-overview"
                onClick={() => setActiveTab('overview')}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-white text-[#14532D] shadow-2xs'
                    : 'text-[#4B6359] hover:text-[#172B24]'
                }`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Overview</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'favorites'}
                data-testid="passport-tab-favorites"
                onClick={() => setActiveTab('favorites')}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'favorites'
                    ? 'bg-white text-[#14532D] shadow-2xs'
                    : 'text-[#4B6359] hover:text-[#172B24]'
                }`}
              >
                <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">Favorites ({favoriteSpecies.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profiles'}
                data-testid="passport-tab-profiles"
                onClick={() => setActiveTab('profiles')}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'profiles'
                    ? 'bg-white text-[#14532D] shadow-2xs'
                    : 'text-[#4B6359] hover:text-[#172B24]'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">Profiles ({profiles.length})</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Top Progress Summary */}
              <div className="rounded-2xl bg-white border border-[#E8E2CF] p-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#172B24]">
                      <span className="text-2xl font-display font-bold text-[#15803D] tabular-nums">
                        {progress.discoveredCount}
                      </span>{' '}
                      of {totalCount} animals stamped
                    </p>
                    <p className="text-xs text-[#4B6359] mt-0.5 tabular-nums">
                      {progress.unlockedBadgeCount} of {progress.badges.length} detective badges
                      earned · {progress.phylaDiscoveredCount} of {progress.phyla.length || 8}{' '}
                      phyla visited · {favoriteSpecies.length}{' '}
                      {favoriteSpecies.length === 1 ? 'favorite' : 'favorites'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#15803D] tabular-nums">
                    {pct}% explored
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-[#EFEAD8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#15803D] transition-all duration-300"
                    style={{ width: `${Math.max(pct, progress.discoveredCount > 0 ? 3 : 0)}%` }}
                  />
                </div>

                {/* 8 Animal Phyla Stamp Strip */}
                <div className="pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Animal Kingdom Phyla ({progress.phylaDiscoveredCount}/{progress.phyla.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {progress.phyla.map((phylum) => {
                      const stamped = phylum.discoveredCount > 0;
                      return (
                        <span
                          key={phylum.phylum}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-medium ${
                            stamped
                              ? 'bg-[#EEF9F2] border-[#9CD3B2] text-[#14532D]'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          {stamped && (
                            <Check
                              className="w-3 h-3 text-[#15803D] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="font-semibold">{phylum.commonName}</span>
                          <span className="text-[10px] opacity-70 tabular-nums">
                            {phylum.discoveredCount}/{phylum.totalCount}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 8 Detective Badges */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-[#172B24]">
                    Science Detective Badges
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {progress.badges.map((badge) => {
                    const style = BADGE_TONE_STYLES[badge.tone];
                    const barPct =
                      badge.target > 0
                        ? Math.min(100, Math.round((badge.current / badge.target) * 100))
                        : 0;
                    return (
                      <div
                        key={badge.id}
                        data-testid={`passport-badge-${badge.id}`}
                        data-unlocked={badge.unlocked ? 'true' : 'false'}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          badge.unlocked
                            ? style.unlockedCard
                            : 'bg-white border-slate-200/90 text-slate-700'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              badge.unlocked ? style.iconBg : 'bg-slate-100 text-slate-400'
                            }`}
                            aria-hidden="true"
                          >
                            {badge.unlocked ? (
                              <Sparkles className="w-4 h-4" />
                            ) : (
                              <Award className="w-4 h-4" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-sm font-bold leading-snug">{badge.title}</h4>
                              <span className="text-[11px] font-bold tabular-nums opacity-75 shrink-0">
                                {badge.unlocked ? 'Earned!' : `${badge.current}/${badge.target}`}
                              </span>
                            </div>
                            <p className="text-xs leading-snug opacity-85">
                              {badge.unlocked ? badge.subtitle : badge.howToEarn}
                            </p>
                            {!badge.unlocked && (
                              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mt-1.5">
                                <div
                                  className={`h-full rounded-full ${style.bar} transition-all`}
                                  style={{ width: `${barPct}%` }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recently Stamped Animals */}
              {progress.recentSpecies.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="font-display text-base font-bold text-[#172B24]">
                    Recently Stamped Animals
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {progress.recentSpecies.map((animal) => (
                      <button
                        key={animal.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSpecies(animal);
                        }}
                        className="rounded-2xl border border-[#E6DFC8] bg-white p-2 text-left hover:border-[#9CD3B2] hover:bg-[#FAFDFB] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                      >
                        <SpeciesPortrait species={animal} size="md" className="h-16 mb-1.5" />
                        <span className="block text-xs font-semibold text-[#172B24] truncate">
                          {animal.name}
                        </span>
                        <span className="block text-[10px] text-[#4B6359] truncate">
                          {animal.class}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'favorites' && (
            <div className="space-y-4" data-testid="passport-favorites-panel">
              {favoriteSpecies.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E6DFC8] p-8 text-center space-y-2.5">
                  <span className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
                    <Heart className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#172B24]">
                    No favorite animals saved yet
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4B6359] max-w-sm mx-auto leading-relaxed">
                    Tap the heart button on any animal in the Field Guide or on its profile card to
                    collect {activeProfile.nickname}&apos;s top creatures here.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs sm:text-sm text-[#4B6359]">
                    {activeProfile.nickname}&apos;s saved favorite animals ({favoriteSpecies.length}
                    ). Tap any creature to open its field card.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {favoriteSpecies.map((animal) => (
                      <div
                        key={animal.id}
                        className="relative rounded-2xl border border-[#E6DFC8] bg-white overflow-hidden hover:border-[#9CD3B2] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenSpecies(animal);
                          }}
                          className="w-full text-left p-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                        >
                          <SpeciesPortrait species={animal} size="md" className="h-24 mb-2" />
                          <span className="block text-sm font-bold text-[#172B24] truncate pr-6">
                            {animal.name}
                          </span>
                          <span className="block text-[11px] text-[#4B6359] truncate">
                            {animal.class} · {animal.order}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(animal.id)}
                          aria-label={`Remove ${animal.name} from favorites`}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 border border-rose-200 text-rose-600 flex items-center justify-center hover:bg-rose-50 cursor-pointer shadow-2xs"
                        >
                          <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'profiles' && (
            <ExplorerProfilesPanel
              profiles={profiles}
              activeProfile={activeProfile}
              onSelectProfile={onSelectProfile}
              onCreateProfile={onCreateProfile}
              onUpdateActiveIdentity={onUpdateActiveIdentity}
              onDeleteProfile={onDeleteProfile}
              onResetActiveProfile={onResetPassport}
              onImportBackup={onImportBackup}
            />
          )}

          {/* Footer actions */}
          <div className="pt-3 border-t border-[#EBE4D1] flex flex-wrap items-center justify-between gap-3">
            {activeTab !== 'profiles' ? (
              <button
                type="button"
                onClick={() => setActiveTab('profiles')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5248] hover:text-[#15803D] transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Switch explorer or backup ({profiles.length})</span>
              </button>
            ) : (
              <p className="text-xs text-[#4B6359]">
                All profiles stay private on this device.
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-5 h-10 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
            >
              Keep exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
