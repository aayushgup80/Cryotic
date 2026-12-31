
package com.cryotic.firewall;

public class FirewallRule {

    private final String name;
    private final String direction;
    private final String action;
    private final boolean enabled;

    public FirewallRule(
            String name,
            String direction,
            String action,
            boolean enabled
    ) {
        this.name = name;
        this.direction = direction;
        this.action = action;
        this.enabled = enabled;
    }

    public String getName() {
        return name;
    }

    public String getDirection() {
        return direction;
    }

    public String getAction() {
        return action;
    }

    public boolean isEnabled() {
        return enabled;
    }

    @Override
    public String toString() {
        return "FirewallRule{" +
                "name='" + name + '\'' +
                ", direction='" + direction + '\'' +
                ", action='" + action + '\'' +
                ", enabled=" + enabled +
                '}';
    }
}
