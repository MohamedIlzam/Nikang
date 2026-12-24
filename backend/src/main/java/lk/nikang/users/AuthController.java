package lk.nikang.users;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lk.nikang.shared.security.AuthenticatedUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserService userService;
    private final String sessionCookieName;
    private final boolean secureCookie;

    public AuthController(
        UserService userService,
        @Value("${server.servlet.session.cookie.name:NIKANG_SESSION}") String sessionCookieName,
        @Value("${server.servlet.session.cookie.secure:false}") boolean secureCookie
    ) {
        this.userService = userService;
        this.sessionCookieName = sessionCookieName;
        this.secureCookie = secureCookie;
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
