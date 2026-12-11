import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Dices,
  Play,
  Plus,
  Save,
  Shuffle,
  Sliders,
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

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back">
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ fontSize: '1.35rem' }}>{t.setup.title}</h1>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleRandomizeSetup}>
          <Dices size={16} color="var(--accent-gold)" />
          {t.setup.randomizeSetup}
        </button>
      </div>

      {/* A. Saved Crew Presets */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--accent-cyan)" />
            {t.setup.presetsTitle}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {playerGroups.map((grp) => (
            <div
              key={grp.id}
              className="surface-elevated"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 10px',
                borderRadius: 12
              }}
            >
              {editingGroupId === grp.id ? (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  <input
                    className="input-field"
                    style={{ minHeight: 30, padding: '4px 8px', width: 120, fontSize: '0.82rem' }}
                    value={editingGroupName}
                    onChange={(e) => setEditingGroupName(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ minHeight: 30, padding: '4px 8px' }}
                    onClick={() => {
                      if (editingGroupName.trim()) {
                        onRenameGroup(grp.id, editingGroupName.trim());
                      }
                      setEditingGroupId(null);
                    }}
                  >
                    <Check size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onChangePlayers(grp.players.map((p) => ({ ...p })))}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    {grp.name} ({grp.players.length})
                  </button>
                  <button
                    type="button"
                    aria-label={`Rename ${grp.name}`}
                    onClick={() => {
                      setEditingGroupId(grp.id);
                      setEditingGroupName(grp.name);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '0.74rem'
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${grp.name}`}
                    onClick={() => onDeleteGroup(grp.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-crimson)',
                      cursor: 'pointer',
                      padding: 2
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="input-field"
            placeholder={t.setup.groupNamePlaceholder}
            value={groupNameInput}
            onChange={(e) => setGroupNameInput(e.target.value)}
            maxLength={32}
          />
          <button
            type="button"
            className="btn btn-secondary"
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
      </section>

      {/* B. Players List */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.02rem' }}>
            {t.setup.playersSection} ({players.length}/{config.maxPlayers})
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

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddPlayer();
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            type="text"
            className="input-field"
            placeholder={t.setup.playerPlaceholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={24}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!newName.trim() || players.length >= config.maxPlayers}
          >
            <Plus size={18} />
            {t.setup.addPlayer}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {players.map((p, idx) => (
            <div
              key={p.id}
              className="surface-elevated"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px'
              }}
            >
              <button
                type="button"
                aria-label={`Cycle avatar for ${p.name}`}
                onClick={() => {
                  const curIdx = AVATAR_OPTIONS.indexOf(p.avatar);
                  const nextAvatar = AVATAR_OPTIONS[(curIdx + 1) % AVATAR_OPTIONS.length];
                  handleUpdatePlayer(p.id, { avatar: nextAvatar });
                }}
                style={{
                  fontSize: '1.3rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                  width: 38,
                  height: 38,
                  cursor: 'pointer'
                }}
              >
                {p.avatar}
              </button>

              <input
                type="text"
                aria-label={`Player ${idx + 1} name`}
                className="input-field"
                style={{ minHeight: 38, padding: '6px 10px', flex: 1 }}
                value={p.name}
                onChange={(e) => handleUpdatePlayer(p.id, { name: e.target.value })}
                maxLength={24}
              />

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: 34, padding: '4px 6px' }}
                disabled={idx === 0}
                onClick={() => handleMovePlayer(idx, -1)}
                aria-label={`Move ${p.name} up`}
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: 34, padding: '4px 6px' }}
                disabled={idx === players.length - 1}
                onClick={() => handleMovePlayer(idx, 1)}
                aria-label={`Move ${p.name} down`}
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: 34, padding: '4px 6px', color: 'var(--accent-crimson)' }}
                onClick={() => handleRemovePlayer(p.id)}
                aria-label={`Remove ${p.name}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* C. Game Mode & Threats */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1.02rem' }}>{t.setup.modeSection}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {(['classic', 'undercover', 'chaos'] as GameMode[]).map((mode) => {
            const active = config.mode === mode;
            const color =
              mode === 'classic'
                ? 'var(--accent-cyan)'
                : mode === 'undercover'
                  ? 'var(--accent-gold)'
                  : 'var(--accent-crimson)';
            return (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onChangeConfig({
                    ...config,
                    mode,
                    imposterCount: mode === 'undercover' ? 0 : Math.max(1, config.imposterCount),
                    undercoverCount: mode === 'undercover' ? Math.max(1, config.undercoverCount) : 0
                  })
                }
                className="surface-elevated"
                style={{
                  padding: '12px 8px',
                  cursor: 'pointer',
                  borderColor: active ? color : 'var(--border-subtle)',
                  background: active ? 'rgba(255,255,255,0.06)' : undefined,
                  color: active ? color : 'var(--text-primary)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  textTransform: 'capitalize'
                }}
              >
                {mode}
              </button>
            );
          })}
        </div>

        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          {config.mode === 'classic' && t.home.classicDesc}
          {config.mode === 'undercover' && t.home.undercoverDesc}
          {config.mode === 'chaos' && t.home.chaosDesc}
        </p>

        {/* Imposter & Undercover Counters */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 4 }}>
          {config.mode !== 'undercover' && (
            <div className="surface-elevated" style={{ flex: 1, minWidth: 160, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.setup.impostersLabel}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Max {maxImpostersAllowed}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={config.imposterCount <= 1}
                  onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount - 1 })}
                >
                  -
                </button>
                <span className="tabular-nums" style={{ fontWeight: 700, minWidth: 18, textAlign: 'center' }}>
                  {config.imposterCount}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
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
              <div className="surface-elevated" style={{ flex: 1, minWidth: 150, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.setup.undercoverLabel}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Decoy Word</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={config.undercoverCount <= 1}
                    onClick={() => onChangeConfig({ ...config, undercoverCount: config.undercoverCount - 1 })}
                  >
                    -
                  </button>
                  <span className="tabular-nums" style={{ fontWeight: 700 }}>{config.undercoverCount}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={config.undercoverCount >= maxImpostersAllowed}
                    onClick={() => onChangeConfig({ ...config, undercoverCount: config.undercoverCount + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="surface-elevated" style={{ flex: 1, minWidth: 150, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Extra Imposters</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Optional</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={config.imposterCount <= 0}
                    onClick={() => onChangeConfig({ ...config, imposterCount: config.imposterCount - 1 })}
                  >
                    -
                  </button>
                  <span className="tabular-nums" style={{ fontWeight: 700 }}>{config.imposterCount}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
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

      {/* D. Word Categories */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: '1.02rem' }}>
            {t.setup.categoriesSection} ({config.selectedCategoryIds.length + config.selectedCustomPackIds.length})
          </h2>
          <div style={{ display: 'flex', gap: 6 }}>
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
          {CATEGORIES.map((cat) => {
            const selected = config.selectedCategoryIds.includes(cat.id);
            const stats = getDeckStats(cat.id, builtInWords, usedHistory, config.difficulty);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className="surface-elevated"
                style={{
                  padding: 10,
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: selected ? cat.accentColor : 'var(--border-subtle)',
                  background: selected ? 'rgba(0, 229, 255, 0.08)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <CategoryIcon name={cat.icon} size={18} color={selected ? cat.accentColor : 'var(--text-secondary)'} />
                  <span className="tabular-nums" style={{ fontSize: '0.72rem', color: stats.exhausted ? 'var(--accent-crimson)' : 'var(--text-muted)' }}>
                    {stats.remaining}/{stats.total}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-primary)', lineHeight: 1.25 }}>
                  {language === 'hi' ? cat.nameHi : cat.name}
                </div>
              </button>
            );
          })}
        </div>

        {customPacks.length > 0 && (
          <div style={{ marginTop: 6 }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent-gold)', marginBottom: 6 }}>
              Custom Word Packs
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {customPacks.map((pack) => {
                const selected = config.selectedCustomPackIds.includes(pack.id);
                return (
                  <button
                    key={pack.id}
                    type="button"
                    className={`btn btn-sm ${selected ? 'btn-gold' : 'btn-secondary'}`}
                    onClick={() => toggleCustomPack(pack.id)}
                  >
                    {pack.name} ({pack.words.length})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* E. Difficulty, Assistance & Tournament */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h3 style={{ fontSize: '0.94rem', marginBottom: 8 }}>{t.setup.difficultySection}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {(['mixed', 'easy', 'medium', 'hard'] as DifficultyFilter[]).map((diff) => (
              <button
                key={diff}
                type="button"
                className={`btn btn-sm ${config.difficulty === diff ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => onChangeConfig({ ...config, difficulty: diff })}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '0.94rem', marginBottom: 8 }}>{t.setup.assistanceSection}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {(['hardcore', 'standard', 'assisted'] as HintAssistance[]).map((assist) => (
              <button
                key={assist}
                type="button"
                className={`btn btn-sm ${config.hintAssistance === assist ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => onChangeConfig({ ...config, hintAssistance: assist })}
              >
                {t.setup[assist]}
              </button>
            ))}
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {config.hintAssistance === 'hardcore' && t.setup.hardcoreDesc}
            {config.hintAssistance === 'standard' && t.setup.standardDesc}
            {config.hintAssistance === 'assisted' && t.setup.assistedDesc}
          </p>
        </div>

        <div>
          <h3 style={{ fontSize: '0.94rem', marginBottom: 8 }}>{t.setup.tournamentSection}</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {([
              ['single', 'Single Round'],
              ['bo3', 'Best of 3'],
              ['bo5', 'Best of 5'],
              ['bo7', 'Best of 7'],
              ['endless', 'Endless']
            ] as Array<[TournamentFormat, string]>).map(([fmt, label]) => (
              <button
                key={fmt}
                type="button"
                className={`btn btn-sm ${config.tournamentFormat === fmt ? 'btn-gold' : 'btn-secondary'}`}
                onClick={() => onChangeConfig({ ...config, tournamentFormat: fmt })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* F. Expandable Advanced Settings */}
      <section className="surface-card">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            padding: 0
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={18} color="var(--accent-gold)" />
            {t.setup.advancedSettings}
          </span>
          {showAdvanced ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {showAdvanced && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
                {t.setup.clueRounds}
                <select
                  className="input-field"
                  value={config.clueRounds}
                  onChange={(e) => onChangeConfig({ ...config, clueRounds: Number(e.target.value) })}
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>{n} Round{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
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

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.84rem' }}>
                {t.setup.discussionTimer}
                <select
                  className="input-field"
                  value={config.discussionTimerSeconds}
                  onChange={(e) => onChangeConfig({ ...config, discussionTimerSeconds: Number(e.target.value) })}
                >
                  {[60, 120, 180, 240].map((s) => (
                    <option key={s} value={s}>{s / 60} min</option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 6 }}>{t.setup.votingMethod}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {([
                  ['secret_ballot', t.setup.secretBallot],
                  ['consensus', t.setup.consensusVote]
                ] as Array<[VotingMethod, string]>).map(([method, label]) => (
                  <button
                    key={method}
                    type="button"
                    className={`btn btn-sm ${config.votingMethod === method ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onChangeConfig({ ...config, votingMethod: method })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {config.mode === 'chaos' && (
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem' }}>
                <span>{t.setup.chaosChance}: <strong>{config.chaosProbability}%</strong></span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={config.chaosProbability}
                  onChange={(e) => onChangeConfig({ ...config, chaosProbability: Number(e.target.value) })}
                />
              </label>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['lastChanceWordSteal', t.setup.lastChanceSteal],
                ['tabooMode', t.setup.tabooMode],
                ['preventImposterFirst', t.setup.preventImposterFirst],
                ['autoAdvanceClueTimer', t.setup.autoAdvanceTimer],
                ['randomizeModifier', 'Randomize Round Modifier']
              ].map(([key, label]) => (
                <label
                  key={key}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', cursor: 'pointer' }}
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(config[key as keyof GameConfig])}
                    onChange={(e) =>
                      onChangeConfig({ ...config, [key]: e.target.checked })
                    }
                  />
                </label>
              ))}
            </div>

            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 6 }}>
                {t.setup.specialRoles}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {([
                  ['mr_white', 'Mr. White'],
                  ['jester', 'Jester'],
                  ['detective', 'Detective']
                ] as Array<[SpecialRole, string]>).map(([role, label]) => {
                  const active = config.specialRoles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={players.length < 5}
                      className={`btn btn-sm ${active ? 'btn-gold' : 'btn-secondary'}`}
                      onClick={() => toggleSpecialRole(role)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 6 }}>
                {t.setup.roundModifiers}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(Object.keys(ROUND_MODIFIERS) as RoundModifierId[]).map((modId) => {
                  const active = config.enabledModifiers.includes(modId);
                  return (
                    <button
                      key={modId}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleModifier(modId)}
                    >
                      {ROUND_MODIFIERS[modId].name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Setup Summary & Validation */}
      <section className="surface-elevated" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
          {t.setup.readySummary}
        </div>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {players.length} Players · {config.mode.toUpperCase()} ·{' '}
          {config.mode === 'undercover'
            ? `${config.undercoverCount} Undercover`
            : `${config.imposterCount} Imposter${config.imposterCount > 1 ? 's' : ''}`}{' '}
          · {availableWordsCount} unplayed words · {config.tournamentFormat.toUpperCase()}
        </div>

        {validation.errors.map((err) => (
          <div key={err} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-crimson)', fontSize: '0.84rem' }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{err}</span>
          </div>
        ))}
        {validation.warnings.map((warn) => (
          <div key={warn} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-gold)', fontSize: '0.82rem' }}>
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
