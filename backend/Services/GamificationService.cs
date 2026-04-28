using GymSystem.Models;

namespace GymSystem.Services;

public class GamificationService
{
    public static int GetXPForNextLevel(int currentLevel)
        => currentLevel * 150;

    public static int GetTotalXPForLevel(int level)
        => level <= 1 ? 0 : Enumerable.Range(1, level - 1).Sum(l => l * 150);

    public static int CalculateLevel(int totalXP)
    {
        int level = 1;
        while (totalXP >= GetTotalXPForLevel(level + 1))
            level++;
        return level;
    }

    public static double GetLevelProgress(int totalXP)
    {
        int level = CalculateLevel(totalXP);
        int xpForCurrent = GetTotalXPForLevel(level);
        int xpForNext = GetTotalXPForLevel(level + 1);
        if (xpForNext == xpForCurrent) return 1.0;
        return (double)(totalXP - xpForCurrent) / (xpForNext - xpForCurrent);
    }

    public static string GetTitle(int level) => level switch
    {
        <= 5 => "Novato",
        <= 10 => "Guerreiro",
        <= 20 => "Veterano",
        <= 30 => "Elite",
        <= 40 => "Mestre",
        _ => "Lenda"
    };

    public static string GetTitleColor(int level) => level switch
    {
        <= 5 => "#94a3b8",
        <= 10 => "#22c55e",
        <= 20 => "#3b82f6",
        <= 30 => "#a855f7",
        <= 40 => "#f97316",
        _ => "#eab308"
    };

    public int CalculateWorkoutXP(int exerciseCount, double volume, int streakDays, int personalRecords, int planXPBonus)
    {
        int base_ = 50;
        int exerciseBonus = exerciseCount * 10;
        int volumeBonus = (int)(volume / 500) * 5;
        int streakBonus = Math.Min(streakDays * 3, 60);
        int prBonus = personalRecords * 30;

        int total = base_ + exerciseBonus + volumeBonus + streakBonus + prBonus;
        if (planXPBonus > 0)
            total = (int)(total * (1 + planXPBonus / 100.0));

        return total;
    }

    public List<Guid> CheckNewAchievements(Member member, List<Achievement> allAchievements, List<Guid> alreadyUnlocked, WorkoutSession? latestSession = null, double totalVolume = 0)
    {
        var newUnlocks = new List<Guid>();

        foreach (var ach in allAchievements.Where(a => !alreadyUnlocked.Contains(a.Id)))
        {
            bool unlocked = ach.ConditionKey switch
            {
                "total_workouts" => member.TotalWorkouts >= ach.ConditionValue,
                "streak" => member.CurrentStreak >= ach.ConditionValue || member.MaxStreak >= ach.ConditionValue,
                "level" => member.Level >= ach.ConditionValue,
                "single_volume" => latestSession != null && latestSession.TotalVolume >= ach.ConditionValue,
                "total_volume" => totalVolume >= ach.ConditionValue,
                "early_workout" => latestSession != null && latestSession.Date.Hour < 7,
                _ => false
            };

            if (unlocked)
                newUnlocks.Add(ach.Id);
        }

        return newUnlocks;
    }

    public void UpdateStreakAndPoints(Member member, DateTime workoutDate)
    {
        var today = workoutDate.Date;
        var lastDate = member.LastWorkoutDate?.Date;

        if (lastDate == null)
        {
            member.CurrentStreak = 1;
        }
        else if (lastDate == today.AddDays(-1))
        {
            member.CurrentStreak++;
        }
        else if (lastDate != today)
        {
            member.CurrentStreak = 1;
        }

        member.MaxStreak = Math.Max(member.MaxStreak, member.CurrentStreak);
        member.LastWorkoutDate = workoutDate;
    }
}
