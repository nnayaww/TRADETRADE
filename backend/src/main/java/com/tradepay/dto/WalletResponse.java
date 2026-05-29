package com.tradepay.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data @AllArgsConstructor
public class WalletResponse {
    private String id;
    private BigDecimal balance;
}
