namespace Products.Api.Application.DTOs;

public record LoginResponse(string Token, DateTime ExpiresAtUtc);
