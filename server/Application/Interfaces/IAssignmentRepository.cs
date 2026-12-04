using Domain.Entities;

namespace Application.Interfaces;

public interface IAssignmentRepository
{
    Task<Asset?> GetAssetForAssignmentAsync(
        Guid assetId,
        CancellationToken cancellationToken = default);

    Task<Employee?> GetEmployeeForAssignmentAsync(
        Guid employeeId,
        CancellationToken cancellationToken = default);

    Task CreateAsync(
        AssetAssignment assignment,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssetAssignment>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<AssetAssignment?> GetByIdAsync(
        Guid assignmentId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssetAssignment>> GetMyActiveAssignmentsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssetAssignment>> GetMyAssignmentHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task SaveChangesAsync(
        CancellationToken cancellationToken = default);
}