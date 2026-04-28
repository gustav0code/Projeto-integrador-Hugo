using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;

namespace GymSystem.Services;

public class MemberService(DataStore store)
{
    public List<MemberSummaryDto> GetAll()
    {
        return store.Members.Select(m => ToSummary(m)).ToList();
    }

    public MemberDetailDto? GetDetail(Guid memberId)
    {
        var member = store.Members.FirstOrDefault(m => m.Id == memberId);
        return member == null ? null : ToDetail(member);
    }

    public MemberDetailDto? GetDetailByUserId(Guid userId)
    {
        var member = store.Members.FirstOrDefault(m => m.UserId == userId);
        return member == null ? null : ToDetail(member);
    }

    public MemberDetailDto? Update(Guid memberId, UpdateMemberRequest req)
    {
        var member = store.Members.FirstOrDefault(m => m.Id == memberId);
        if (member == null) return null;

        member.Name = req.Name;
        member.Phone = req.Phone;
        member.Goal = req.Goal;
        member.Weight = req.Weight;
        member.Height = req.Height;
        member.Class = req.Class;
        member.AvatarColor = req.AvatarColor;
        member.PlanId = req.PlanId;
        member.IsActive = req.IsActive;

        return ToDetail(member);
    }

    public bool Delete(Guid memberId)
    {
        var member = store.Members.FirstOrDefault(m => m.Id == memberId);
        if (member == null) return false;
        member.IsActive = false;

        var user = store.Users.FirstOrDefault(u => u.Id == member.UserId);
        if (user != null) user.IsActive = false;

        return true;
    }

    private MemberSummaryDto ToSummary(Member m)
    {
        var user = store.Users.FirstOrDefault(u => u.Id == m.UserId);
        var plan = m.PlanId.HasValue ? store.Plans.FirstOrDefault(p => p.Id == m.PlanId) : null;
        return new MemberSummaryDto(
            m.Id, m.UserId, m.Name, user?.Email ?? "",
            m.Level, m.XP, m.TotalPoints, m.CurrentStreak,
            m.Class, m.AvatarColor, plan?.Name ?? "Sem plano",
            m.IsActive, m.JoinDate, m.TotalWorkouts
        );
    }

    private MemberDetailDto ToDetail(Member m)
    {
        var user = store.Users.FirstOrDefault(u => u.Id == m.UserId);
        var plan = m.PlanId.HasValue ? store.Plans.FirstOrDefault(p => p.Id == m.PlanId) : null;
        var nextLevelXP = GamificationService.GetTotalXPForLevel(m.Level + 1);
        var currentLevelXP = GamificationService.GetTotalXPForLevel(m.Level);
        var progress = GamificationService.GetLevelProgress(m.XP);
        var xpNeeded = nextLevelXP - m.XP;

        return new MemberDetailDto(
            m.Id, m.UserId, m.Name, user?.Email ?? "",
            m.CPF, m.Phone, m.BirthDate,
            m.Level, m.XP, m.TotalPoints, m.WeeklyPoints,
            m.CurrentStreak, m.MaxStreak, m.TotalWorkouts,
            m.Weight, m.Height,
            m.Class, m.AvatarColor, m.Goal,
            plan?.Name ?? "Sem plano", m.PlanId,
            m.JoinDate, m.IsActive,
            GamificationService.GetTitle(m.Level),
            Math.Max(0, xpNeeded),
            progress
        );
    }
}
