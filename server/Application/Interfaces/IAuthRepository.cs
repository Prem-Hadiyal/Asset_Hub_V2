using Domain.Entities;
namespace Application.Interfaces;

public interface IAuthRepository
{
    Task<AppUser?> RegisterFirstAdminAsync(
        string email, string passwordHash, CancellationToken cancellationToken = default);
    Task<AppUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
}