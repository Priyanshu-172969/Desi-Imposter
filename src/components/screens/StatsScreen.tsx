import React, { useMemo } from 'react';
import { ArrowLeft, BarChart3, Crown, Flame, Layers, Trophy } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import type { GameSession } from '../../types/game';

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
  const analytics = useMemo(() => {
    const totalSessions = completedSessions.length;
    let totalRounds = 0;
    const modeCounts: Record<string, number> = {};
    const categoryCounts: Record<string, number> = {};
    const playerAgg: Record<
      string,
      { name: string; avatar: string; points: number; wins: number; rounds: number; imposterRounds: number; escapes: number }
    > = {};

    for (const session of completedSessions) {
      totalRounds += session.roundHistory.length;
      modeCounts[session.config.mode] = (modeCounts[session.config.mode] ?? 0) + 1;

      for (const r of session.roundHistory) {
        categoryCounts[r.categoryName] = (categoryCounts[r.categoryName] ?? 0) + 1;
      }

      for (const p of session.players) {
        const key = p.name.trim().toLowerCase();
        const score = session.scoreboard[p.id];
        if (!score) continue;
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
        playerAgg[key].points += score.points;
        playerAgg[key].wins += score.wins;
        playerAgg[key].rounds += session.roundHistory.length;
        playerAgg[key].imposterRounds += score.imposterRounds;
        playerAgg[key].escapes += score.imposterEscapes;
      }
    }

    const favMode =
      Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
    const topCategory =
      Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
    const topPlayers = Object.values(playerAgg).sort((a, b) => b.points - a.points);

    return {
      totalSessions,
      totalRounds,
      favMode,
      topCategory,
      topPlayers
    };
  }, [completedSessions]);

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontSize: '1.35rem' }}>{t.stats.title}</h1>
      </div>

      {analytics.totalSessions === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <BarChart3 size={42} color="var(--text-muted)" />
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 320 }}>
            {t.stats.noStats}
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <div className="surface-card" style={{ padding: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{t.stats.gamesPlayed}</div>
              <div className="tabular-nums" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {analytics.totalSessions}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{t.stats.roundsPlayed}</div>
              <div className="tabular-nums" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                {analytics.totalRounds}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Flame size={13} color="var(--accent-crimson)" /> {t.stats.favMode}
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, textTransform: 'capitalize', marginTop: 4 }}>
                {analytics.favMode}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 14 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Layers size={13} color="var(--accent-cyan)" /> {t.stats.topCategory}
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: 4 }}>
                {analytics.topCategory}
              </div>
            </div>
          </div>

          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trophy size={18} color="var(--accent-gold)" /> {t.stats.leaderboard}
            </h2>
            {analytics.topPlayers.map((p, idx) => {
              const winPct = p.rounds > 0 ? Math.round((p.wins / p.rounds) * 100) : 0;
              return (
                <div
                  key={p.name}
                  className="surface-elevated"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px' }}
                >
                  <div>
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>#{idx + 1}</span>
                      <span>{p.avatar}</span>
                      <span>{p.name}</span>
                      {idx === 0 && <Crown size={14} color="var(--accent-gold)" />}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {winPct}% win rate · {p.imposterRounds} imposter · {p.escapes} escapes
                    </div>
                  </div>
                  <div className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent-cyan)' }}>
                    {p.points} pts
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
