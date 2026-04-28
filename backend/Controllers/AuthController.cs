using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest req)
    {
        var result = authService.Login(req);
        if (result == null)
            return Unauthorized(new { message = "Email ou senha inválidos" });
        return Ok(result);
    }

    [HttpPost("register")]
    public IActionResult Register([FromBody] RegisterMemberRequest req)
    {
        var user = authService.RegisterMember(req);
        if (user == null)
            return BadRequest(new { message = "Email já cadastrado" });
        return Ok(new { message = "Membro cadastrado com sucesso" });
    }
}
