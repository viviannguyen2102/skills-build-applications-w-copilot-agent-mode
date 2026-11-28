import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  mascot: string;
  members: string[];
};

type TeamsResponse = { teams: Team[] };

const loadTeams = () => getJson<TeamsResponse>('/api/teams');

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse, Team>
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      emptyText="No teams found."
      getItems={(data) => data.teams}
      renderItem={(team) => `${team.name} (${team.mascot}) - ${team.members.length} members`}
    />
  );
}
