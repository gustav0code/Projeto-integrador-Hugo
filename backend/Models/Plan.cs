namespace GymSystem.Models;

public class Plan
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public decimal Price { get; set; }
    public int DurationDays { get; set; } = 30;
    public List<string> Features { get; set; } = new();
    public bool IsActive { get; set; } = true;
    public string Color { get; set; } = "#6366f1";
    public int XPBonus { get; set; } = 0; // bonus XP multiplier percentage
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
