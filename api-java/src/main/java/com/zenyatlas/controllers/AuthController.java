package com.zenyatlas.controllers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zenyatlas.models.User;
import com.zenyatlas.models.UserSession;
import com.zenyatlas.repositories.UserRepository;
import com.zenyatlas.repositories.UserSessionRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final BCryptPasswordEncoder bcrypt;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    // Valores opcionais do Google — não causam falha se não configurados
    @Value("${google.client.id:}")
    private String googleClientId;

    @Value("${google.client.secret:}")
    private String googleClientSecret;

    @Value("${google.redirect.uri:http://localhost:8001/api/auth/google/callback}")
    private String googleRedirectUri;

    @Value("${frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Autowired
    public AuthController(UserRepository userRepository,
                          UserSessionRepository sessionRepository,
                          BCryptPasswordEncoder bcrypt) {
        this.userRepository    = userRepository;
        this.sessionRepository = sessionRepository;
        this.bcrypt            = bcrypt;
    }

    // ══════════════════════════════════════════════════════
    // CADASTRO
    // ══════════════════════════════════════════════════════
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            String name  = body.get("name");
            String pass  = body.get("password");

            if (email == null || email.isBlank() ||
                name  == null || name.isBlank()  ||
                pass  == null || pass.length() < 6) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Nome, e-mail e senha (mín. 6 caracteres) são obrigatórios."));
            }

            String emailNorm = email.toLowerCase().trim();

            if (userRepository.existsByEmail(emailNorm)) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Este e-mail já está cadastrado."));
            }

            User user = new User();
            user.setId(UUID.randomUUID().toString());
            user.setEmail(emailNorm);
            user.setName(name.trim());
            user.setPasswordHash(bcrypt.encode(pass));
            user.setProvider("local");
            user.setIsAdmin(false);
            userRepository.save(user);

            String sessionId = createSession(user.getId());

            return ResponseEntity.ok(Map.of(
                "session_id", sessionId,
                "user", toDTO(user)
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Erro ao cadastrar: " + e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    // LOGIN
    // ══════════════════════════════════════════════════════
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            String email = body.get("email");
            String pass  = body.get("password");

            if (email == null || email.isBlank() || pass == null || pass.isBlank()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "E-mail e senha são obrigatórios."));
            }

            Optional<User> opt = userRepository.findByEmail(email.toLowerCase().trim());
            if (opt.isEmpty()) {
                return ResponseEntity.status(401)
                    .body(Map.of("error", "E-mail ou senha incorretos."));
            }

            User user = opt.get();
            if (user.getPasswordHash() == null || !bcrypt.matches(pass, user.getPasswordHash())) {
                return ResponseEntity.status(401)
                    .body(Map.of("error", "E-mail ou senha incorretos."));
            }

            String sessionId = createSession(user.getId());

            return ResponseEntity.ok(Map.of(
                "session_id", sessionId,
                "user", toDTO(user)
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Erro ao fazer login: " + e.getMessage()));
        }
    }

    // ══════════════════════════════════════════════════════
    // GOOGLE — Passo 1: redireciona para o Google
    // ══════════════════════════════════════════════════════
    @GetMapping("/google/login")
    public void googleLogin(HttpServletResponse response) throws IOException {
        boolean configured = googleClientId != null
            && !googleClientId.isBlank()
            && !googleClientId.startsWith("COLE_");

        if (!configured) {
            response.sendRedirect(frontendUrl + "/login?error=google_not_configured");
            return;
        }

        String url = "https://accounts.google.com/o/oauth2/v2/auth"
            + "?client_id="    + enc(googleClientId)
            + "&redirect_uri=" + enc(googleRedirectUri)
            + "&response_type=code"
            + "&scope="        + enc("openid email profile")
            + "&access_type=offline"
            + "&prompt=select_account";

        response.sendRedirect(url);
    }

    // ══════════════════════════════════════════════════════
    // GOOGLE — Passo 2: callback
    // ══════════════════════════════════════════════════════
    @GetMapping("/google/callback")
    public void googleCallback(@RequestParam("code") String code,
                               HttpServletResponse response) throws IOException {
        try {
            String tokenBody = "code="          + enc(code)
                + "&client_id="     + enc(googleClientId)
                + "&client_secret=" + enc(googleClientSecret)
                + "&redirect_uri="  + enc(googleRedirectUri)
                + "&grant_type=authorization_code";

            HttpRequest tokenReq = HttpRequest.newBuilder()
                .uri(URI.create("https://oauth2.googleapis.com/token"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(tokenBody))
                .build();

            String tokenJson   = httpClient.send(tokenReq, HttpResponse.BodyHandlers.ofString()).body();
            String accessToken = mapper.readTree(tokenJson).get("access_token").asText();

            HttpRequest userReq = HttpRequest.newBuilder()
                .uri(URI.create("https://www.googleapis.com/oauth2/v3/userinfo"))
                .header("Authorization", "Bearer " + accessToken)
                .GET().build();

            JsonNode node    = mapper.readTree(httpClient.send(userReq, HttpResponse.BodyHandlers.ofString()).body());
            String email     = node.get("email").asText();
            String name      = node.has("name")    ? node.get("name").asText()    : email;
            String picture   = node.has("picture") ? node.get("picture").asText() : "";

            User user = userRepository.findByEmail(email).orElseGet(() -> {
                User u = new User();
                u.setId(UUID.randomUUID().toString());
                u.setEmail(email);
                u.setProvider("google");
                u.setIsAdmin(false);
                return u;
            });
            user.setName(name);
            user.setPicture(picture);
            userRepository.save(user);

            String sessionId = createSession(user.getId());

            response.sendRedirect(frontendUrl + "/auth/callback"
                + "?session_id=" + enc(sessionId)
                + "&name="       + enc(name)
                + "&email="      + enc(email)
                + "&picture="    + enc(picture));

        } catch (Exception e) {
            response.sendRedirect(frontendUrl + "/login?error=google_failed");
        }
    }

    // ══════════════════════════════════════════════════════
    // USUÁRIO ATUAL
    // ══════════════════════════════════════════════════════
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("error", "Não autenticado."));
        }
        return ResponseEntity.ok(toDTO((User) auth.getPrincipal()));
    }

    // ══════════════════════════════════════════════════════
    // LOGOUT
    // ══════════════════════════════════════════════════════
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @RequestHeader(value = "Authorization", required = false) String header) {
        try {
            if (header != null && header.startsWith("Bearer ")) {
                sessionRepository.deleteById(header.substring(7));
            }
        } catch (Exception ignored) {}
        return ResponseEntity.ok(Map.of("message", "Logout realizado."));
    }

    // ══════════════════════════════════════════════════════
    // Helpers
    // ══════════════════════════════════════════════════════
    private String createSession(String userId) {
        UserSession s = new UserSession();
        s.setId(UUID.randomUUID().toString());
        s.setUserId(userId);
        s.setExpiresAt(LocalDateTime.now().plusDays(7));
        sessionRepository.save(s);
        return s.getId();
    }

    private Map<String, Object> toDTO(User u) {
        Map<String, Object> m = new HashMap<>();
        m.put("id",      u.getId());
        m.put("email",   u.getEmail());
        m.put("name",    u.getName());
        m.put("picture", u.getPicture() != null ? u.getPicture() : "");
        m.put("isAdmin", Boolean.TRUE.equals(u.getIsAdmin()));
        return m;
    }

    private String enc(String s) {
        if (s == null) return "";
        return URLEncoder.encode(s, StandardCharsets.UTF_8);
    }
}
