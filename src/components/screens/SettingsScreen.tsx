import React, { useState } from 'react';
import { Download, Globe, Moon, Sliders, Sun, Trash2, Upload, Volume2 } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import { exportFullBackup, importFullBackup } from '../../services/storage';
import type {
  GameMode,
  HintAssistance,
  UserSettings,
  VotingMethod
} from '../../types/game';
import { LoungeSwitch, ScreenHeader } from '../ui/GameLoungePrimitives';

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
  const [statusMessage, setStatusMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const handleExportBackup = async () => {
    const json = await exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `desi-imposter-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ text: t.settings.statusBackupExported, tone: 'ok' });
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const result = await importFullBackup(text);
      if (!result.ok) {
        setStatusMessage({
          text: result.error
            ? `${t.settings.statusImportFailed} (${result.error})`
            : t.settings.statusImportFailed,
          tone: 'error'
        });
        return;
      }
      await onReloadAfterImport();
      setStatusMessage({ text: t.settings.statusBackupImported, tone: 'ok' });
    } catch {
      setStatusMessage({ text: t.settings.statusImportFailed, tone: 'error' });
    }
  };

  const handleClearAll = async () => {
    await onClearAllData();
    setConfirmClear(false);
    setStatusMessage({ text: t.settings.statusDataCleared, tone: 'ok' });
  };

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <ScreenHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        backLabel={t.common.back}
        onBack={onBack}
      />

      {/* Appearance & Language */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={18} color="var(--accent-cyan)" />
          {t.settings.appearance}
        </h2>

        <div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 6 }}>
            {t.settings.language}
          </div>
          <div className="segmented-group" role="group" aria-label={t.settings.language}>
            <button
              type="button"
              aria-pressed={settings.language === 'en'}
              className="segmented-item"
              onClick={() => onUpdateSettings({ ...settings, language: 'en' })}
            >
              English
            </button>
            <button
              type="button"
              aria-pressed={settings.language === 'hi'}
              className="segmented-item"
              onClick={() => onUpdateSettings({ ...settings, language: 'hi' })}
            >
              हिन्दी (Hindi)
            </button>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 6 }}>
            {t.settings.themeLabel}
          </div>
          <div className="segmented-group" role="group" aria-label={t.settings.themeLabel}>
            <button
              type="button"
              aria-pressed={settings.theme === 'dark'}
              className="segmented-item"
              onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
            >
              <Moon size={16} /> {t.settings.themeDark}
            </button>
            <button
              type="button"
              aria-pressed={settings.theme === 'light'}
              className="segmented-item"
              onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
            >
              <Sun size={16} /> {t.settings.themeLight}
            </button>
          </div>
        </div>

        <LoungeSwitch
          label={t.settings.reducedMotion}
          checked={settings.reducedMotion}
          onChange={(reducedMotion) => onUpdateSettings({ ...settings, reducedMotion })}
        />
      </section>

      {/* Sound & Haptics */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Volume2 size={18} color="var(--accent-gold)" />
          {t.settings.soundHaptics}
        </h2>

        <LoungeSwitch
          label={t.settings.soundEffects}
          checked={settings.soundEnabled}
          onChange={(soundEnabled) => onUpdateSettings({ ...settings, soundEnabled })}
        />

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.88rem', fontWeight: 600, padding: '6px 0' }}>
          <span>
            {t.settings.volume}: <strong className="tabular-nums">{Math.round(settings.soundVolume * 100)}%</strong>
          </span>
          <input
            type="range"
            className="range-slider"
            min={0}
            max={1}
            step={0.05}
            value={settings.soundVolume}
            onChange={(e) => onUpdateSettings({ ...settings, soundVolume: Number(e.target.value) })}
          />
        </label>

        <LoungeSwitch
          label={t.settings.ambience}
          checked={settings.ambienceEnabled}
          onChange={(ambienceEnabled) => onUpdateSettings({ ...settings, ambienceEnabled })}
        />

        <LoungeSwitch
          label={t.settings.haptics}
          checked={settings.hapticsEnabled}
          onChange={(hapticsEnabled) => onUpdateSettings({ ...settings, hapticsEnabled })}
        />
      </section>

      {/* Default Gameplay Preferences */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sliders size={18} color="var(--accent-cyan)" />
          {t.settings.gameplay}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.defaultMode}
            <select
              className="input-field"
              value={settings.defaultMode}
              onChange={(e) => onUpdateSettings({ ...settings, defaultMode: e.target.value as GameMode })}
            >
              <option value="classic">{t.home.classicName}</option>
              <option value="undercover">{t.home.undercoverName}</option>
              <option value="chaos">{t.home.chaosName}</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.defaultVoting}
            <select
              className="input-field"
              value={settings.defaultVotingMethod}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultVotingMethod: e.target.value as VotingMethod })
              }
            >
              <option value="secret_ballot">{t.setup.secretBallot}</option>
              <option value="consensus">{t.setup.consensusVote}</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.defaultDifficulty}
            <select
              className="input-field"
              value={settings.defaultDifficulty}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultDifficulty: e.target.value as UserSettings['defaultDifficulty']
                })
              }
            >
              <option value="mixed">{t.setup.diffMixed}</option>
              <option value="easy">{t.setup.diffEasy}</option>
              <option value="medium">{t.setup.diffMedium}</option>
              <option value="hard">{t.setup.diffHard}</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.defaultAssistance}
            <select
              className="input-field"
              value={settings.defaultHintAssistance}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultHintAssistance: e.target.value as HintAssistance })
              }
            >
              <option value="hardcore">{t.setup.hardcore}</option>
              <option value="standard">{t.setup.standard}</option>
              <option value="assisted">{t.setup.assisted}</option>
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.defaultClueTimer}
            <select
              className="input-field"
              value={settings.defaultClueTimer}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultClueTimer: Number(e.target.value) })
              }
            >
              {[10, 15, 20, 30, 45].map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
            {t.settings.maxPlayersLimit}
            <select
              className="input-field"
              value={settings.maxPlayersLimit}
              onChange={(e) =>
                onUpdateSettings({ ...settings, maxPlayersLimit: Number(e.target.value) })
              }
            >
              {[8, 12, 16, 20].map((m) => (
                <option key={m} value={m}>
                  {m} {t.common.playersUnit}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Storage & Backup */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: '1.05rem' }}>{t.settings.dataPrivacy}</h2>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" style={{ flex: '1 1 170px' }} onClick={handleExportBackup}>
            <Download size={16} />
            {t.settings.exportData}
          </button>

          <label className="btn btn-secondary" style={{ flex: '1 1 170px', cursor: 'pointer' }}>
            <Upload size={16} />
            {t.settings.importData}
            <input
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportBackup(f);
              }}
            />
          </label>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: statusMessage.tone === 'error' ? 'var(--accent-crimson)' : 'var(--accent-emerald)'
            }}
          >
            {statusMessage.text}
          </div>
        )}

        {!confirmClear ? (
          <button
            type="button"
            className="btn btn-danger-ghost"
            style={{ marginTop: 6 }}
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={16} />
            {t.settings.clearData}
          </button>
        ) : (
          <div
            className="surface-elevated"
            style={{
              padding: 14,
              borderColor: 'var(--accent-crimson-border)',
              background: 'var(--accent-crimson-dim)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10
            }}
          >
            <div style={{ fontSize: '0.86rem', color: 'var(--accent-crimson)', fontWeight: 600 }}>
              {t.settings.deleteConfirmPrompt}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setConfirmClear(false)}
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                className="btn btn-crimson"
                style={{ flex: 1 }}
                onClick={handleClearAll}
              >
                {t.settings.confirmDeleteAll}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
