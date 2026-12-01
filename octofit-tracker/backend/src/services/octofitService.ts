import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw Object.assign(new Error('Invalid activity input'), { status: 400 });
  }

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('Invalid activity reference'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user or team was not found'), { status: 404 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (
    typeof name !== 'string'
    || name.trim().length === 0
    || typeof mascot !== 'string'
    || mascot.trim().length === 0
  ) {
    throw Object.assign(new Error('Invalid team input'), { status: 400 });
  }

  const memberIds = members === undefined ? [] : members;
  if (!Array.isArray(memberIds) || memberIds.some((memberId) => typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId))) {
    throw Object.assign(new Error('Invalid team members'), { status: 400 });
  }

  const memberObjectIds = memberIds.map((memberId) => new mongoose.Types.ObjectId(memberId));
  if (memberObjectIds.length > 0) {
    const memberCount = await User.countDocuments({ _id: { $in: memberObjectIds } });
    if (memberCount !== memberObjectIds.length) {
      throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
    }
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: memberObjectIds,
  });

  if (memberObjectIds.length > 0) {
    await Team.updateMany(
      { _id: { $ne: team._id }, members: { $in: memberObjectIds } },
      { $pull: { members: { $in: memberObjectIds } } },
    );
    await User.updateMany(
      { _id: { $in: memberObjectIds } },
      { $set: { team: team._id } },
    );
  }

  return team;
}

export async function getLeaderboard() {
  const entries = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
    { $sort: { totalPoints: -1 } },
  ]);

  const ranked = await Promise.all(entries.map(async (entry, index) => {
    const team = await Team.findById(entry._id).lean();
    return {
      teamName: team?.name ?? 'Unknown team',
      totalPoints: entry.totalPoints,
      rank: index + 1,
    };
  }));

  return ranked;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User was not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id })
    .sort({ occurredAt: -1 })
    .lean();
  const recentActivityType = String(recentActivity?.type ?? '').toLowerCase();

  let focus = String(user.fitnessGoal).toLowerCase();
  if (recentActivityType === 'strength' || recentActivityType === 'weightlifting') {
    focus = 'strength';
  } else if (recentActivityType === 'run' || recentActivityType === 'cycle') {
    focus = 'endurance';
  }

  const workouts = await Workout.find().lean();
  const matching = workouts.filter((workout) => String(workout.focus).toLowerCase() === focus);
  const others = workouts.filter((workout) => String(workout.focus).toLowerCase() !== focus);

  return [...matching, ...others].map((workout) => ({
    ...workout,
    reason: `Matches your ${focus} activity pattern`,
  }));
}

export { User };
