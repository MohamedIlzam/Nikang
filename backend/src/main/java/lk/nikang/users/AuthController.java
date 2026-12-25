package lk.nikang.users;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lk.nikang.shared.security.AuthenticatedUser;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    public record AuthConfigResponse(
        boolean oidcEnabled,
        String loginUrl,
        String switchAccountUrl,
        String idpLogoutUrl,
        String registrationUrl
    ) {
    }

    private final UserService userService;
    private final String sessionCookieName;
    private final boolean secureCookie;
    private final boolean oidcEnabled;
    private final String idpLogoutUrl;
    private final String registrationUrl;

    public AuthController(
        UserService userService,
        ObjectProvider<ClientRegistrationRepository> clientRegistrationRepositoryProvider,
        @Value("${server.servlet.session.cookie.name:NIKANG_SESSION}") String sessionCookieName,
        @Value("${server.servlet.session.cookie.secure:false}") boolean secureCookie,
        @Value("${nikang.auth.idp-logout-url:https://localhost:9443/oidc/logout}") String idpLogoutUrl,
        @Value("${nikang.auth.registration-url:https://localhost:9443/accountrecoveryendpoint/register.do}") String registrationUrl
    ) {
        this.userService = userService;
        this.oidcEnabled = clientRegistrationRepositoryProvider.getIfAvailable() != null;
        this.sessionCookieName = sessionCookieName;
        this.secureCookie = secureCookie;
        this.idpLogoutUrl = idpLogoutUrl;
        this.registrationUrl = registrationUrl;
    }

    @GetMapping("/config")
    public AuthConfigResponse authConfig() {
        return new AuthConfigResponse(
            oidcEnabled,
            "/oauth2/authorization/wso2is",
            "/oauth2/authorization/wso2is?prompt=login",
            idpLogoutUrl,
            registrationUrl
        );
    }

    @GetMapping("/me")
    public UserProfileDto currentUser(Authentication authentication) {
        AuthenticatedUser user = userService.requireCurrentUser(authentication);
        return userService.getProfile(user);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();

        Cookie expired = new Cookie(sessionCookieName, "");
        expired.setPath("/");
        expired.setHttpOnly(true);
        expired.setSecure(secureCookie);
        expired.setMaxAge(0);
        response.addCookie(expired);

        return ResponseEntity.noContent().build();
    }
}
