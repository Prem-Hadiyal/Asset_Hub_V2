using Application.DTOs.Auth;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _authRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;

    public AuthService(IAuthRepository authRepository, IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator)
    {
        _authRepository = authRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    public async Task<AuthResponseDto?> RegisterFirstAdminAsync(RegisterRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var passwordHash = _passwordHasher.HashPassword(request.Password);

        var user = await _authRepository.RegisterFirstAdminAsync(
            email, passwordHash, cancellationToken
        );

        if (user is null) return null;
        return CreateAuthResponse(user);
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _authRepository.GetByEmailAsync(
            email, cancellationToken
        );

        if (user is null || !user.IsActive) return null;

        var isPasswordValid = _passwordHasher.VerifyPassword(
            user.PasswordHash, request.Password
        );

        if (!isPasswordValid) return null;
        return CreateAuthResponse(user);
    }

    private AuthResponseDto CreateAuthResponse(AppUser user)
    {
        var (token, expiresAtUtc) = _jwtTokenGenerator.GenerateToken(user);

        return new AuthResponseDto
        {
            AccessToken = token,
            ExpiresAtUtc = expiresAtUtc,
            Email = user.Email,
            Role = user.Role.ToString()
        };
    }
}