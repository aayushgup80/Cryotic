
package com.cryotic.process;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;
import java.util.concurrent.*;

public class ProcessSession {

    private final Process process;
    private final Instant startedAt;

    private final ExecutorService executor =
            Executors.newFixedThreadPool(2);

    private final Future<String> outputFuture;
    private final Future<String> errorFuture;

    private ProcessStatus status;
    private Duration additionalWaitUsed = Duration.ZERO;
    private CommandResult result;

    public ProcessSession(Process process) {
        this.process = Objects.requireNonNull(process);
        this.startedAt = Instant.now();
        this.status = ProcessStatus.RUNNING;

        outputFuture = executor.submit(
                () -> StreamReader.read(process.getInputStream())
        );

        errorFuture = executor.submit(
                () -> StreamReader.read(process.getErrorStream())
        );
    }

    public ProcessStatus getStatus() {
        return status;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Duration getElapsedTime() {
        return Duration.between(startedAt, Instant.now());
    }

    public Duration getAdditionalWaitUsed() {
        return additionalWaitUsed;
    }

    public boolean isAlive() {
        return process.isAlive();
    }

    // Wait for a specific duration.
    public boolean waitFor(Duration duration)
            throws InterruptedException {

        boolean finished = process.waitFor(
                duration.toMillis(),
                TimeUnit.MILLISECONDS
        );

        if (finished) {
            status = ProcessStatus.COMPLETED;
        } else {
            status = ProcessStatus.WAITING_FOR_USER;
        }

        return finished;
    }

    // Grant the user another 30 seconds, capped at 60 seconds total.
    public Duration grantAdditionalWait() {

        Duration remaining = ProcessTimeoutPolicy.getRemainingTime(
                getElapsedTime()
        );

        Duration extension = ProcessTimeoutPolicy.WAIT_EXTENSION;

        if (extension.compareTo(remaining) > 0) {
            extension = remaining;
        }

        additionalWaitUsed = additionalWaitUsed.plus(extension);
        status = ProcessStatus.RUNNING;

        return extension;
    }

    public void terminate() throws InterruptedException {
        if (process.isAlive()) {
            process.destroy();

            if (!process.waitFor(2, TimeUnit.SECONDS)) {
                process.destroyForcibly();
                process.waitFor();
            }
        }

        status = ProcessStatus.TERMINATED;
    }

    public CommandResult collectResult()
            throws InterruptedException, ExecutionException {

        process.waitFor();

        String output = outputFuture.get();
        String error = errorFuture.get();
        int exitCode = process.exitValue();

        result = new CommandResult(output, error, exitCode);

        executor.shutdown();
        return result;
    }

    public CommandResult getResult() {
        return result;
    }
}
