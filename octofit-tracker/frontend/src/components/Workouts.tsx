import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

type WorkoutsResponse = { suggestions: WorkoutSuggestion[] };

const loadWorkouts = () => getJson<WorkoutsResponse>('/api/workouts/suggestions/mona@example.com');

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse, WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadWorkouts}
      emptyText="No workout suggestions found."
      getItems={(data) => data.suggestions}
      renderItem={(suggestion) => `${suggestion.title} - ${suggestion.reason}`}
    />
  );
}
