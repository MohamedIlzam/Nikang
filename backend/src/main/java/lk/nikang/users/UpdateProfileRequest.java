package lk.nikang.users;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Editable profile fields only. Identity, verification, and account status
 * are strictly server-controlled and intentionally excluded.
 */
public record UpdateProfileRequest(
    @Size(min = 2, max = 60, message = "Display name must be between 2 and 60 characters.")
    @Pattern(regexp = ".*\\S.*", message = "Display name cannot be blank.")
    String name,
    String town,
    @Size(max = 80, message = "Role label must be at most 80 characters.")
    String role
) {
}
