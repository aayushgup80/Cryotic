package com.cryotic.process;

import java.io.IOException;
import java.util.List;

public class WindowsCommandExecutor {

    public ProcessSession start(List<String> command) throws IOException {

        if (command == null || command.isEmpty()) {
            throw new IllegalArgumentException("Command cannot be empty.");
        }

        ProcessBuilder builder = new ProcessBuilder(command);

        Process process = builder.start();

        return new ProcessSession(process);
    }
}