import type { VoteBallot } from '../types/game';

export interface VoteTallyResult {
  tallies: Record<string, number>;
  topCandidates: string[];
  maxVotes: number;
  isTie: boolean;
  eliminatedPlayerId: string | null;
}

/**
 * Validates and appends a secret ballot, preventing duplicate votes from the same voter
 * and preventing votes for ineligible candidates.
 */
export function submitSecretBallot(
  existingBallots: VoteBallot[],
  voterId: string,
  targetId: string,
  eligibleCandidates: string[],
  validVoterIds: string[]
): VoteBallot[] {
  if (!validVoterIds.includes(voterId)) {
    throw new Error(`Invalid voter: ${voterId}`);
  }
  if (!eligibleCandidates.includes(targetId)) {
    throw new Error(`Candidate ${targetId} is not eligible in this vote.`);
  }
  if (existingBallots.some((b) => b.voterId === voterId)) {
    throw new Error(`Player ${voterId} has already submitted a ballot.`);
  }
  return [...existingBallots, { voterId, targetId }];
}

/**
 * Calculates vote tallies across eligible candidates.
 */
export function calculateVoteTallies(
  ballots: VoteBallot[],
  eligibleCandidates: string[]
): VoteTallyResult {
  const tallies: Record<string, number> = {};
  for (const cid of eligibleCandidates) {
    tallies[cid] = 0;
  }

  for (const ballot of ballots) {
    if (ballot.targetId in tallies) {
      tallies[ballot.targetId] += 1;
    }
  }

  let maxVotes = 0;
  for (const count of Object.values(tallies)) {
    if (count > maxVotes) maxVotes = count;
  }

  const topCandidates = eligibleCandidates.filter((cid) => tallies[cid] === maxVotes && maxVotes > 0);
  const isTie = topCandidates.length > 1;

  return {
    tallies,
    topCandidates,
    maxVotes,
    isTie,
    eliminatedPlayerId: !isTie && topCandidates.length === 1 ? topCandidates[0] : null
  };
}
