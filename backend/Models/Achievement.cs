namespace GymSystem.Models;

public class Achievement
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string Icon { get; set; } = "🏆";
    public int XPReward { get; set; }
    public string Rarity { get; set; } = "Comum"; // Comum | Raro | Épico | Lendário
    public string ConditionKey { get; set; } = ""; // chave para verificação programática
    public int ConditionValue { get; set; } = 1;
    public string Category { get; set; } = ""; // Treino | Streak | Volume | Social
}

public class MemberAchievement
{
    public Guid MemberId { get; set; }
    public Guid AchievementId { get; set; }
    public DateTime UnlockedAt { get; set; } = DateTime.UtcNow;
}

public class WeeklyChallenge
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public int XPReward { get; set; }
    public int PointsReward { get; set; }
    public string ConditionKey { get; set; } = "";
    public int ConditionValue { get; set; }
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }
}
