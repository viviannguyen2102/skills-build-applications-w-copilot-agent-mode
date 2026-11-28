import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

type WorkoutsResponse = {
  suggestions: WorkoutSuggestion[];
};

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path="/api/workouts/suggestions/mona@example.com"
      emptyText="No workout suggestions found."
      getItems={(data) => data.suggestions}
      renderItem={(item) => {
        const suggestion = item as WorkoutSuggestion;
        return `${suggestion.title} - ${suggestion.reason}`;
      }}
    />
  );
}
