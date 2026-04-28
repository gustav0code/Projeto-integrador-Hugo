namespace GymSystem.Models;

public class Payment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid MemberId { get; set; }
    public Guid PlanId { get; set; }
    public decimal Amount { get; set; }
    public DateTime DueDate { get; set; }
    public DateTime? PaidDate { get; set; }
    public string Status { get; set; } = "Pending"; // Pending | Paid | Overdue | Cancelled
    public string PaymentMethod { get; set; } = ""; // Dinheiro | Cartão | PIX
    public string Notes { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
