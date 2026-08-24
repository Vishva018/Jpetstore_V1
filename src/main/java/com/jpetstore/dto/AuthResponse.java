package com.jpetstore.dto;

/**
 * Response body returned by POST /api/auth/register and POST /api/auth/login
 * on success. Contains the JWT the frontend must send on subsequent
 * requests (as "Authorization: Bearer {token}"), plus basic, non-sensitive
 * customer info to display in the UI.
 */
public class AuthResponse {

    private String token;
    private Long customerId;
    private String fullName;
    private String email;

    public AuthResponse(String token, Long customerId, String fullName, String email) {
        this.token = token;
        this.customerId = customerId;
        this.fullName = fullName;
        this.email = email;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
