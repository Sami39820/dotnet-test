using Products.Api.Application.DTOs;

namespace Products.Api.Application.Services;

public interface IProductService
{
    Task<ProductDto> CreateAsync(CreateProductRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ProductDto>> GetByColourAsync(string colour, CancellationToken cancellationToken = default);
}
