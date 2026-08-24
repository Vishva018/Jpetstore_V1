package com.jpetstore.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * Handles creation and verification of JSON Web Tokens (JWTs) used to
 * authenticate customers on subsequent requests after login.
 *
 * A JWT is a signed piece of text the server hands to the frontend after a
 * successful login. The frontend stores it (in localStorage) and sends it
 * back on every request that needs authentication, in the header:
 *   Authorization: Bearer {token}
 *
 * Because it is cryptographically signed with a secret key only the server
 * knows, the server can trust the token's contents (the customer's email)
 * without needing to look anything up in a session store — this is what
 * makes JWT authentication "stateless".
 */
@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final long expirationMillis;

    public JwtUtil(
            @Value("${jpetstore.jwt.secret}") String secret,
            @Value("${jpetstore.jwt.expiration-ms}") long expirationMillis) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMillis = expirationMillis;
    }

    /**
     * Generates a signed JWT containing the customer's email as the subject.
     */
    public String generateToken(String email) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMillis);

        return Jwts.builder()
                .subject(email)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(secretKey)
                .compact();
    }

    /**
     * Extracts the email (subject) from a valid token.
     * Throws a JwtException if the token is invalid, tampered with, or expired.
     */
    public String extractEmail(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }

    /**
     * Returns true if the token is well-formed, correctly signed, and not expired.
     */
    public boolean isTokenValid(String token) {
        try {
            Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
