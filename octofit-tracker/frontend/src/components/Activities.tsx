import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesResponse = {
  activities: Activity[];
};

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      emptyText="No activities found."
      getItems={(data) => data.activities}
      renderItem={(item) => {
        const activity = item as Activity;
        return `${activity.type} - ${activity.minutes} minutes - ${activity.points} points`;
      }}
    />
  );
}
