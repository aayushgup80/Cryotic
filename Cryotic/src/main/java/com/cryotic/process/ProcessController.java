
package com.cryotic.process;

import java.time.Duration;

public class ProcessController {

    private final ProcessSession session;

    public ProcessController(ProcessSession session) {
        this.session = session;
    }

    public ProcessStatus monitor() throws InterruptedException {

        while (session.isAlive()) {

            Duration elapsed = session.getElapsedTime();

            Duration remaining =
                    ProcessTimeoutPolicy.getRemainingTime(elapsed);

            if (remaining.isZero()) {
                session.terminate();
                return ProcessStatus.TIMED_OUT;
            }

            Duration waitTime = remaining.compareTo(
                    ProcessTimeoutPolicy.INITIAL_TIMEOUT
            ) > 0
                    ? ProcessTimeoutPolicy.INITIAL_TIMEOUT
                    : remaining;

            boolean finished = session.waitFor(waitTime);

            if (finished) {
                return ProcessStatus.COMPLETED;
            }

            if (session.getElapsedTime().compareTo(
                    ProcessTimeoutPolicy.INITIAL_TIMEOUT
            ) >= 0) {

                return ProcessStatus.WAITING_FOR_USER;
            }
        }

        return session.getStatus();
    }

    public Duration waitForUserDecision() {
        return session.grantAdditionalWait();
    }

    public void terminate() throws InterruptedException {
        session.terminate();
    }
}
