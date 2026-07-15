using Microsoft.EntityFrameworkCore;
using Products.Api.Domain.Entities;
using Products.Api.Domain.Interfaces;
using Products.Api.Infrastructure.Data;

namespace Products.Api.Infrastructure.Repositories;

public class ProductRepository(ProductsDbContext dbContext) : IProductRepository
{
    public async Task<Product> AddAsync(Product product, CancellationToken cancellationToken = default)
    {
        dbContext.Products.Add(product);
        await dbContext.SaveChangesAsync(cancellationToken);
        return product;
    }

    public async Task<IReadOnlyList<Product>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.Products
            .AsNoTracking()
            .OrderBy(p => p.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Product>> GetByColourAsync(string colour, CancellationToken cancellationToken = default)
    {
        return await dbContext.Products
            .AsNoTracking()
            .Where(p => p.Colour.ToLower() == colour.ToLower())
            .OrderBy(p => p.Name)
            .ToListAsync(cancellationToken);
    }
}
