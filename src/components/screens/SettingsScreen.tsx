import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  Globe,
  Palette,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import { exportFullBackup, importFullBackup } from '../../services/storage';
import type {
  DifficultyFilter,
  GameMode,
  HintAssistance,
  LanguageCode,
  UserSettings,
  VotingMethod
} from '../../types/game';

interface SettingsScreenProps {
  t: UITranslations;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onClearAllData: () => Promise<void>;
  onReloadAfterImport: () => Promise<void>;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  t,
  settings,
  onUpdateSettings,
  onClearAllData,
  onReloadAfterImport,
  onBack
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const patch = (p: Partial<UserSettings>) => {
    onUpdateSettings({ ...settings, ...p });
  };

  const handleExport = async () => {
    const json = await exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `desi-imposter-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup exported.');
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    const res = await importFullBackup(text);
    if (!res.ok) {
      setStatusMsg(res.error ?? 'Import failed.');
      return;
    }
    await onReloadAfterImport();
    setStatusMsg('Backup imported successfully!');
  };

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontSize: '1.35rem' }}>{t.settings.title}</h1>
      </div>

      {/* Appearance & Language */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Palette size={18} color="var(--accent-cyan)" /> {t.settings.appearance}
        </h2>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Globe size={16} /> {t.settings.language}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([
              ['en', 'English'],
              ['hi', 'हिन्दी']
            ] as Array<[LanguageCode, string]>).map(([code, label]) => (
              <button
                key={code}
                type="button"
                className={`btn btn-sm ${settings.language === code ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => patch({ language: code })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Theme</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => patch({ theme: 'dark' })}
            >
              {t.settings.themeDark}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => patch({ theme: 'light' })}
            >
              {t.settings.themeLight}
            </button>
          </div>
        </div>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span>{t.settings.reducedMotion}</span>
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) => patch({ reducedMotion: e.target.checked })}
          />
        </label>
      </section>

      {/* Sound & Haptics */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Volume2 size={18} color="var(--accent-gold)" /> {t.settings.soundHaptics}
        </h2>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span>{t.settings.soundEffects}</span>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => patch({ soundEnabled: e.target.checked })}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.88rem' }}>
          <span>
            {t.settings.volume}: {Math.round(settings.soundVolume * 100)}%
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.soundVolume}
            onChange={(e) => patch({ soundVolume: Number(e.target.value) })}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span>{t.settings.ambience}</span>
          <input
            type="checkbox"
            checked={settings.ambienceEnabled}
            onChange={(e) => patch({ ambienceEnabled: e.target.checked })}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span>{t.settings.haptics}</span>
          <input
            type="checkbox"
            checked={settings.hapticsEnabled}
            onChange={(e) => patch({ hapticsEnabled: e.target.checked })}
          />
        </label>
      </section>

      {/* Default Gameplay */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1rem' }}>{t.settings.gameplay}</h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Default Mode
            <select
              className="input-field"
              value={settings.defaultMode}
              onChange={(e) => patch({ defaultMode: e.target.value as GameMode })}
            >
              <option value="classic">Classic</option>
              <option value="undercover">Undercover</option>
              <option value="chaos">Chaos</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Default Voting
            <select
              className="input-field"
              value={settings.defaultVotingMethod}
              onChange={(e) => patch({ defaultVotingMethod: e.target.value as VotingMethod })}
            >
              <option value="secret_ballot">Secret Ballot</option>
              <option value="consensus">Group Consensus</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Default Difficulty
            <select
              className="input-field"
              value={settings.defaultDifficulty}
              onChange={(e) => patch({ defaultDifficulty: e.target.value as DifficultyFilter })}
            >
              <option value="mixed">Mixed</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Default Assistance
            <select
              className="input-field"
              value={settings.defaultHintAssistance}
              onChange={(e) => patch({ defaultHintAssistance: e.target.value as HintAssistance })}
            >
              <option value="hardcore">Hardcore</option>
              <option value="standard">Standard</option>
              <option value="assisted">Assisted</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Default Clue Timer
            <select
              className="input-field"
              value={settings.defaultClueTimer}
              onChange={(e) => patch({ defaultClueTimer: Number(e.target.value) })}
            >
              {[10, 15, 20, 30, 45].map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
            Max Players Limit
            <select
              className="input-field"
              value={settings.maxPlayersLimit}
              onChange={(e) => patch({ maxPlayersLimit: Number(e.target.value) })}
            >
              {[8, 12, 16, 20].map((n) => (
                <option key={n} value={n}>{n} Players</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Data & Storage */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: '1rem' }}>{t.settings.dataPrivacy}</h2>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={handleExport}>
            <Download size={16} /> {t.settings.exportData}
          </button>

          <label className="btn btn-secondary" style={{ flex: 1, cursor: 'pointer' }}>
            <Upload size={16} /> {t.settings.importData}
            <input
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImport(file);
              }}
            />
          </label>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ color: 'var(--accent-crimson)', borderColor: 'rgba(255,46,84,0.3)' }}
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={16} /> {t.settings.clearData}
          </button>
        ) : (
          <div className="surface-elevated" style={{ padding: 12, borderColor: 'var(--accent-crimson)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-crimson)', fontSize: '0.86rem' }}>
              <AlertTriangle size={18} />
              <span>This permanently deletes custom packs, stats, groups, and word history.</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setConfirmClear(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                style={{ flex: 1 }}
                onClick={async () => {
                  await onClearAllData();
                  setConfirmClear(false);
                  setStatusMsg('All local data cleared.');
                }}
              >
                Delete Everything
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <div style={{ fontSize: '0.84rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
            {statusMsg}
          </div>
        )}
      </section>
    </div>
  );
};
