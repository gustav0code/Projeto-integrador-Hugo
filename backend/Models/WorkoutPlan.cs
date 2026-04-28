namespace GymSystem.Models;

public class WorkoutPlan
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public bool IsTemplate { get; set; } = true;
    public Guid? AssignedMemberId { get; set; }
    public List<WorkoutPlanExercise> Exercises { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
}

public class WorkoutPlanExercise
{
    public Guid ExerciseId { get; set; }
    public int Sets { get; set; } = 3;
    public int Reps { get; set; } = 12;
    public double? SuggestedWeight { get; set; }
    public int RestSeconds { get; set; } = 60;
    public int Order { get; set; }
    public string Notes { get; set; } = "";
}
