import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  EXPLORER_AVATARS,
  MAX_LOCAL_PROFILES,
  createParentGateChallenge,
  exportProfileBackupCode,
  generatePresetNickname,
  getPresetNicknamesForAvatar,
  verifyParentGateAnswer,
  type ExplorerAvatarId,
  type ExplorerProfile,
  type ParentGateChallenge,
} from '../utils/explorerProfiles';
import { ExplorerAvatarBadge } from './ExplorerAvatarBadge';

interface ExplorerProfilesPanelProps {
  profiles: ExplorerProfile[];
  activeProfile: ExplorerProfile;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (options: { avatarId: ExplorerAvatarId; nickname: string }) => {
    ok: boolean;
    error?: string;
  };
  onUpdateActiveIdentity: (updates: { avatarId?: ExplorerAvatarId; nickname?: string }) => void;
  onDeleteProfile: (profileId: string) => { ok: boolean; error?: string };
  onResetActiveProfile: () => void;
  onImportBackup: (
    code: string,
    mode: 'new-profile' | 'merge-active',
  ) => { ok: boolean; message: string };
}

export function ExplorerProfilesPanel({
  profiles,
  activeProfile,
  onSelectProfile,
  onCreateProfile,
  onUpdateActiveIdentity,
  onDeleteProfile,
  onResetActiveProfile,
  onImportBackup,
}: ExplorerProfilesPanelProps) {
  // Add new profile state (strictly preset safe names, zero PII input)
  const [creating, setCreating] = useState(false);
  const [newAvatarId, setNewAvatarId] = useState<ExplorerAvatarId>('owl');
  const [newNickname, setNewNickname] = useState<string>(() =>
    generatePresetNickname('owl', profiles.map((p) => p.nickname), 1),
  );
  const [createError, setCreateError] = useState('');

  // Parent gate state for backup transfer, reset, and delete
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [challenge, setChallenge] = useState<ParentGateChallenge>(() => createParentGateChallenge());
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');

  // Portable transfer backup state
  const [exportCode, setExportCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importStatus, setImportStatus] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const presetOptionsForNew = useMemo(
    () => getPresetNicknamesForAvatar(newAvatarId),
    [newAvatarId],
  );

  const canAddMore = profiles.length < MAX_LOCAL_PROFILES;

  const handleOpenCreate = () => {
    const unusedAvatar =
      EXPLORER_AVATARS.find((a) => !profiles.some((p) => p.avatarId === a.id))?.id ?? 'owl';
    setNewAvatarId(unusedAvatar);
    setNewNickname(
      generatePresetNickname(
        unusedAvatar,
        profiles.map((p) => p.nickname),
      ),
    );
    setCreateError('');
    setCreating(true);
  };

  const handleChooseNewAvatar = (avatarId: ExplorerAvatarId) => {
    setNewAvatarId(avatarId);
    setNewNickname(
      generatePresetNickname(
        avatarId,
        profiles.map((p) => p.nickname),
      ),
    );
  };

  const handleSubmitNewProfile = () => {
    const result = onCreateProfile({ avatarId: newAvatarId, nickname: newNickname });
    if (!result.ok) {
      setCreateError(result.error ?? 'Could not add profile.');
      return;
    }
    setCreating(false);
    setCreateError('');
  };

  const handleShuffleActiveName = () => {
    const otherNames = profiles
      .filter((p) => p.id !== activeProfile.id)
      .map((p) => p.nickname);
    const next = generatePresetNickname(activeProfile.avatarId, [
      ...otherNames,
      activeProfile.nickname,
    ]);
    onUpdateActiveIdentity({ nickname: next });
  };

  const handleStartParentGate = () => {
    setChallenge(createParentGateChallenge());
    setGateInput('');
    setGateError('');
    setParentGateOpen(true);
  };

  const handleVerifyParentGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyParentGateAnswer(challenge, gateInput)) {
      setParentUnlocked(true);
      setParentGateOpen(false);
      setGateError('');
      setGateInput('');
      return;
    }
    setGateError('Not quite—ask a grown-up to try again.');
    setChallenge(createParentGateChallenge());
    setGateInput('');
  };

  const handleGenerateExport = () => {
    setExportCode(exportProfileBackupCode(activeProfile));
    setCopiedCode(false);
  };

  const handleCopyExport = async () => {
    const code = exportCode || exportProfileBackupCode(activeProfile);
    if (!exportCode) setExportCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2600);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleRunImport = (mode: 'new-profile' | 'merge-active') => {
    const res = onImportBackup(importInput, mode);
    if (res.ok) {
      setImportStatus({ tone: 'success', text: res.message });
      setImportInput('');
    } else {
      setImportStatus({ tone: 'error', text: res.message });
    }
  };

  return (
    <div className="space-y-6" data-testid="explorer-profiles-panel">
      {/* Privacy Guarantee Notice (plain unboxed hairline strip) */}
      <div className="rounded-2xl bg-[#F4FAF6] border border-[#CBE4D4] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5 text-xs sm:text-sm text-[#1F4B32]">
          <p className="font-semibold text-[#14532D]">
            Privacy-first local profiles — zero accounts, zero personal info
          </p>
          <p className="text-xs text-[#3B5248] leading-relaxed">
            Each explorer picks a fun animal icon and preset scout name. Stamps, favorites, and
            sound settings stay only on this device.
          </p>
        </div>
      </div>

      {/* Saved Profiles on This Device */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#172B24]">
              Explorers on this device
            </h3>
            <p className="text-xs text-[#4B6359] tabular-nums">
              {profiles.length} of {MAX_LOCAL_PROFILES} local profiles used
            </p>
          </div>
          {canAddMore && !creating && (
            <button
              type="button"
              onClick={handleOpenCreate}
              data-testid="add-explorer-profile-btn"
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-semibold hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add explorer</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {profiles.map((profile) => {
            const isActive = profile.id === activeProfile.id;
            const stampCount = profile.passport.discoveredSpeciesIds.length;
            const favCount = profile.favoriteSpeciesIds.length;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => onSelectProfile(profile.id)}
                data-testid={`profile-card-${profile.id}`}
                aria-pressed={isActive}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  isActive
                    ? 'bg-[#EEF9F2] border-[#15803D] text-[#14532D]'
                    : 'bg-white border-[#E6DFC8] text-[#172B24] hover:border-[#BBDAC8] hover:bg-[#FAFDFB]'
                }`}
              >
                <ExplorerAvatarBadge avatarId={profile.avatarId} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm sm:text-base truncate">
                      {profile.nickname}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#4B6359] tabular-nums mt-0.5">
                    {stampCount} {stampCount === 1 ? 'stamp' : 'stamps'}
                    <span aria-hidden="true" className="mx-1.5 text-[#C1CBC6]">
                      ·
                    </span>
                    {favCount} {favCount === 1 ? 'favorite' : 'favorites'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Create New Explorer Form */}
        {creating && (
          <div
            data-testid="create-profile-form"
            className="rounded-2xl bg-white border border-[#C6DFCF] p-4 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base font-bold text-[#172B24]">
                Create new local explorer
              </h4>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="text-xs font-semibold text-[#4B6359] hover:text-[#172B24] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#4B6359]">1. Pick an animal badge</p>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {EXPLORER_AVATARS.map((avatar) => {
                  const selected = avatar.id === newAvatarId;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() => handleChooseNewAvatar(avatar.id)}
                      aria-label={`Choose ${avatar.label} badge`}
                      aria-pressed={selected}
                      className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#15803D] bg-[#EEF9F2] ring-2 ring-[#15803D]/25'
                          : 'border-[#E6DFC8] bg-[#FFFDF7] hover:border-[#BBDAC8]'
                      }`}
                    >
                      <ExplorerAvatarBadge avatarId={avatar.id} size="sm" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#4B6359]">
                  2. Pick a safe explorer name (no real names needed)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setNewNickname(
                      generatePresetNickname(newAvatarId, [
                        ...profiles.map((p) => p.nickname),
                        newNickname,
                      ]),
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:text-[#14532D] cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Shuffle</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {presetOptionsForNew.map((preset) => {
                  const selected = preset === newNickname;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewNickname(preset)}
                      aria-pressed={selected}
                      className={`px-3 h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'bg-[#FFFDF7] border-[#DFD7BF] text-[#172B24] hover:border-[#9CD3B2]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            {createError && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {createError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <ExplorerAvatarBadge avatarId={newAvatarId} size="sm" />
                <span className="text-sm font-bold text-[#172B24] truncate">{newNickname}</span>
              </div>
              <button
                type="button"
                onClick={handleSubmitNewProfile}
                data-testid="confirm-create-profile-btn"
                className="px-4 h-10 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
              >
                Create explorer
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Customize Active Profile Badge / Name */}
      <section className="rounded-2xl bg-white border border-[#E6DFC8] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ExplorerAvatarBadge avatarId={activeProfile.avatarId} size="sm" />
            <div>
              <h3 className="text-sm font-bold text-[#172B24]">{activeProfile.nickname}</h3>
              <p className="text-xs text-[#4B6359]">Change badge or shuffle scout name anytime</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleShuffleActiveName}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-[#DFD7BF] bg-[#FFFDF7] text-xs font-semibold text-[#172B24] hover:bg-[#FAF5E4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
            <span>New scout name</span>
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1">
          {EXPLORER_AVATARS.map((avatar) => {
            const selected = avatar.id === activeProfile.avatarId;
            return (
              <button
                key={avatar.id}
                type="button"
                onClick={() => onUpdateActiveIdentity({ avatarId: avatar.id })}
                aria-label={`Set badge to ${avatar.label}`}
                aria-pressed={selected}
                className={`flex items-center justify-center p-1.5 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#15803D] bg-[#EEF9F2]'
                    : 'border-transparent hover:border-[#E6DFC8] hover:bg-[#FFFDF7]'
                }`}
              >
                <ExplorerAvatarBadge avatarId={avatar.id} size="sm" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Parent Controls & Device Transfer (Protected by Parent Gate) */}
      <section className="pt-3 border-t border-[#EBE4D1] space-y-3">
        {!parentUnlocked && !parentGateOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#172B24]">
                Grown-up controls &amp; device transfer
              </h3>
              <p className="text-xs text-[#4B6359]">
                Move a passport to another tablet, reset stamps, or remove a profile.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartParentGate}
              data-testid="open-parent-gate-btn"
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl border border-[#DFD7BF] bg-white text-xs sm:text-sm font-semibold text-[#172B24] hover:bg-[#FAF5E4] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-4 h-4 text-[#4B6359]" aria-hidden="true" />
              <span>Unlock grown-up controls</span>
            </button>
          </div>
        )}

        {parentGateOpen && !parentUnlocked && (
          <form
            onSubmit={handleVerifyParentGate}
            data-testid="parent-gate-form"
            className="rounded-2xl bg-white border border-[#E6DFC8] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172B24]">
                <Lock className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Quick grown-up check</span>
              </div>
              <button
                type="button"
                onClick={() => setParentGateOpen(false)}
                className="text-xs font-semibold text-[#4B6359] hover:text-[#172B24] cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <p className="text-xs text-[#4B6359]">
              Solve this quick math check to open backup transfer, reset, and delete options:
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="parent-gate-answer"
                className="font-display text-base font-bold text-[#172B24] tabular-nums"
                data-testid="parent-gate-prompt"
              >
                {challenge.prompt}
              </label>
              <input
                id="parent-gate-answer"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="Answer"
                className="w-28 h-10 px-3 rounded-xl border border-[#DDD5BD] bg-[#FFFDF7] text-sm font-semibold text-[#172B24] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
              <button
                type="submit"
                data-testid="verify-parent-gate-btn"
                className="px-4 h-10 rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
              >
                Continue
              </button>
            </div>
            {gateError && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {gateError}
              </p>
            )}
          </form>
        )}

        {parentUnlocked && (
          <div
            data-testid="parent-controls-unlocked"
            className="rounded-2xl bg-white border border-[#E6DFC8] p-4 space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#172B24]">
                Grown-up controls &amp; transfer
              </h3>
              <button
                type="button"
                onClick={() => {
                  setParentUnlocked(false);
                  setConfirmReset(false);
                  setExportCode('');
                  setImportStatus(null);
                }}
                className="text-xs font-semibold text-[#4B6359] hover:text-[#172B24] cursor-pointer"
              >
                Lock controls
              </button>
            </div>

            {/* Export Backup Code */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#172B24]">
                <Download className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Copy transfer code for {activeProfile.nickname}</span>
              </div>
              <p className="text-xs text-[#4B6359] leading-relaxed">
                Contains only stamps, favorites, badge icon, and app settings—never any personal
                info. Paste it on another tablet to move this passport.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerateExport}
                  data-testid="generate-transfer-code-btn"
                  className="px-3.5 h-9 rounded-xl border border-[#DFD7BF] bg-[#FFFDF7] text-xs font-semibold text-[#172B24] hover:bg-[#FAF5E4] cursor-pointer"
                >
                  Generate code
                </button>
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy transfer code</span>
                    </>
                  )}
                </button>
              </div>
              {exportCode && (
                <textarea
                  readOnly
                  aria-label="Explorer transfer code"
                  data-testid="export-transfer-code-output"
                  value={exportCode}
                  rows={2}
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full rounded-xl border border-[#DDD5BD] bg-[#FAF8F2] p-2.5 text-[11px] font-mono text-[#172B24] break-all"
                />
              )}
            </div>

            {/* Import Backup Code */}
            <div className="space-y-2 pt-3 border-t border-[#EFEAD8]">
              <label
                htmlFor="import-transfer-code"
                className="flex items-center gap-2 text-xs font-bold text-[#172B24]"
              >
                <Upload className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Restore from a transfer code</span>
              </label>
              <textarea
                id="import-transfer-code"
                value={importInput}
                onChange={(e) => {
                  setImportInput(e.target.value);
                  setImportStatus(null);
                }}
                rows={2}
                placeholder="Paste a TXE1-... transfer code here"
                className="w-full rounded-xl border border-[#DDD5BD] bg-[#FFFDF7] p-2.5 text-xs font-mono text-[#172B24] placeholder:font-sans placeholder:text-[#758A80] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
              <div className="flex flex-wrap items-center gap-2">
                {canAddMore && (
                  <button
                    type="button"
                    onClick={() => handleRunImport('new-profile')}
                    data-testid="import-as-new-profile-btn"
                    className="px-3.5 h-9 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
                  >
                    Import as new profile
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRunImport('merge-active')}
                  data-testid="import-merge-profile-btn"
                  className="px-3.5 h-9 rounded-xl border border-[#DFD7BF] bg-white text-xs font-semibold text-[#172B24] hover:bg-[#FAF5E4] cursor-pointer"
                >
                  Merge into {activeProfile.nickname}
                </button>
              </div>
              {importStatus && (
                <p
                  role={importStatus.tone === 'error' ? 'alert' : 'status'}
                  data-testid="import-transfer-status"
                  className={`text-xs font-medium ${
                    importStatus.tone === 'error' ? 'text-rose-700' : 'text-[#15803D]'
                  }`}
                >
                  {importStatus.text}
                </p>
              )}
            </div>

            {/* Reset & Delete Actions */}
            <div className="pt-3 border-t border-[#EFEAD8] flex flex-wrap items-center justify-between gap-3">
              {confirmReset ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-[#172B24]">
                    Clear {activeProfile.nickname}&apos;s stamps &amp; favorites?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetActiveProfile();
                      setConfirmReset(false);
                    }}
                    className="px-3 h-8 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset {activeProfile.nickname}&apos;s progress</span>
                </button>
              )}

              {profiles.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteProfile(activeProfile.id)}
                  data-testid="delete-active-profile-btn"
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete profile</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
