using Products.Api.Domain.Entities;

namespace Products.Api.Domain.Interfaces;

public interface IProductRepository
{
    Task<Product> AddAsync(Product product, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Product>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Product>> GetByColourAsync(string colour, CancellationToken cancellationToken = default);
}
