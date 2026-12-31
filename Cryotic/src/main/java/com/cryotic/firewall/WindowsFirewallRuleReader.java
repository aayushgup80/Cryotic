
package com.cryotic.firewall;

import com.cryotic.process.CommandResult;
import com.cryotic.process.ProcessSession;
import com.cryotic.process.WindowsCommandExecutor;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;

public class WindowsFirewallRuleReader {

    private final WindowsCommandExecutor executor =
            new WindowsCommandExecutor();

    public List<FirewallRule> getRules()
            throws IOException, InterruptedException, ExecutionException {

        ProcessSession session = executor.start(
                List.of(
                        "powershell.exe",
                        "-NoProfile",
                        "-NonInteractive",
                        "-Command",
                        "Get-NetFirewallRule | ForEach-Object { " +
                                "$_.DisplayName + '|' + $_.Direction + '|' + " +
                                "$_.Action + '|' + $_.Enabled }"
                )
        );

        CommandResult result = session.collectResult();

        if (!result.isSuccessful()) {
            throw new IOException(
                    "Could not read firewall rules: " + result.getError()
            );
        }

        List<FirewallRule> rules = new ArrayList<>();

        for (String line : result.getOutput().split("\\R")) {

            String[] parts = line.split("\\|", -1);

            if (parts.length != 4) {
                continue;
            }

            rules.add(new FirewallRule(
                    parts[0],
                    parts[1],
                    parts[2],
                    Boolean.parseBoolean(parts[3])
            ));
        }

        return rules;
    }
}
