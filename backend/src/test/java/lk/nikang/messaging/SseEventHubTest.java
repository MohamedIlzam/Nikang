package lk.nikang.messaging;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

class SseEventHubTest {

    @Test
    void heartbeatPrunesDisconnectedEmittersAndKeepsHealthyOnes() throws IOException {
        SseEventHub hub = new SseEventHub();
        UUID userId = UUID.randomUUID();

        SseEmitter deadEmitter = mock(SseEmitter.class);
        doThrow(new IOException("broken pipe"))
            .when(deadEmitter).send(any(SseEmitter.SseEventBuilder.class));

        SseEmitter healthyEmitter = mock(SseEmitter.class);

        hub.registerEmitter(userId, deadEmitter);
        hub.registerEmitter(userId, healthyEmitter);
        assertThat(hub.activeEmitterCount(userId)).isEqualTo(2);

        hub.sendHeartbeat();
        assertThat(hub.activeEmitterCount(userId)).isEqualTo(1);

        hub.onMessageCreated(new MessageCreatedEvent(List.of(userId), Map.of("text", "hello")));
        assertThat(hub.activeEmitterCount(userId)).isEqualTo(1);
    }
}
