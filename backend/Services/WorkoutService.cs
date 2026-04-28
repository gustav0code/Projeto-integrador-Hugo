using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;

namespace GymSystem.Services;

public class WorkoutService(DataStore store, GamificationService gamification)
{
    public List<WorkoutPlanDto> GetPlans(bool? templatesOnly = null)
    {
        var query = store.WorkoutPlans.Where(w => w.IsActive);
        if (templatesOnly == true) query = query.Where(w => w.IsTemplate);

        return query.Select(MapPlan).ToList();
    }

    public WorkoutSessionDto LogSession(Guid memberId, CreateWorkoutSessionRequest req)
    {
        var member = store.Members.First(m => m.Id == memberId);
        var plan = member.PlanId.HasValue ? store.Plans.FirstOrDefault(p => p.Id == member.PlanId) : null;

        var logs = req.Logs.Select(l =>
        {
            var ex = store.Exercises.FirstOrDefault(e => e.Id == l.ExerciseId);
            return new SessionExerciseLog
            {
                ExerciseId = l.ExerciseId,
                ExerciseName = ex?.Name ?? "",
                Sets = l.Sets.Select(s => new SetLog
                {
                    SetNumber = s.SetNumber,
                    Reps = s.Reps,
                    Weight = s.Weight,
                    Completed = s.Completed,
                    IsPersonalRecord = CheckPersonalRecord(memberId, l.ExerciseId, s.Weight)
                }).ToList()
            };
        }).ToList();

        double volume = logs.SelectMany(l => l.Sets).Where(s => s.Completed).Sum(s => s.Reps * s.Weight);
        int prs = logs.SelectMany(l => l.Sets).Count(s => s.IsPersonalRecord);
        int xp = gamification.CalculateWorkoutXP(logs.Count, volume, member.CurrentStreak, prs, plan?.XPBonus ?? 0);
        int points = xp / 5;

        gamification.UpdateStreakAndPoints(member, DateTime.UtcNow);

        var session = new WorkoutSession
        {
            MemberId = memberId,
            WorkoutPlanId = req.WorkoutPlanId,
            WorkoutName = req.WorkoutName,
            DurationMinutes = req.DurationMinutes,
            Notes = req.Notes,
            Logs = logs,
            TotalVolume = Math.Round(volume, 1),
            XPEarned = xp,
            PointsEarned = points,
            PersonalRecords = prs,
            Date = DateTime.UtcNow
        };
        store.WorkoutSessions.Add(session);

        member.TotalWorkouts++;
        member.XP += xp;
        member.TotalPoints += points;
        member.WeeklyPoints += points;
        member.Level = GamificationService.CalculateLevel(member.XP);

        CheckAndGrantAchievements(member, session);

        return MapSession(session);
    }

    public List<WorkoutSessionDto> GetMemberSessions(Guid memberId, int limit = 20)
    {
        return store.WorkoutSessions
            .Where(s => s.MemberId == memberId)
            .OrderByDescending(s => s.Date)
            .Take(limit)
            .Select(MapSession)
            .ToList();
    }

    public MemberStatsDto GetMemberStats(Guid memberId)
    {
        var member = store.Members.First(m => m.Id == memberId);
        var sessions = store.WorkoutSessions.Where(s => s.MemberId == memberId).ToList();
        var unlockedAchievements = store.MemberAchievements.Count(a => a.MemberId == memberId);

        return new MemberStatsDto(
            member.TotalWorkouts,
            sessions.Sum(s => s.TotalVolume),
            member.XP,
            member.Level,
            GamificationService.GetTitle(member.Level),
            member.CurrentStreak,
            member.MaxStreak,
            unlockedAchievements,
            store.Achievements.Count,
            GamificationService.GetLevelProgress(member.XP),
            GamificationService.GetXPForNextLevel(member.Level) - (member.XP - GamificationService.GetTotalXPForLevel(member.Level)),
            sessions.OrderByDescending(s => s.Date).Take(5).Select(MapSession).ToList()
        );
    }

    private bool CheckPersonalRecord(Guid memberId, Guid exerciseId, double weight)
    {
        var maxPrevious = store.WorkoutSessions
            .Where(s => s.MemberId == memberId)
            .SelectMany(s => s.Logs)
            .Where(l => l.ExerciseId == exerciseId)
            .SelectMany(l => l.Sets)
            .Select(s => s.Weight)
            .DefaultIfEmpty(0)
            .Max();
        return weight > maxPrevious;
    }

    private void CheckAndGrantAchievements(Member member, WorkoutSession session)
    {
        var alreadyUnlocked = store.MemberAchievements
            .Where(a => a.MemberId == member.Id)
            .Select(a => a.AchievementId)
            .ToList();

        var totalVolume = store.WorkoutSessions
            .Where(s => s.MemberId == member.Id)
            .Sum(s => s.TotalVolume);

        var newOnes = gamification.CheckNewAchievements(member, store.Achievements, alreadyUnlocked, session, totalVolume);

        foreach (var achId in newOnes)
        {
            store.MemberAchievements.Add(new MemberAchievement
            {
                MemberId = member.Id,
                AchievementId = achId
            });
            var ach = store.Achievements.First(a => a.Id == achId);
            member.XP += ach.XPReward;
        }
    }

    private WorkoutPlanDto MapPlan(WorkoutPlan wp)
    {
        var exercises = wp.Exercises.Select(e =>
        {
            var ex = store.Exercises.FirstOrDefault(x => x.Id == e.ExerciseId);
            return new WorkoutPlanExerciseDto(
                e.ExerciseId, ex?.Name ?? "", ex?.MuscleGroup ?? "",
                e.Sets, e.Reps, e.SuggestedWeight, e.RestSeconds, e.Order
            );
        }).OrderBy(e => e.Order).ToList();

        return new WorkoutPlanDto(wp.Id, wp.Name, wp.Description, wp.IsTemplate, exercises);
    }

    public WorkoutSessionDto MapSession(WorkoutSession s)
    {
        var logs = s.Logs.Select(l =>
        {
            var ex = store.Exercises.FirstOrDefault(e => e.Id == l.ExerciseId);
            return new SessionExerciseLogDto(
                l.ExerciseId, l.ExerciseName, ex?.MuscleGroup ?? "",
                l.Sets.Select(set => new SetLogDto(set.SetNumber, set.Reps, set.Weight, set.Completed, set.IsPersonalRecord)).ToList()
            );
        }).ToList();

        return new WorkoutSessionDto(
            s.Id, s.MemberId, s.WorkoutName, s.Date,
            s.DurationMinutes, s.TotalVolume, s.XPEarned,
            s.PointsEarned, s.PersonalRecords, s.Notes, logs
        );
    }
}
