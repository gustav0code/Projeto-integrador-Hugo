using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class DashboardController(DataStore store, FinancialService financialService) : ControllerBase
{
    [HttpGet]
    public IActionResult GetSummary()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);
        var weekStart = now.AddDays(-(int)now.DayOfWeek);
        var todayStart = now.Date;

        var financial = financialService.GetSummary();
        var activeMembers = store.Members.Where(m => m.IsActive).ToList();

        var topMembers = activeMembers
            .OrderByDescending(m => m.TotalPoints)
            .Take(5)
            .Select(m =>
            {
                var user = store.Users.FirstOrDefault(u => u.Id == m.UserId);
                var plan = m.PlanId.HasValue ? store.Plans.FirstOrDefault(p => p.Id == m.PlanId) : null;
                return new MemberSummaryDto(
                    m.Id, m.UserId, m.Name, user?.Email ?? "",
                    m.Level, m.XP, m.TotalPoints, m.CurrentStreak,
                    m.Class, m.AvatarColor, plan?.Name ?? "Sem plano",
                    m.IsActive, m.JoinDate, m.TotalWorkouts
                );
            }).ToList();

        var summary = new DashboardSummaryDto(
            store.Members.Count,
            activeMembers.Count,
            store.Members.Count(m => m.JoinDate >= monthStart),
            financial.MonthlyRevenue,
            financial.TotalRevenue,
            financial.PendingCount,
            financial.OverdueCount,
            store.WorkoutSessions.Count(s => s.Date >= todayStart),
            store.WorkoutSessions.Count(s => s.Date >= weekStart),
            topMembers,
            financial.MonthlyHistory
        );

        return Ok(summary);
    }
}
