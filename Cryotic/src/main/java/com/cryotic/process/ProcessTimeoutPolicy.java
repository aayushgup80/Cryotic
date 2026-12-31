package com.cryotic.process;

import java.time.Duration;

public final class ProcessTimeoutPolicy {

    public static final Duration INITIAL_TIMEOUT =
            Duration.ofSeconds(15);

    public static final Duration WAIT_EXTENSION =
            Duration.ofSeconds(30);

    public static final Duration MAX_TOTAL_TIME =
            Duration.ofSeconds(60);

    private ProcessTimeoutPolicy() {
    }

    public static Duration getRemainingTime(Duration elapsed) {
        Duration remaining = MAX_TOTAL_TIME.minus(elapsed);

        return remaining.isNegative()
                ? Duration.ZERO
                : remaining;
    }
}