import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { SCHEMA_VERSION } from '../../engine/constants';
import { sanitizeText, validateImportedWordPack } from '../../engine/validation';
import { getDeckStats } from '../../engine/wordEngine';
import type { UITranslations } from '../../i18n/translations';
import { generateAIWordPack, type AIProvider } from '../../services/aiPackGenerator';
import type {
  Difficulty,
  LanguageCode,
  UsedWordHistory,
  WordEntry,
  WordPack
} from '../../types/game';
import { CategoryIcon } from '../ui/CategoryIcon';

interface WordPacksScreenProps {
  t: UITranslations;
  language: LanguageCode;
  initialTab?: 'builtin' | 'custom' | 'ai';
  builtInWords: WordEntry[];
  customPacks: WordPack[];
  usedHistory: UsedWordHistory;
  onResetDeck: (deckId: string) => void;
  onResetAllDecks: () => void;
  onSaveCustomPacks: (packs: WordPack[]) => void;
  onBack: () => void;
}

export const WordPacksScreen: React.FC<WordPacksScreenProps> = ({
  t,
  language,
  initialTab = 'builtin',
  builtInWords,
  customPacks,
  usedHistory,
  onResetDeck,
  onResetAllDecks,
  onSaveCustomPacks,
  onBack
}) => {
  const [tab, setTab] = useState<'builtin' | 'custom' | 'ai'>(initialTab);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Custom Pack Editor state
  const [editingPackId, setEditingPackId] = useState<string | null>(null);
  const [newPackName, setNewPackName] = useState('');
  const [newPackDesc, setNewPackDesc] = useState('');

  // Word editor inside custom pack
  const [wordText, setWordText] = useState('');
  const [decoyText, setDecoyText] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [hintText, setHintText] = useState('');
  const [tabooText, setTabooText] = useState('');
  const [editingWordId, setEditingWordId] = useState<string | null>(null);

  // Import JSON state
  const [importJsonText, setImportJsonText] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [copiedPackId, setCopiedPackId] = useState<string | null>(null);

  // AI Pack Generator state (API key held strictly in component memory)
  const [aiTheme, setAiTheme] = useState('');
  const [aiProvider, setAiProvider] = useState<AIProvider>('gemini');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPreviewPack, setAiPreviewPack] = useState<WordPack | null>(null);
  const [aiWarnings, setAiWarnings] = useState<string[]>([]);

  const activePack = customPacks.find((p) => p.id === editingPackId) ?? null;

  // Clear in-memory API key if the user leaves the AI screen
  useEffect(() => {
    return () => {
      setAiApiKey('');
    };
  }, []);

  const handleCreatePack = () => {
    const cleanName = sanitizeText(newPackName);
    if (!cleanName) return;
    if (customPacks.some((p) => p.name.toLowerCase() === cleanName.toLowerCase())) return;
    const now = new Date().toISOString();
    const pack: WordPack = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      description: sanitizeText(newPackDesc) || 'Custom group pack',
      isCustom: true,
      schemaVersion: SCHEMA_VERSION,
      words: [],
      createdAt: now,
      updatedAt: now
    };
    onSaveCustomPacks([...customPacks, pack]);
    setNewPackName('');
    setNewPackDesc('');
    setEditingPackId(pack.id);
  };

  const handleSaveWordToPack = () => {
    if (!activePack) return;
    const w = sanitizeText(wordText);
    const d = sanitizeText(decoyText);
    const h = sanitizeText(hintText);
    if (!w || !d || w.toLowerCase() === d.toLowerCase() || !h) return;

    const tabooWords = tabooText
      .split(',')
      .map((s) => sanitizeText(s))
      .filter(Boolean)
      .slice(0, 5);

    const updatedWords = editingWordId
      ? activePack.words.map((item) =>
          item.id === editingWordId
            ? { ...item, word: w, decoyWord: d, difficulty, vagueHint: h, tabooWords }
            : item
        )
      : [
          ...activePack.words,
          {
            id: `${activePack.id}_w_${Date.now()}`,
            categoryId: activePack.id,
            word: w,
            decoyWord: d,
            difficulty,
            vagueHint: h,
            tabooWords
          }
        ];

    onSaveCustomPacks(
      customPacks.map((p) =>
        p.id === activePack.id
          ? { ...p, words: updatedWords, updatedAt: new Date().toISOString() }
          : p
      )
    );

    setWordText('');
    setDecoyText('');
    setHintText('');
    setTabooText('');
    setEditingWordId(null);
  };

  const handleDeleteWord = (wordId: string) => {
    if (!activePack) return;
    onSaveCustomPacks(
      customPacks.map((p) =>
        p.id === activePack.id
          ? { ...p, words: p.words.filter((w) => w.id !== wordId), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleImportPack = (raw: string) => {
    setImportErrors([]);
    setImportSuccess(null);
    const res = validateImportedWordPack(
      raw,
      customPacks.map((p) => p.name)
    );
    if (!res.valid || !res.pack) {
      setImportErrors(res.errors);
      return;
    }
    onSaveCustomPacks([...customPacks, res.pack]);
    setImportJsonText('');
    setImportSuccess(`Imported "${res.pack.name}" with ${res.pack.words.length} words!`);
  };

  const handleDownloadPack = (pack: WordPack) => {
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pack.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPack = async (pack: WordPack) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(pack, null, 2));
      setCopiedPackId(pack.id);
      window.setTimeout(() => setCopiedPackId(null), 2000);
    } catch {
      // Ignore
    }
  };

  const handleGenerateAI = async () => {
    setAiError(null);
    setAiWarnings([]);
    setAiLoading(true);
    try {
      const res = await generateAIWordPack({
        theme: aiTheme,
        provider: aiProvider,
        apiKey: aiApiKey,
        wordCount: 30
      });
      setAiPreviewPack(res.pack);
      setAiWarnings(res.warnings);
      setAiApiKey('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontSize: '1.35rem' }}>{t.packs.title}</h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[
          ['builtin', t.packs.builtInTab],
          ['custom', t.packs.customTab],
          ['ai', t.packs.aiTab]
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`btn btn-sm ${tab === id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(id as 'builtin' | 'custom' | 'ai')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: BUILT-IN DECKS */}
      {tab === 'builtin' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            {!confirmResetAll ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmResetAll(true)}
              >
                <RotateCcw size={14} /> {t.packs.resetAllDecks}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmResetAll(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-crimson btn-sm"
                  onClick={() => {
                    onResetAllDecks();
                    setConfirmResetAll(false);
                  }}
                >
                  Confirm Reset All
                </button>
              </div>
            )}
          </div>

          {CATEGORIES.map((cat) => {
            const stats = getDeckStats(cat.id, builtInWords, usedHistory, 'mixed');
            const pct = stats.total > 0 ? Math.round((stats.used / stats.total) * 100) : 0;
            return (
              <div key={cat.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div className="surface-elevated" style={{ padding: 10, borderRadius: 12 }}>
                      <CategoryIcon name={cat.icon} size={20} color={cat.accentColor} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                        {language === 'hi' ? cat.nameHi : cat.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {language === 'hi' ? cat.descriptionHi : cat.description}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={stats.used === 0}
                    onClick={() => onResetDeck(cat.id)}
                  >
                    <RotateCcw size={14} /> {t.packs.resetDeck}
                  </button>
                </div>

                <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: stats.exhausted ? 'var(--accent-crimson)' : cat.accentColor
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <span className="tabular-nums">
                    {stats.used} / {stats.total} {t.packs.playedLabel} ({stats.remaining} {t.packs.remainingLabel})
                  </span>
                  <span>
                    E:{stats.byDifficulty.easy} · M:{stats.byDifficulty.medium} · H:{stats.byDifficulty.hard}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CUSTOM PACKS & JSON IMPORT/EXPORT */}
      {tab === 'custom' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Create Pack */}
          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.02rem' }}>{t.packs.createPack}</h2>
            <input
              type="text"
              className="input-field"
              placeholder="Pack name (e.g. Our Hostel Inside Jokes)"
              value={newPackName}
              onChange={(e) => setNewPackName(e.target.value)}
              maxLength={40}
            />
            <input
              type="text"
              className="input-field"
              placeholder="Short description"
              value={newPackDesc}
              onChange={(e) => setNewPackDesc(e.target.value)}
              maxLength={80}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={!newPackName.trim()}
              onClick={handleCreatePack}
            >
              <Plus size={17} /> Create Pack
            </button>
          </section>

          {/* Existing Custom Packs */}
          {customPacks.map((pack) => (
            <section key={pack.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.04rem' }}>{pack.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {pack.words.length} words · {pack.description}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingPackId(editingPackId === pack.id ? null : pack.id)}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDownloadPack(pack)}
                    aria-label="Download JSON"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleCopyPack(pack)}
                    aria-label="Copy JSON"
                  >
                    {copiedPackId === pack.id ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--accent-crimson)' }}
                    onClick={() => {
                      if (editingPackId === pack.id) setEditingPackId(null);
                      onSaveCustomPacks(customPacks.filter((p) => p.id !== pack.id));
                    }}
                    aria-label={`Delete ${pack.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {editingPackId === pack.id && (
                <div className="surface-elevated" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {editingWordId ? 'Edit Word Entry' : 'Add Word to Pack'}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Secret word"
                      value={wordText}
                      onChange={(e) => setWordText(e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Related decoy word"
                      value={decoyText}
                      onChange={(e) => setDecoyText(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
                    <select
                      className="input-field"
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Vague hint"
                      value={hintText}
                      onChange={(e) => setHintText(e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Taboo words (comma separated, optional)"
                    value={tabooText}
                    onChange={(e) => setTabooText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={!wordText.trim() || !decoyText.trim() || !hintText.trim()}
                    onClick={handleSaveWordToPack}
                  >
                    {editingWordId ? 'Update Word' : 'Add Word'}
                  </button>

                  {pack.words.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                      {pack.words.map((w) => (
                        <div
                          key={w.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 10px',
                            borderRadius: 8,
                            background: 'var(--bg-primary)'
                          }}
                        >
                          <div style={{ fontSize: '0.84rem' }}>
                            <strong>{w.word}</strong> / {w.decoyWord}{' '}
                            <span style={{ color: 'var(--text-muted)' }}>({w.difficulty})</span>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ minHeight: 28, padding: '2px 8px' }}
                              onClick={() => {
                                setEditingWordId(w.id);
                                setWordText(w.word);
                                setDecoyText(w.decoyWord);
                                setDifficulty(w.difficulty);
                                setHintText(w.vagueHint);
                                setTabooText(w.tabooWords.join(', '));
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ minHeight: 28, padding: '2px 8px', color: 'var(--accent-crimson)' }}
                              onClick={() => handleDeleteWord(w.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          ))}

          {/* JSON Import */}
          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.02rem' }}>{t.packs.importPack}</h2>
            <label className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
              <Upload size={15} /> Upload JSON File
              <input
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  file.text().then((txt) => handleImportPack(txt));
                }}
              />
            </label>
            <textarea
              className="input-field"
              rows={4}
              placeholder='Paste WordPack JSON here...'
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-gold"
              disabled={!importJsonText.trim()}
              onClick={() => handleImportPack(importJsonText)}
            >
              Validate & Import Pack
            </button>

            {importErrors.map((err) => (
              <div key={err} style={{ display: 'flex', gap: 8, color: 'var(--accent-crimson)', fontSize: '0.82rem' }}>
                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                <span>{err}</span>
              </div>
            ))}
            {importSuccess && (
              <div style={{ color: 'var(--accent-emerald)', fontSize: '0.86rem', fontWeight: 600 }}>
                {importSuccess}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: OPTIONAL AI PACK GENERATOR */}
      {tab === 'ai' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={20} color="var(--accent-gold)" />
              <h2 style={{ fontSize: '1.05rem' }}>Optional AI Theme Generator</h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Completely optional. Desi Imposter works 100% offline without AI. Your API key stays strictly in memory for the single request, is cleared immediately after generation, and is never saved—note that direct client-to-provider requests expose the key in your local browser/WebView network inspector.
            </p>

            <input
              type="text"
              className="input-field"
              placeholder='Theme (e.g. "90s Bollywood Villains" or "Engineering Hostel")'
              value={aiTheme}
              onChange={(e) => setAiTheme(e.target.value)}
              maxLength={80}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8 }}>
              <select
                className="input-field"
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as AIProvider)}
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI</option>
              </select>
              <input
                type="password"
                autoComplete="off"
                className="input-field"
                placeholder="Your API Key (memory only)"
                value={aiApiKey}
                onChange={(e) => setAiApiKey(e.target.value)}
              />
              {aiApiKey && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setAiApiKey('')}
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn btn-gold"
              disabled={aiLoading || !aiTheme.trim() || !aiApiKey.trim()}
              onClick={handleGenerateAI}
            >
              <Sparkles size={17} />
              {aiLoading ? 'Generating ~30 Words...' : 'Generate Pack Preview'}
            </button>

            {aiError && (
              <div style={{ color: 'var(--accent-crimson)', fontSize: '0.85rem' }}>{aiError}</div>
            )}
          </section>

          {aiPreviewPack && (
            <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem' }}>Preview: {aiPreviewPack.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {aiPreviewPack.words.length} validated words ready to save
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onSaveCustomPacks([...customPacks, aiPreviewPack]);
                    setAiPreviewPack(null);
                    setTab('custom');
                  }}
                >
                  Save to Custom Packs
                </button>
              </div>
              {aiWarnings.map((w) => (
                <div key={w} style={{ fontSize: '0.78rem', color: 'var(--accent-gold)' }}>{w}</div>
              ))}
              <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {aiPreviewPack.words.map((w) => (
                  <div key={w.id} className="surface-elevated" style={{ padding: '6px 10px', fontSize: '0.84rem' }}>
                    <strong>{w.word}</strong> / {w.decoyWord} — {w.vagueHint}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
