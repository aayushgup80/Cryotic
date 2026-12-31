
package com.cryotic.process;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.ExecutionException;

public class ProcessSession {

    private final Process process;
    private final Instant startedAt;

    private ProcessStatus status;

    private Duration additionalWaitUsed;

    private CommandResult result;

public ProcessSession(Process process) {
        this.process = process;
        this.startedAt = Instant.now();
        this.status = ProcessStatus.RUNNING;
        this.additionalWaitUsed = Duration.ZERO;
        this.result = null;
    }
    public ProcessStatus getStatus() {
        return status;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Duration getAdditionalWaitUsed() {
        return additionalWaitUsed;
    }

    public CommandResult getResult() {
        return result;
    }

    public Duration getElapsedTime() {
        return Duration.between(startedAt, Instant.now());
    }

    public Duration getRemainingTime() {
        return ProcessTimeoutPolicy.getRemainingTime(getElapsedTime());
    }

    public boolean hasTimedOut() {
        return getElapsedTime().compareTo(
                ProcessTimeoutPolicy.INITIAL_TIMEOUT
        ) >= 0;
    }

    public boolean isAlive() {
        return process.isAlive();
    }
    public void terminate() {
        if (process.isAlive()) {
            process.destroy();
            status = ProcessStatus.TERMINATED;
        }
    }
    public CommandResult collectResult()
            throws InterruptedException, ExecutionException {

        ExecutorService executor = Executors.newFixedThreadPool(2);

        try {
            Future<String> outputFuture = executor.submit(
                    () -> StreamReader.read(process.getInputStream())
            );

            Future<String> errorFuture = executor.submit(
                    () -> StreamReader.read(process.getErrorStream())
            );

            int exitCode = process.waitFor();

            String output = outputFuture.get();
            String error = errorFuture.get();

            result = new CommandResult(output, error, exitCode);
            status = ProcessStatus.COMPLETED;

            return result;

        } finally {
            executor.shutdownNow();
        }
    }
}
