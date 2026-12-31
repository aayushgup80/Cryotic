package com.cryotic.process;

public final class CommandResult {

    private final String output;
    private final String error;
    private final int exitCode;

    public CommandResult(String output, String error, int exitCode){
        this.output = output;
        this.error = error;
        this.exitCode = exitCode;
    }

    public String getOutput(){
        return output;
    }
    public String getError(){
        return error;
    }
    public int getExitCode(){
        return exitCode;
    }
    public boolean isSuccessful(){
        return exitCode == 0;
    }
}
