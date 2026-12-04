using Domain.Entities;

namespace Application.Interfaces;

public interface IEmployeeRepository
{
    Task<Employee?> CreateAsync(
        AppUser user,
        Employee employee,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Employee>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<Employee?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}