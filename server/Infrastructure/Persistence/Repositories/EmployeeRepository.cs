using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class EmployeeRepository : IEmployeeRepository
{
    private readonly AssetHubDbContext _context;

    public EmployeeRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<Employee?> CreateAsync(
        AppUser user,
        Employee employee,
        CancellationToken cancellationToken = default)
    {
        var emailExists = await _context.AppUsers.AnyAsync(
            x => x.Email == user.Email,
            cancellationToken);

        if (emailExists)
            return null;

        employee.User = user;
        user.Employee = employee;

        _context.Employees.Add(employee);

        await _context.SaveChangesAsync(cancellationToken);

        return employee;
    }

    public async Task<IReadOnlyList<Employee>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Employees
            .AsNoTracking()
            .Include(x => x.User)
            .OrderBy(x => x.FirstName)
            .ToListAsync(cancellationToken);
    }

    public async Task<Employee?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Employees
            .AsNoTracking()
            .Include(x => x.User)
            .FirstOrDefaultAsync(
                x => x.UserId == userId,
                cancellationToken);
    }
}