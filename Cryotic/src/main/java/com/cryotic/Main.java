
package com.cryotic;
import com.cryotic.process.CommandResult;
import com.cryotic.process.ProcessSession;
import com.cryotic.process.WindowsCommandExecutor;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        WindowsCommandExecutor executor = new WindowsCommandExecutor();

        try{
            ProcessSession session = executor.start(
                    List.of("cmd.exe", "/c", "echo", "Cryotic is running")
            );
            System.out.println("Process started: " + session.isAlive());
        } catch (IOException e) {
            System.out.println("Failed to start the process: " + e.getMessage());
        }
    }
}
