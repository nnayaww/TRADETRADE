package com.tradepay.service;

import com.tradepay.config.JwtUtil;
import com.tradepay.dto.AuthRequest;
import com.tradepay.dto.AuthResponse;
import com.tradepay.dto.SignupRequest;
import com.tradepay.entity.User;
import com.tradepay.entity.Wallet;
import com.tradepay.repository.UserRepository;
import com.tradepay.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .name(req.getName())
                .role(req.getRole())
                .phone(req.getPhone())
                .build();
        user = userRepository.save(user);

        // Create wallet with welcome bonus for buyers
        BigDecimal initialBalance = user.getRole() == User.Role.BUYER
                ? new BigDecimal("500.00") : BigDecimal.ZERO;
        walletRepository.save(Wallet.builder().user(user).balance(initialBalance).build());

        String token = jwtUtil.generateToken(user.getId(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getName(), user.getRole());
    }

    public AuthResponse login(AuthRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        String token = jwtUtil.generateToken(user.getId(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getName(), user.getRole());
    }
}
