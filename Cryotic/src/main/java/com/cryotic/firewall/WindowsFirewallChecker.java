
package com.cryotic.firewall;

import com.cryotic.process.CommandResult;
import com.cryotic.process.ProcessSession;
import com.cryotic.process.WindowsCommandExecutor;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.ExecutionException;

public class WindowsFirewallChecker {

    private final WindowsCommandExecutor executor =
            new WindowsCommandExecutor();

    public FirewallStatus checkStatus()
            throws IOException, InterruptedException, ExecutionException {

        ProcessSession session = executor.start(
                List.of(
                        "powershell.exe",
                        "-NoProfile",
                        "-NonInteractive",
                        "-Command",
                        "Get-NetFirewallProfile | ForEach-Object { " +
                                "$_.Name + '=' + $_.Enabled }"
                )
        );

        CommandResult result = session.collectResult();

        if (!result.isSuccessful()) {
            throw new IOException(
                    "Firewall check failed: " + result.getError()
            );
        }

        String output = result.getOutput();

        boolean domain = false;
        boolean privateProfile = false;
        boolean publicProfile = false;

        for (String line : output.split("\\R")) {

            String[] parts = line.trim().split("=");

            if (parts.length != 2) {
                continue;
            }

            boolean enabled = Boolean.parseBoolean(parts[1]);

            switch (parts[0]) {
                case "Domain" -> domain = enabled;
                case "Private" -> privateProfile = enabled;
                case "Public" -> publicProfile = enabled;
            }
        }

        return new FirewallStatus(
                domain,
                privateProfile,
                publicProfile
        );
    }
}
