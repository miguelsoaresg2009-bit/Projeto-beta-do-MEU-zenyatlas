package com.zenyatlas.security;

import com.zenyatlas.models.User;
import com.zenyatlas.models.UserSession;
import com.zenyatlas.repositories.UserRepository;
import com.zenyatlas.repositories.UserSessionRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

@Component
public class SessionAuthFilter extends OncePerRequestFilter {

    private final UserSessionRepository sessionRepository;
    private final UserRepository userRepository;

    public SessionAuthFilter(UserSessionRepository sessionRepository,
                             UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository    = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String sessionId = header.substring(7);

            try {
                Optional<UserSession> sessionOpt =
                    sessionRepository.findByIdAndExpiresAtAfter(sessionId, LocalDateTime.now());

                if (sessionOpt.isPresent()) {
                    Optional<User> userOpt =
                        userRepository.findById(sessionOpt.get().getUserId());

                    if (userOpt.isPresent()) {
                        User user = userOpt.get();

                        var authority = Boolean.TRUE.equals(user.getIsAdmin())
                            ? new SimpleGrantedAuthority("ROLE_ADMIN")
                            : new SimpleGrantedAuthority("ROLE_USER");

                        UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(
                                user, null, Collections.singletonList(authority));

                        SecurityContextHolder.getContext().setAuthentication(auth);
                    }
                }
            } catch (Exception e) {
                // Sessão inválida ou expirada — continua sem autenticar
                SecurityContextHolder.clearContext();
            }
        }

        chain.doFilter(request, response);
    }
}
