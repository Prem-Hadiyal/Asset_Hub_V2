using System.ComponentModel.DataAnnotations;

namespace Application.DTOs.Assets;

public class UpdateAssetRequestDto
{
    [Required]
    public Guid CategoryId { get; set; }

    [Required]
    [MaxLength(50)]
    public string AssetTag { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? SerialNumber { get; set; }

    [MaxLength(100)]
    public string? Manufacturer { get; set; }

    [MaxLength(100)]
    public string? Model { get; set; }

    [MaxLength(1000)]
    public string? Description { get; set; }

    public DateTime? PurchaseDate { get; set; }

    [Range(typeof(decimal), "0", "999999999999")]
    public decimal? PurchaseCost { get; set; }
}