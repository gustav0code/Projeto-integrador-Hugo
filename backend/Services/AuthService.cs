using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;
using Microsoft.IdentityModel.Tokens;

namespace GymSystem.Services;

public class AuthService(DataStore store, IConfiguration config)
{
    public LoginResponse? Login(LoginRequest request)
    {
        var user = store.Users.FirstOrDefault(u =>
            u.Email.Equals(request.Email, StringComparison.OrdinalIgnoreCase) && u.IsActive);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var member = store.Members.FirstOrDefault(m => m.UserId == user.Id);
        var name = member?.Name ?? user.Email;

        var token = GenerateToken(user);
        return new LoginResponse(token, user.Role, user.Id, name, user.Email);
    }

    private string GenerateToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Secret"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
        };

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(int.Parse(config["Jwt:ExpirationHours"]!)),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public User? RegisterMember(RegisterMemberRequest req)
    {
        if (store.Users.Any(u => u.Email.Equals(req.Email, StringComparison.OrdinalIgnoreCase)))
            return null;

        var user = new User
        {
            Email = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = "Member"
        };
        store.Users.Add(user);

        var member = new Member
        {
            UserId = user.Id,
            Name = req.Name,
            CPF = req.CPF,
            Phone = req.Phone,
            BirthDate = req.BirthDate,
            PlanId = req.PlanId,
            Weight = req.Weight,
            Height = req.Height,
            Goal = req.Goal,
            Class = req.Class
        };
        store.Members.Add(member);

        return user;
    }
}
