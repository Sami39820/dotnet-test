namespace Products.Api.Infrastructure.Auth;

public interface IAuthService
{
    bool ValidateCredentials(string username, string password);
}

public class AuthService : IAuthService
{
    private static readonly Dictionary<string, string> DemoUsers = new(StringComparer.OrdinalIgnoreCase)
    {
        ["admin"] = "Admin123!",
        ["demo"] = "Demo123!"
    };

    public bool ValidateCredentials(string username, string password) =>
        DemoUsers.TryGetValue(username, out var expectedPassword) &&
        expectedPassword == password;
}
