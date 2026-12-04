namespace Application.DTOs.Assignments;

public class AssignmentResponseDto
{
    public Guid Id { get; set; }

    public Guid AssetId { get; set; }
    public string AssetTag { get; set; } = string.Empty;
    public string AssetName { get; set; } = string.Empty;

    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeEmail { get; set; } = string.Empty;

    public Guid AssignedByUserId { get; set; }

    public DateTime AssignedAtUtc { get; set; }
    public DateTime? ReturnedAtUtc { get; set; }

    public string? Notes { get; set; }

    public bool IsReturned => ReturnedAtUtc.HasValue;
}