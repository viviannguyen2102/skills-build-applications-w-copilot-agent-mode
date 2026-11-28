import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = {
  leaderboard: LeaderboardEntry[];
};

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      emptyText="No leaderboard rankings found."
      getItems={(data) => data.leaderboard}
      renderItem={(item) => {
        const entry = item as LeaderboardEntry;
        return `Rank ${entry.rank}: ${entry.teamName} - ${entry.totalPoints} points`;
      }}
    />
  );
}
