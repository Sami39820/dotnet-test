using FluentAssertions;
using Products.Api.Infrastructure.Auth;

namespace Products.Api.Tests;

public class AuthServiceTests
{
    private readonly AuthService _sut = new();

    [Theory]
    [InlineData("admin", "Admin123!", true)]
    [InlineData("demo", "Demo123!", true)]
    [InlineData("admin", "wrong", false)]
    [InlineData("unknown", "Admin123!", false)]
    public void ValidateCredentials_ReturnsExpectedResult(string username, string password, bool expected)
    {
        var result = _sut.ValidateCredentials(username, password);
        result.Should().Be(expected);
    }
}
