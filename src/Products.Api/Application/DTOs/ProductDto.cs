namespace Products.Api.Application.DTOs;

public record ProductDto(
    Guid Id,
    string Name,
    string Colour,
    decimal Price,
    DateTime CreatedAtUtc);
