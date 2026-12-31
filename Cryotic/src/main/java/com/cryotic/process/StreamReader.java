package com.cryotic.process;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

public class StreamReader {

    public static String read(InputStream stream) throws IOException {

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(stream, StandardCharsets.UTF_8))) {

            return reader.lines()
                    .collect(Collectors.joining("\n"));
        }
    }
}