
package com.cryotic;
import com.cryotic.firewall.*;
import com.cryotic.process.*;
import com.cryotic.firewall.WindowsFirewallChecker;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.ExecutionException;

public class Main {

    public static void main(String[] args) throws IOException, ExecutionException, InterruptedException {

        WindowsCommandExecutor executor = new WindowsCommandExecutor();


        try {
            WindowsFirewallChecker checker = new WindowsFirewallChecker();

            var status = checker.checkStatus();

            System.out.println("Windows Firewall Status:");
            System.out.println(status);

        } catch (Exception e) {
            System.out.println("Firewall check failed: " + e.getMessage());
        }

        WindowsFirewallRuleReader reader = new WindowsFirewallRuleReader();

        var rules = reader.getRules();

        System.out.println("Total firewall rules: " + rules.size());

        rules.stream()
                .limit(10)
                .forEach(System.out::println);

    }
}
