using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class AssignmentRepository : IAssignmentRepository
{
    private readonly AssetHubDbContext _context;

    public AssignmentRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<Asset?> GetAssetForAssignmentAsync(
        Guid assetId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Assets
            .FirstOrDefaultAsync(x => x.Id == assetId, cancellationToken);
    }

    public async Task<Employee?> GetEmployeeForAssignmentAsync(
        Guid employeeId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Employees
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == employeeId, cancellationToken);
    }

    public async Task CreateAsync(
        AssetAssignment assignment,
        CancellationToken cancellationToken = default)
    {
        _context.AssetAssignments.Add(assignment);

        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AssetAssignment>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetAssignments
            .AsNoTracking()
            .Include(x => x.Asset)
            .Include(x => x.Employee)
                .ThenInclude(x => x.User)
            .OrderByDescending(x => x.AssignedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<AssetAssignment?> GetByIdAsync(
        Guid assignmentId,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetAssignments
            .Include(x => x.Asset)
            .Include(x => x.Employee)
                .ThenInclude(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == assignmentId, cancellationToken);
    }

    public async Task<IReadOnlyList<AssetAssignment>> GetMyActiveAssignmentsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetAssignments
            .AsNoTracking()
            .Include(x => x.Asset)
            .Include(x => x.Employee)
                .ThenInclude(x => x.User)
            .Where(x =>
                x.Employee.UserId == userId &&
                x.ReturnedAtUtc == null)
            .OrderByDescending(x => x.AssignedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<AssetAssignment>> GetMyAssignmentHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetAssignments
            .AsNoTracking()
            .Include(x => x.Asset)
            .Include(x => x.Employee)
                .ThenInclude(x => x.User)
            .Where(x => x.Employee.UserId == userId)
            .OrderByDescending(x => x.AssignedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}