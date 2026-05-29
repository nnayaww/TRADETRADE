package com.tradepay.dto;

import com.tradepay.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String id;
    private String email;
    private String name;
    private User.Role role;
}
