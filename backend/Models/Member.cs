namespace GymSystem.Models;

public class Member
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string Name { get; set; } = "";
    public string CPF { get; set; } = "";
    public string Phone { get; set; } = "";
    public DateTime BirthDate { get; set; }
    public Guid? PlanId { get; set; }
    public DateTime JoinDate { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    public string EmergencyContact { get; set; } = "";
    public string Goal { get; set; } = ""; // Emagrecer, Ganhar massa, Condicionamento, etc.

    // Physical stats
    public double? Weight { get; set; }
    public double? Height { get; set; }

    // Gamification
    public int XP { get; set; } = 0;
    public int Level { get; set; } = 1;
    public int TotalPoints { get; set; } = 0;
    public int WeeklyPoints { get; set; } = 0;
    public int CurrentStreak { get; set; } = 0;
    public int MaxStreak { get; set; } = 0;
    public DateTime? LastWorkoutDate { get; set; }
    public int TotalWorkouts { get; set; } = 0;
    public string Class { get; set; } = "Guerreiro"; // Guerreiro, Atleta, Mago, Arqueiro
    public string AvatarColor { get; set; } = "#6366f1";
}
