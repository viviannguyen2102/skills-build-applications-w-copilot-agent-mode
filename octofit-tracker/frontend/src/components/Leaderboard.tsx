import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = { leaderboard: Ranking[] };

const loadLeaderboard = () => getJson<LeaderboardResponse>('/api/leaderboard');

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse, Ranking>
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      emptyText="No leaderboard rankings found."
      getItems={(data) => data.leaderboard}
      renderItem={(entry) => `${entry.rank}. ${entry.teamName} - ${entry.totalPoints} points`}
    />
  );
}
