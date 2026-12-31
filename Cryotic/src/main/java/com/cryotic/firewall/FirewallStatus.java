
package com.cryotic.firewall;

public class FirewallStatus {

    private final boolean domainEnabled;
    private final boolean privateEnabled;
    private final boolean publicEnabled;

    public FirewallStatus(
            boolean domainEnabled,
            boolean privateEnabled,
            boolean publicEnabled
    ) {
        this.domainEnabled = domainEnabled;
        this.privateEnabled = privateEnabled;
        this.publicEnabled = publicEnabled;
    }

    public boolean isDomainEnabled() {
        return domainEnabled;
    }

    public boolean isPrivateEnabled() {
        return privateEnabled;
    }

    public boolean isPublicEnabled() {
        return publicEnabled;
    }

    public boolean isFullyEnabled() {
        return domainEnabled && privateEnabled && publicEnabled;
    }

    @Override
    public String toString() {
        return "FirewallStatus{" +
                "Domain=" + domainEnabled +
                ", Private=" + privateEnabled +
                ", Public=" + publicEnabled +
                '}';
    }
}
