using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;

namespace GymSystem.Services;

public class FinancialService(DataStore store)
{
    public List<PaymentDto> GetAll(string? status = null, Guid? memberId = null)
    {
        var query = store.Payments.AsEnumerable();
        if (status != null) query = query.Where(p => p.Status == status);
        if (memberId.HasValue) query = query.Where(p => p.MemberId == memberId);

        return query.OrderByDescending(p => p.DueDate).Select(MapPayment).ToList();
    }

    public PaymentDto? Create(CreatePaymentRequest req)
    {
        var plan = store.Plans.FirstOrDefault(p => p.Id == req.PlanId);
        if (plan == null) return null;

        var payment = new Payment
        {
            MemberId = req.MemberId,
            PlanId = req.PlanId,
            Amount = req.Amount,
            DueDate = req.DueDate,
            PaymentMethod = req.PaymentMethod,
            Notes = req.Notes,
            Status = "Pending"
        };
        store.Payments.Add(payment);
        return MapPayment(payment);
    }

    public PaymentDto? RegisterPayment(Guid paymentId, RegisterPaymentRequest req)
    {
        var payment = store.Payments.FirstOrDefault(p => p.Id == paymentId);
        if (payment == null) return null;

        payment.PaidDate = req.PaidDate;
        payment.PaymentMethod = req.PaymentMethod;
        payment.Status = "Paid";

        return MapPayment(payment);
    }

    public FinancialSummaryDto GetSummary()
    {
        UpdateOverdue();

        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);

        var paid = store.Payments.Where(p => p.Status == "Paid");
        var pending = store.Payments.Where(p => p.Status == "Pending");
        var overdue = store.Payments.Where(p => p.Status == "Overdue");

        var monthlyRevenue = paid
            .Where(p => p.PaidDate >= monthStart)
            .Sum(p => p.Amount);

        var history = Enumerable.Range(0, 6)
            .Select(i =>
            {
                var date = now.AddMonths(-i);
                var start = new DateTime(date.Year, date.Month, 1);
                var end = start.AddMonths(1);
                var rev = paid.Where(p => p.PaidDate >= start && p.PaidDate < end).Sum(p => p.Amount);
                var cnt = paid.Count(p => p.PaidDate >= start && p.PaidDate < end);
                return new MonthlyRevenueDto(start.ToString("MMM/yy"), rev, cnt);
            })
            .Reverse()
            .ToList();

        return new FinancialSummaryDto(
            paid.Sum(p => p.Amount),
            monthlyRevenue,
            pending.Sum(p => p.Amount),
            overdue.Sum(p => p.Amount),
            paid.Count(),
            pending.Count(),
            overdue.Count(),
            history
        );
    }

    private void UpdateOverdue()
    {
        var now = DateTime.UtcNow;
        foreach (var p in store.Payments.Where(p => p.Status == "Pending" && p.DueDate < now))
            p.Status = "Overdue";
    }

    private PaymentDto MapPayment(Payment p)
    {
        var member = store.Members.FirstOrDefault(m => m.Id == p.MemberId);
        var plan = store.Plans.FirstOrDefault(pl => pl.Id == p.PlanId);
        return new PaymentDto(
            p.Id, p.MemberId, member?.Name ?? "Desconhecido",
            p.PlanId, plan?.Name ?? "Desconhecido",
            p.Amount, p.DueDate, p.PaidDate,
            p.Status, p.PaymentMethod, p.Notes
        );
    }
}
