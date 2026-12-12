import React from 'react';
import { Award, BarChart3, Crown, Flame, Layers, Shield, Sparkles } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import type { GameSession } from '../../types/game';
import { ScreenHeader } from '../ui/GameLoungePrimitives';

interface StatsScreenProps {
  t: UITranslations;
  completedSessions: GameSession[];
  onBack: () => void;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({
  t,
  completedSessions,
  onBack
}) => {
  const totalSessions = completedSessions.length;
  const totalRounds = completedSessions.reduce((acc, s) => acc + s.roundHistory.length, 0);

  const modeCounts: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};
  const playerAgg: Record<
    string,
    {
      name: string;
      avatar: string;
      points: number;
      wins: number;
      rounds: number;
      imposterRounds: number;
      escapes: number;
    }
  > = {};

  for (const s of completedSessions) {
    modeCounts[s.config.mode] = (modeCounts[s.config.mode] ?? 0) + 1;
    for (const r of s.roundHistory) {
      if (r.categoryName) {
        categoryCounts[r.categoryName] = (categoryCounts[r.categoryName] ?? 0) + 1;
      }
    }
    for (const p of s.players) {
      const sc = s.scoreboard[p.id];
      if (!sc) continue;
      const key = p.name.trim().toLowerCase();
      if (!playerAgg[key]) {
        playerAgg[key] = {
          name: p.name,
          avatar: p.avatar,
          points: 0,
          wins: 0,
          rounds: 0,
          imposterRounds: 0,
          escapes: 0
        };
      }
      playerAgg[key].points += sc.points;
      playerAgg[key].wins += sc.wins;
      playerAgg[key].rounds += s.roundHistory.length;
      playerAgg[key].imposterRounds += sc.imposterRounds;
      playerAgg[key].escapes += sc.imposterEscapes;
    }
  }

  const favModeRaw = Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const favModeLabel =
    favModeRaw === 'classic'
      ? t.home.classicName
      : favModeRaw === 'undercover'
        ? t.home.undercoverName
        : favModeRaw === 'chaos'
          ? t.home.chaosName
          : '—';

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  const topPlayers = Object.values(playerAgg)
    .sort((a, b) => b.points - a.points)
    .slice(0, 15);
  const topPoints = Math.max(1, topPlayers[0]?.points ?? 1);

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <ScreenHeader
        title={t.stats.title}
        subtitle={t.stats.subtitle}
        backLabel={t.common.back}
        onBack={onBack}
      />

      {totalSessions === 0 ? (
        <div className="surface-dossier" style={{ textAlign: 'center', padding: '42px 24px' }}>
          <BarChart3 size={44} color="var(--accent-cyan)" style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: 1.55 }}>
            {t.stats.noStats}
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div className="surface-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="section-kicker">{t.stats.gamesPlayed}</span>
                <Shield size={15} color="var(--accent-cyan)" aria-hidden="true" />
              </div>
              <div className="tabular-nums" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {totalSessions}
              </div>
            </div>

            <div className="surface-card" style={{ borderTop: '3px solid var(--accent-gold)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="section-kicker">{t.stats.roundsPlayed}</span>
                <Sparkles size={15} color="var(--accent-gold)" aria-hidden="true" />
              </div>
              <div className="tabular-nums" style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                {totalRounds}
              </div>
            </div>

            <div className="surface-card" style={{ borderTop: '3px solid var(--accent-crimson)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="section-kicker">{t.stats.favMode}</span>
                <Flame size={15} color="var(--accent-crimson)" aria-hidden="true" />
              </div>
              <div style={{ fontSize: '1.22rem', fontWeight: 700, marginTop: 4 }}>
                {favModeLabel}
              </div>
            </div>

            <div className="surface-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="section-kicker">{t.stats.topCategory}</span>
                <Layers size={15} color="var(--accent-emerald)" aria-hidden="true" />
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 4 }}>{topCategory}</div>
            </div>
          </div>

          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} color="var(--accent-gold)" />
                {t.stats.leaderboard}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {t.stats.leaderboardHint}
              </p>
            </div>

            {topPlayers.map((p, idx) => {
              const winPct = p.rounds > 0 ? Math.round((p.wins / p.rounds) * 100) : 0;
              const barPct = Math.max(4, Math.min(100, Math.round((p.points / topPoints) * 100)));
              return (
                <div
                  key={p.name}
                  className="surface-elevated"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: '10px 12px',
                    borderColor: idx === 0 ? 'var(--accent-gold-border)' : undefined
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span className="tabular-nums" style={{ width: 24, fontWeight: 700, color: idx === 0 ? 'var(--accent-gold)' : 'var(--text-muted)', flexShrink: 0 }}>
                        #{idx + 1}
                      </span>
                      <span style={{ fontSize: '1.35rem', flexShrink: 0 }}>{p.avatar}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>{p.name}</span>
                          {idx === 0 && <Crown size={14} color="var(--accent-gold)" />}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {winPct}% {t.stats.winRateSuffix} · {p.imposterRounds} {t.stats.imposterSuffix} ·{' '}
                          {p.escapes} {t.stats.escapesSuffix}
                        </div>
                      </div>
                    </div>
                    <div className="tabular-nums" style={{ fontWeight: 800, color: 'var(--accent-cyan)', flexShrink: 0 }}>
                      {p.points} {t.common.ptsUnit}
                    </div>
                  </div>
                  <div className="progress-track" style={{ height: 5 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${barPct}%`,
                        background: idx === 0 ? 'var(--accent-gold)' : 'var(--accent-cyan)'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
};
