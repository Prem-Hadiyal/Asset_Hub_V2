using System.ComponentModel.DataAnnotations;
using Application.Validation;

namespace Application.DTOs.Assets;

public class CreateAssetRequestDto
{
    [NotEmptyGuid]
    public Guid CategoryId { get; set; }

    [RequiredText]
    [MaxLength(50)]
    public string AssetTag { get; set; } = string.Empty;

    [RequiredText]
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

    [Range(typeof(decimal), "0", "9999999999999999.99")]
    public decimal? PurchaseCost { get; set; }
}