using FluentAssertions;
using Moq;
using Products.Api.Application.DTOs;
using Products.Api.Application.Services;
using Products.Api.Domain.Entities;
using Products.Api.Domain.Interfaces;

namespace Products.Api.Tests;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _repositoryMock = new();
    private readonly ProductService _sut;

    public ProductServiceTests()
    {
        _sut = new ProductService(_repositoryMock.Object);
    }

    [Fact]
    public async Task CreateAsync_ReturnsMappedProductDto()
    {
        var request = new CreateProductRequest("Widget", "Blue", 19.99m);
        var savedProduct = new Product
        {
            Id = Guid.NewGuid(),
            Name = "Widget",
            Colour = "Blue",
            Price = 19.99m,
            CreatedAtUtc = DateTime.UtcNow
        };

        _repositoryMock
            .Setup(r => r.AddAsync(It.IsAny<Product>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(savedProduct);

        var result = await _sut.CreateAsync(request);

        result.Name.Should().Be("Widget");
        result.Colour.Should().Be("Blue");
        result.Price.Should().Be(19.99m);
        _repositoryMock.Verify(r => r.AddAsync(
            It.Is<Product>(p => p.Name == "Widget" && p.Colour == "Blue"),
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProducts()
    {
        var products = new List<Product>
        {
            new() { Id = Guid.NewGuid(), Name = "A", Colour = "Red", Price = 1m, CreatedAtUtc = DateTime.UtcNow },
            new() { Id = Guid.NewGuid(), Name = "B", Colour = "Green", Price = 2m, CreatedAtUtc = DateTime.UtcNow }
        };

        _repositoryMock
            .Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(products);

        var result = await _sut.GetAllAsync();

        result.Should().HaveCount(2);
        result.Select(p => p.Name).Should().Contain(["A", "B"]);
    }

    [Fact]
    public async Task GetByColourAsync_ReturnsFilteredProducts()
    {
        var products = new List<Product>
        {
            new() { Id = Guid.NewGuid(), Name = "Blue Chair", Colour = "Blue", Price = 50m, CreatedAtUtc = DateTime.UtcNow }
        };

        _repositoryMock
            .Setup(r => r.GetByColourAsync("Blue", It.IsAny<CancellationToken>()))
            .ReturnsAsync(products);

        var result = await _sut.GetByColourAsync("Blue");

        result.Should().HaveCount(1);
        result[0].Colour.Should().Be("Blue");
        _repositoryMock.Verify(r => r.GetByColourAsync("Blue", It.IsAny<CancellationToken>()), Times.Once);
    }
}
