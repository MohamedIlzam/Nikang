package lk.nikang.users;

import jakarta.validation.Valid;
import lk.nikang.shared.security.AuthenticatedUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserProfileDto getMyProfile(Authentication authentication) {
        AuthenticatedUser user = userService.requireCurrentUser(authentication);
        return userService.getProfile(user);
    }

    @PatchMapping("/me")
    public UserProfileDto updateMyProfile(
        Authentication authentication,
        @Valid @RequestBody UpdateProfileRequest request
    ) {
        AuthenticatedUser user = userService.requireCurrentUser(authentication);
        return userService.updateProfile(user, request);
    }
}
