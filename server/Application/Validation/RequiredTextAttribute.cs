using System.ComponentModel.DataAnnotations;

namespace Application.Validation;

public class RequiredTextAttribute : ValidationAttribute
{
    public override bool IsValid(object? value)
    {
        return value is string text && !string.IsNullOrWhiteSpace(text);
    }
}