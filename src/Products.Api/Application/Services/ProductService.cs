using Products.Api.Application.DTOs;
using Products.Api.Domain.Entities;
using Products.Api.Domain.Interfaces;

namespace Products.Api.Application.Services;

public class ProductService(IProductRepository repository) : IProductService
{
    public async Task<ProductDto> CreateAsync(CreateProductRequest request, CancellationToken cancellationToken = default)
    {
        var product = new Product
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Colour = request.Colour.Trim(),
            Price = request.Price,
            CreatedAtUtc = DateTime.UtcNow
        };

        var created = await repository.AddAsync(product, cancellationToken);
        return MapToDto(created);
    }

    public async Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var products = await repository.GetAllAsync(cancellationToken);
        return products.Select(MapToDto).ToList();
    }

    public async Task<IReadOnlyList<ProductDto>> GetByColourAsync(string colour, CancellationToken cancellationToken = default)
    {
        var products = await repository.GetByColourAsync(colour.Trim(), cancellationToken);
        return products.Select(MapToDto).ToList();
    }

    private static ProductDto MapToDto(Product product) =>
        new(product.Id, product.Name, product.Colour, product.Price, product.CreatedAtUtc);
}
