import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Dices,
  Flame,
  Pencil,
  Play,
  Plus,
  Save,
  Shield,
  Shuffle,
  Sliders,
  Sparkles,
  Trash2,
  UserPlus,
  Users
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import {
  AVATAR_OPTIONS,
  RANDOM_PLAYER_NAMES,
  ROUND_MODIFIERS
} from '../../engine/constants';
import { sanitizeText, validateSetup } from '../../engine/validation';
import { countAvailableWords, getDeckStats } from '../../engine/wordEngine';
import type { UITranslations } from '../../i18n/translations';
import type {
  DifficultyFilter,
  GameConfig,
  GameMode,
  HintAssistance,
  LanguageCode,
  Player,
  PlayerGroup,
  RoundModifierId,
  SpecialRole,
  TournamentFormat,
  UsedWordHistory,
  VotingMethod,
  WordEntry,
  WordPack
} from '../../types/game';
import { CategoryIcon } from '../ui/CategoryIcon';
import { LoungeSwitch, ScreenHeader } from '../ui/GameLoungePrimitives';

interface SetupScreenProps {
  t: UITranslations;
  language: LanguageCode;
  players: Player[];
  config: GameConfig;
  playerGroups: PlayerGroup[];
  builtInWords: WordEntry[];
  customPacks: WordPack[];
  usedHistory: UsedWordHistory;
  onChangePlayers: (players: Player[]) => void;
  onChangeConfig: (config: GameConfig) => void;
  onSaveGroup: (name: string, players: Player[]) => void;
  onRenameGroup: (groupId: string, newName: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onStartMatch: () => void;
  onBack: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  t,
  language,
  players,
  config,
  playerGroups,
  builtInWords,
  customPacks,
  usedHistory,
  onChangePlayers,
  onChangeConfig,
  onSaveGroup,
  onRenameGroup,
  onDeleteGroup,
  onStartMatch,
  onBack
}) => {
  const [newName, setNewName] = useState('');
  const [groupNameInput, setGroupNameInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState('');

  const availableWordsCount = useMemo(
    () =>
      countAvailableWords(
        config.selectedCategoryIds,
        config.selectedCustomPackIds,
        builtInWords,
        customPacks,
        usedHistory,
        config.difficulty
      ),
    [config, builtInWords, customPacks, usedHistory]
  );

  const validation = useMemo(
    () => validateSetup(players, config, availableWordsCount),
    [players, config, availableWordsCount]
  );

  const handleAddPlayer = (customName?: string) => {
    if (players.length >= config.maxPlayers) return;
    const raw = customName ?? newName;
    const clean = sanitizeText(raw);
    if (!clean) return;
    const avatar = AVATAR_OPTIONS[players.length % AVATAR_OPTIONS.length];
    onChangePlayers([
      ...players,
      { id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: clean, avatar }
    ]);
    if (!customName) setNewName('');
  };

  const handleAddRandomPlayer = () => {
    const existing = new Set(players.map((p) => p.name.toLowerCase()));
    const unused = RANDOM_PLAYER_NAMES.filter((n) => !existing.has(n.toLowerCase()));
    const pick = unused[0] ?? `Player ${players.length + 1}`;
    handleAddPlayer(pick);
  };

  const handleUpdatePlayer = (id: string, patch: Partial<Player>) => {
    onChangePlayers(players.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleRemovePlayer = (id: string) => {
    onChangePlayers(players.filter((p) => p.id !== id));
  };

  const handleMovePlayer = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= players.length) return;
    const copy = [...players];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChangePlayers(copy);
  };

  const toggleCategory = (catId: string) => {
    const exists = config.selectedCategoryIds.includes(catId);
    onChangeConfig({
      ...config,
      selectedCategoryIds: exists
        ? config.selectedCategoryIds.filter((id) => id !== catId)
        : [...config.selectedCategoryIds, catId]
    });
  };

  const toggleCustomPack = (packId: string) => {
    const exists = config.selectedCustomPackIds.includes(packId);
    onChangeConfig({
      ...config,
      selectedCustomPackIds: exists
        ? config.selectedCustomPackIds.filter((id) => id !== packId)
        : [...config.selectedCustomPackIds, packId]
    });
  };

  const toggleSpecialRole = (role: SpecialRole) => {
    const exists = config.specialRoles.includes(role);
    onChangeConfig({
      ...config,
      specialRoles: exists
        ? config.specialRoles.filter((r) => r !== role)
        : [...config.specialRoles, role]
    });
  };

  const toggleModifier = (mod: RoundModifierId) => {
    const exists = config.enabledModifiers.includes(mod);
    onChangeConfig({
      ...config,
      enabledModifiers: exists
        ? config.enabledModifiers.filter((m) => m !== mod)
        : [...config.enabledModifiers, mod]
    });
  };

  const handleRandomizeSetup = () => {
    const nonEmptyCats = CATEGORIES.filter(
      (c) => getDeckStats(c.id, builtInWords, usedHistory, config.difficulty).remaining > 0
    );
    const catPool = nonEmptyCats.length > 0 ? nonEmptyCats : CATEGORIES;
    const shuffledCats = [...catPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const maxSafeImposters = Math.max(1, Math.min(2, Math.floor((players.length - 1) / 3)));
    const impCount = Math.max(1, Math.min(maxSafeImposters, Math.floor(Math.random() * maxSafeImposters) + 1));
    const modKeys = Object.keys(ROUND_MODIFIERS) as RoundModifierId[];
    const randomMod = Math.random() < 0.5 ? [modKeys[Math.floor(Math.random() * modKeys.length)]] : [];

    onChangeConfig({
      ...config,
      selectedCategoryIds: shuffledCats.map((c) => c.id),
      imposterCount: impCount,
      enabledModifiers: randomMod
    });
  };

  const maxImpostersAllowed = Math.max(1, Math.floor((players.length - 1) / 2));

  const modeMeta: Array<{
    id: GameMode;
    label: string;
    accent: string;
    bg: string;
    border: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'classic',
      label: t.home.classicName,
      accent: 'var(--accent-cyan)',
      bg: 'var(--accent-cyan-dim)',
      border: 'var(--accent-cyan-border)',
      icon: <Shield size={16} />
    },
    {
      id: 'undercover',
      label: t.home.undercoverName,
      accent: 'var(--accent-gold)',
      bg: 'var(--accent-gold-dim)',
      border: 'var(--accent-gold-border)',
      icon: <Sparkles size={16} />
    },
    {
      id: 'chaos',
      label: t.home.chaosName,
      accent: 'var(--accent-crimson)',
      bg: 'var(--accent-crimson-dim)',
      border: 'var(--accent-crimson-border)',
      icon: <Flame size={16} />
    }
  ];

  const difficultyOptions: Array<[DifficultyFilter, string]> = [
    ['mixed', t.setup.diffMixed],
    ['easy', t.setup.diffEasy],
    ['medium', t.setup.diffMedium],
    ['hard', t.setup.diffHard]
  ];

  const tournamentOptions: Array<[TournamentFormat, string]> = [
    ['single', t.setup.formatSingle],
    ['bo3', t.setup.formatBo3],
    ['bo5', t.setup.formatBo5],
    ['bo7', t.setup.formatBo7],
    ['endless', t.setup.formatEndless]
  ];

  const specialRoleOptions: Array<[SpecialRole, string]> = [
    ['mr_white', t.setup.roleMrWhite],
    ['jester', t.setup.roleJester],
    ['detective', t.setup.roleDetective]
  ];

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <ScreenHeader
        title={t.setup.title}
        backLabel={t.common.back}
        onBack={onBack}
        rightSlot={
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleRandomizeSetup}>
            <Dices size={16} color="var(--accent-gold)" />
            {t.setup.randomizeSetup}
          </button>
        }
      />

      {/* 1. PLAYERS & CREW */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="section-header">
          <h2 style={{ fontSize: '1.06rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--accent-cyan)" />
            {t.setup.playersSection}
            <span className="pill-badge pill-cyan tabular-nums">
              {players.length}/{config.maxPlayers}
            </span>
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={players.length >= config.maxPlayers}
            onClick={handleAddRandomPlayer}
          >
            <UserPlus size={15} />
            {t.setup.randomName}
          </button>
        </div>

        {/* Saved Crew Presets */}
        <div className="surface-elevated" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="section-kicker">{t.setup.presetsTitle}</div>
          {playerGroups.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {playerGroups.map((grp) => (
                <div
                  key={grp.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 6px',
                    borderRadius: 12,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  {editingGroupId === grp.id ? (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <input
                        className="input-field"
                        style={{ minHeight: 40, padding: '6px 10px', width: 132, fontSize: '0.86rem' }}
                        value={editingGroupName}
                        onChange={(e) => setEditingGroupName(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-icon"
                        aria-label={t.common.save}
                        onClick={() => {
                          if (editingGroupName.trim()) {
                            onRenameGroup(grp.id, editingGroupName.trim());
                          }
                          setEditingGroupId(null);
                        }}
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ border: 'none', padding: '6px 10px' }}
                        onClick={() => onChangePlayers(grp.players.map((p) => ({ ...p })))}
                      >
                        {grp.name} ({grp.players.length})
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        aria-label={`Rename ${grp.name}`}
                        onClick={() => {
                          setEditingGroupId(grp.id);
                          setEditingGroupName(grp.name);
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--accent-crimson)' }}
                        aria-label={`Delete ${grp.name}`}
                        onClick={() => onDeleteGroup(grp.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input-field"
              style={{ flex: '1 1 180px' }}
              placeholder={t.setup.groupNamePlaceholder}
              value={groupNameInput}
              onChange={(e) => setGroupNameInput(e.target.value)}
              maxLength={32}
            />
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flexShrink: 0 }}
              disabled={!groupNameInput.trim() || players.length < 3}
              onClick={() => {
                onSaveGroup(groupNameInput.trim(), players);
                setGroupNameInput('');
              }}
            >
              <Save size={16} />
              {t.setup.saveGroup}
            </button>
          </div>
        </div>

        {/* Add Player Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddPlayer();
          }}
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
        >
          <input
            type="text"
            className="input-field"
            style={{ flex: '1 1 180px' }}
            placeholder={t.setup.playerPlaceholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={24}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flexShrink: 0 }}
            disabled={!newName.trim() || players.length >= config.maxPlayers}
          >
            <Plus size={18} />
            {t.setup.addPlayer}
          </button>
        </form>

        {/* Player Rows — Wrap cleanly on 360px phones while keeping >=44px targets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {players.map((p, idx) => (
            <div
              key={p.id}
              className="surface-elevated"
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                padding: '8px 10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 190px', minWidth: 0 }}>
                <button
                  type="button"
                  aria-label={`Cycle avatar for ${p.name}`}
                  className="btn btn-secondary btn-icon"
                  style={{ fontSize: '1.3rem', flexShrink: 0 }}
                  onClick={() => {
                    const curIdx = AVATAR_OPTIONS.indexOf(p.avatar);
                    const nextAvatar = AVATAR_OPTIONS[(curIdx + 1) % AVATAR_OPTIONS.length];
                    handleUpdatePlayer(p.id, { avatar: nextAvatar });
                  }}
                >
                  {p.avatar}
                </button>

                <input
                  type="text"
                  aria-label={`Player ${idx + 1} name`}
                  className="input-field"
                  style={{ flex: 1, minWidth: 0 }}
                  value={p.name}
                  onChange={(e) => handleUpdatePlayer(p.id, { name: e.target.value })}
                  maxLength={24}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  disabled={idx === 0}
                  onClick={() => handleMovePlayer(idx, -1)}
                  aria-label={`Move ${p.name} up`}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  disabled={idx === players.length - 1}
                  onClick={() => handleMovePlayer(idx, 1)}
                  aria-label={`Move ${p.name} down`}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-icon"
                  onClick={() => handleRemovePlayer(p.id)}
                  aria-label={`Remove ${p.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. GAME MODE & ROLES */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="section-header">
          <h2 style={{ fontSize: '1.06rem' }}>{t.setup.modeSection}</h2>
          <span className="section-kicker">{t.setup.rolesSubtitle}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: 8 }}>
          {modeMeta.map((mode) => {
            const active = config.mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChangeConfig({
                    ...config,
                    mode: mode.id,
                    imposterCount: mode.id === 'undercover' ? 0 : Math.max(1, config.imposterCount),
                    undercoverCount: mode.id === 'undercover' ? Math.max(1, config.undercoverCount) : 0
                  })
                }
                className="btn"
                style={{
                  minHeight: 50,
                  padding: '10px 12px',
                  background: active ? mode.bg : 'var(--bg-elevated)',
                  borderColor: active ? mode.border : 'var(--border-subtle)',
                  color: active ? mode.accent : 'var(--text-primary)'
                }}
              >
                {active ? <Check size={15} /> : mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {config.mode === 'classic' && t.home.classicDesc}
          {config.mode === 'undercover' && t.home.undercoverDesc}
          {config.mode === 'chaos' && t.home.chaosDesc}
        </p>

        {/* Role Counters */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {config.mode !== 'undercover' && (
            <div
              className="surface-elevated"
              style={{
                flex: '1 1 200px',
                padding: '10px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.setup.impostersLabel}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {t.setup.maxPrefix} {maxImpostersAllowed}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-icon"
                  aria-label={`${t.setup.impostersLabel} -`}
                  disabled={config.imposterCount <= 1}
                  onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount - 1 })}
                >
                  -
                </button>
                <span className="tabular-nums" style={{ fontWeight: 700, minWidth: 22, textAlign: 'center' }}>
                  {config.imposterCount}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-icon"
                  aria-label={`${t.setup.impostersLabel} +`}
                  disabled={config.imposterCount >= maxImpostersAllowed}
                  onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount + 1 })}
                >
                  +
                </button>
              </div>
            </div>
          )}

          {config.mode === 'undercover' && (
            <>
              <div
                className="surface-elevated"
                style={{
                  flex: '1 1 180px',
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.setup.undercoverLabel}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.setup.decoyWordNote}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    aria-label={`${t.setup.undercoverLabel} -`}
                    disabled={config.undercoverCount <= 1}
                    onClick={() => onChangeConfig({ ...config, undercoverCount: config.undercoverCount - 1 })}
                  >
                    -
                  </button>
                  <span className="tabular-nums" style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                    {config.undercoverCount}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    aria-label={`${t.setup.undercoverLabel} +`}
                    disabled={config.undercoverCount >= maxImpostersAllowed}
                    onClick={() => onChangeConfig({ ...config, undercoverCount: config.undercoverCount + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>

              <div
                className="surface-elevated"
                style={{
                  flex: '1 1 180px',
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.setup.extraImposters}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.setup.optionalLabel}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    aria-label={`${t.setup.extraImposters} -`}
                    disabled={config.imposterCount <= 0}
                    onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount - 1 })}
                  >
                    -
                  </button>
                  <span className="tabular-nums" style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                    {config.imposterCount}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    aria-label={`${t.setup.extraImposters} +`}
                    disabled={config.imposterCount + config.undercoverCount >= maxImpostersAllowed}
                    onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. WORD DECK */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="section-header">
          <h2 style={{ fontSize: '1.06rem' }}>
            {t.setup.categoriesSection}{' '}
            <span className="pill-badge tabular-nums">
              {config.selectedCategoryIds.length + config.selectedCustomPackIds.length}
            </span>
          </h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onChangeConfig({ ...config, selectedCategoryIds: CATEGORIES.map((c) => c.id) })}
            >
              {t.setup.selectAll}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onChangeConfig({ ...config, selectedCategoryIds: [], selectedCustomPackIds: [] })}
            >
              {t.setup.clearAll}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const picks = [...CATEGORIES].sort(() => Math.random() - 0.5).slice(0, 4).map((c) => c.id);
                onChangeConfig({ ...config, selectedCategoryIds: picks });
              }}
            >
              <Shuffle size={14} /> {t.setup.randomPick}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(142px, 1fr))', gap: 8 }}>
          {CATEGORIES.map((cat) => {
            const selected = config.selectedCategoryIds.includes(cat.id);
            const stats = getDeckStats(cat.id, builtInWords, usedHistory, config.difficulty);
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleCategory(cat.id)}
                className="surface-elevated"
                style={{
                  minHeight: 74,
                  padding: '10px 11px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                  background: selected ? 'var(--accent-cyan-dim)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <CategoryIcon name={cat.icon} size={18} color={selected ? 'var(--accent-cyan)' : 'var(--text-secondary)'} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        color: stats.exhausted ? 'var(--accent-crimson)' : 'var(--text-muted)'
                      }}
                    >
                      {stats.remaining}/{stats.total}
                    </span>
                    {selected && <Check size={14} color="var(--accent-cyan)" />}
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-primary)', lineHeight: 1.25 }}>
                  {language === 'hi' ? cat.nameHi : cat.name}
                </div>
              </button>
            );
          })}
        </div>

        {customPacks.length > 0 && (
          <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--accent-gold)', marginBottom: 8 }}>
              {t.setup.customPacksHeading}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {customPacks.map((pack) => {
                const selected = config.selectedCustomPackIds.includes(pack.id);
                return (
                  <button
                    key={pack.id}
                    type="button"
                    aria-pressed={selected}
                    className={`btn btn-sm ${selected ? 'btn-gold' : 'btn-secondary'}`}
                    onClick={() => toggleCustomPack(pack.id)}
                  >
                    {selected && <Check size={14} />}
                    {pack.name} ({pack.words.length})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 4. DIFFICULTY, ASSISTANCE & TOURNAMENT */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>{t.setup.difficultySection}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(74px, 1fr))', gap: 6 }}>
            {difficultyOptions.map(([diff, label]) => (
              <button
                key={diff}
                type="button"
                aria-pressed={config.difficulty === diff}
                className={`btn btn-sm ${config.difficulty === diff ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => onChangeConfig({ ...config, difficulty: diff })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>{t.setup.assistanceSection}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))', gap: 6 }}>
            {(['hardcore', 'standard', 'assisted'] as HintAssistance[]).map((assist) => (
              <button
                key={assist}
                type="button"
                aria-pressed={config.hintAssistance === assist}
                className={`btn btn-sm ${config.hintAssistance === assist ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => onChangeConfig({ ...config, hintAssistance: assist })}
              >
                {t.setup[assist]}
              </button>
            ))}
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {config.hintAssistance === 'hardcore' && t.setup.hardcoreDesc}
            {config.hintAssistance === 'standard' && t.setup.standardDesc}
            {config.hintAssistance === 'assisted' && t.setup.assistedDesc}
          </p>
        </div>

        <div>
          <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>{t.setup.tournamentSection}</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tournamentOptions.map(([fmt, label]) => (
              <button
                key={fmt}
                type="button"
                aria-pressed={config.tournamentFormat === fmt}
                className={`btn btn-sm ${config.tournamentFormat === fmt ? 'btn-gold' : 'btn-secondary'}`}
                onClick={() => onChangeConfig({ ...config, tournamentFormat: fmt })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. COLLAPSIBLE ADVANCED RULES */}
      <section className="surface-card">
        <button
          type="button"
          aria-expanded={showAdvanced}
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            width: '100%',
            minHeight: 44,
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            padding: 0,
            textAlign: 'left'
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={18} color="var(--accent-gold)" />
            {t.setup.advancedSettings}
          </span>
          {showAdvanced ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {showAdvanced && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
                {t.setup.clueRounds}
                <select
                  className="input-field"
                  value={config.clueRounds}
                  onChange={(e) => onChangeConfig({ ...config, clueRounds: Number(e.target.value) })}
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>
                      {n} {n > 1 ? t.common.roundsWord : t.common.roundWord}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
                {t.setup.clueTimer}
                <select
                  className="input-field"
                  value={config.clueTimerSeconds}
                  onChange={(e) => onChangeConfig({ ...config, clueTimerSeconds: Number(e.target.value) })}
                >
                  {[10, 15, 20, 30, 45].map((s) => (
                    <option key={s} value={s}>{s}s</option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', fontWeight: 600 }}>
                {t.setup.discussionTimer}
                <select
                  className="input-field"
                  value={config.discussionTimerSeconds}
                  onChange={(e) => onChangeConfig({ ...config, discussionTimerSeconds: Number(e.target.value) })}
                >
                  {[60, 120, 180, 240].map((s) => (
                    <option key={s} value={s}>
                      {s / 60} {t.setup.minUnit}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 8 }}>{t.setup.votingMethod}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                {([
                  ['secret_ballot', t.setup.secretBallot],
                  ['consensus', t.setup.consensusVote]
                ] as Array<[VotingMethod, string]>).map(([method, label]) => (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={config.votingMethod === method}
                    className={`btn btn-sm ${config.votingMethod === method ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onChangeConfig({ ...config, votingMethod: method })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {config.mode === 'chaos' && (
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem', fontWeight: 600 }}>
                <span>
                  {t.setup.chaosChance}: <strong className="tabular-nums">{config.chaosProbability}%</strong>
                </span>
                <input
                  type="range"
                  className="range-slider"
                  min={0}
                  max={100}
                  step={5}
                  value={config.chaosProbability}
                  onChange={(e) => onChangeConfig({ ...config, chaosProbability: Number(e.target.value) })}
                />
              </label>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {(
                [
                  ['lastChanceWordSteal', t.setup.lastChanceSteal],
                  ['tabooMode', t.setup.tabooMode],
                  ['preventImposterFirst', t.setup.preventImposterFirst],
                  ['autoAdvanceClueTimer', t.setup.autoAdvanceTimer],
                  ['randomizeModifier', t.setup.randomizeModifier]
                ] as Array<[keyof GameConfig, string]>
              ).map(([key, label]) => (
                <LoungeSwitch
                  key={key}
                  label={label}
                  checked={Boolean(config[key])}
                  onChange={(checked) => onChangeConfig({ ...config, [key]: checked })}
                />
              ))}
            </div>

            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 8 }}>
                {t.setup.specialRoles}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {specialRoleOptions.map(([role, label]) => {
                  const active = config.specialRoles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      aria-pressed={active}
                      disabled={players.length < 5}
                      className={`btn btn-sm ${active ? 'btn-gold' : 'btn-secondary'}`}
                      onClick={() => toggleSpecialRole(role)}
                    >
                      {active && <Check size={14} />}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 8 }}>
                {t.setup.roundModifiers}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(Object.keys(ROUND_MODIFIERS) as RoundModifierId[]).map((modId) => {
                  const active = config.enabledModifiers.includes(modId);
                  return (
                    <button
                      key={modId}
                      type="button"
                      aria-pressed={active}
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleModifier(modId)}
                    >
                      {language === 'hi' ? ROUND_MODIFIERS[modId].nameHi : ROUND_MODIFIERS[modId].name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 6. MISSION BRIEFING & VALIDATION */}
      <section className="surface-elevated" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="section-kicker" style={{ color: 'var(--accent-cyan)' }}>
          {t.setup.readySummary}
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>
          {players.length} {t.common.playersUnit} · {config.mode.toUpperCase()} ·{' '}
          {config.mode === 'undercover'
            ? `${config.undercoverCount} ${t.setup.undercoverLabel}`
            : `${config.imposterCount} ${t.setup.impostersLabel}`}{' '}
          · <span className="tabular-nums">{availableWordsCount}</span> {t.setup.unplayedWordsLabel} ·{' '}
          {config.tournamentFormat.toUpperCase()}
        </div>

        {validation.errors.map((err) => (
          <div
            key={err}
            role="alert"
            className="surface-card"
            style={{
              padding: '10px 12px',
              borderColor: 'var(--accent-crimson-border)',
              background: 'var(--accent-crimson-dim)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--accent-crimson)',
              fontSize: '0.85rem',
              fontWeight: 600
            }}
          >
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{err}</span>
          </div>
        ))}
        {validation.warnings.map((warn) => (
          <div
            key={warn}
            className="surface-card"
            style={{
              padding: '10px 12px',
              borderColor: 'var(--accent-gold-border)',
              background: 'var(--accent-gold-dim)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--accent-gold)',
              fontSize: '0.83rem',
              fontWeight: 600
            }}
          >
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{warn}</span>
          </div>
        ))}
      </section>

      <div className="sticky-bottom-bar">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={!validation.valid}
          onClick={onStartMatch}
        >
          <Play size={20} fill="currentColor" />
          {t.setup.startMatch}
        </button>
      </div>
    </div>
  );
};
