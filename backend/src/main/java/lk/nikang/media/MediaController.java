package lk.nikang.media;

import jakarta.validation.Valid;
import lk.nikang.shared.security.AuthenticatedUser;
import lk.nikang.shared.security.CurrentUserResolver;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private final MediaService mediaService;
    private final CurrentUserResolver currentUserResolver;

    public MediaController(MediaService mediaService, CurrentUserResolver currentUserResolver) {
        this.mediaService = mediaService;
        this.currentUserResolver = currentUserResolver;
    }

    @PostMapping("/presign")
    public PresignUploadResponse presignUpload(
        Authentication authentication,
        @Valid @RequestBody PresignUploadRequest request
    ) {
        AuthenticatedUser user = currentUserResolver.requireCurrentUser(authentication);
        return mediaService.presignUpload(user.id(), request);
    }
}
