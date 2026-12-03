using Domain.Enums;
namespace Domain.Entities;

public class AppUser
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Employee;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    // Navigation Properties
    public Employee? Employee { get; set; }
    public ICollection<AssetAssignment> CreatedAssignments { get; set; } = new List<AssetAssignment>();
}
