import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members: string[];
};

type TeamsResponse = {
  teams: Team[];
};

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      emptyText="No teams found."
      getItems={(data) => data.teams}
      renderItem={(item) => {
        const team = item as Team;
        return `${team.name} - ${team.members.join(', ')}`;
      }}
    />
  );
}
