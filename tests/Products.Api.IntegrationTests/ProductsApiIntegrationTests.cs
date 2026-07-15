using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Products.Api.Application.DTOs;
using Products.Api.Infrastructure.Data;

namespace Products.Api.IntegrationTests;

public class ProductsApiIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly JsonSerializerOptions _jsonOptions = new() { PropertyNameCaseInsensitive = true };

    public ProductsApiIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:ProductsDb", "Data Source=integration-tests.db");
        });
    }

    [Fact]
    public async Task HealthEndpoint_ReturnsOk_WithoutAuthentication()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var content = await response.Content.ReadAsStringAsync();
        content.Should().Contain("OK");
    }

    [Fact]
    public async Task GetProducts_WithoutToken_ReturnsUnauthorized()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/products");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task CreateAndGetProducts_WithValidToken_WorksEndToEnd()
    {
        await ResetDatabaseAsync();
        var client = await CreateAuthenticatedClientAsync();

        var createResponse = await client.PostAsJsonAsync("/api/products", new CreateProductRequest("Desk Lamp", "White", 29.99m));
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var getResponse = await client.GetAsync("/api/products");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var products = await getResponse.Content.ReadFromJsonAsync<List<ProductDto>>(_jsonOptions);
        products.Should().NotBeNull();
        products!.Should().ContainSingle(p => p.Name == "Desk Lamp" && p.Colour == "White");
    }

    [Fact]
    public async Task GetProducts_ByColour_ReturnsMatchingProductsOnly()
    {
        await ResetDatabaseAsync();
        var client = await CreateAuthenticatedClientAsync();

        await client.PostAsJsonAsync("/api/products", new CreateProductRequest("Red Mug", "Red", 9.99m));
        await client.PostAsJsonAsync("/api/products", new CreateProductRequest("Blue Mug", "Blue", 9.99m));

        var response = await client.GetAsync("/api/products?colour=Red");
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var products = await response.Content.ReadFromJsonAsync<List<ProductDto>>(_jsonOptions);
        products.Should().NotBeNull();
        products!.Should().HaveCount(1);
        products[0].Colour.Should().Be("Red");
    }

    [Fact]
    public async Task Login_WithInvalidCredentials_ReturnsUnauthorized()
    {
        var client = _factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginRequest("admin", "bad-password"));

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private async Task<HttpClient> CreateAuthenticatedClientAsync()
    {
        var client = _factory.CreateClient();
        var loginResponse = await client.PostAsJsonAsync("/api/auth/login", new LoginRequest("admin", "Admin123!"));
        loginResponse.EnsureSuccessStatusCode();

        var login = await loginResponse.Content.ReadFromJsonAsync<LoginResponse>(_jsonOptions);
        login.Should().NotBeNull();

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login!.Token);
        return client;
    }

    private async Task ResetDatabaseAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ProductsDbContext>();
        await dbContext.Database.EnsureDeletedAsync();
        await dbContext.Database.EnsureCreatedAsync();
    }
}
