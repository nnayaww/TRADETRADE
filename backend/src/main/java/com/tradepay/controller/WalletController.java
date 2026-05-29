package com.tradepay.controller;

import com.tradepay.dto.WalletResponse;
import com.tradepay.entity.Transaction;
import com.tradepay.entity.User;
import com.tradepay.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping
    public WalletResponse getWallet(@AuthenticationPrincipal User user) {
        return walletService.getWallet(user.getId());
    }

    @PostMapping("/topup")
    public ResponseEntity<WalletResponse> topUp(@RequestParam BigDecimal amount,
                                                  @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(walletService.topUp(user.getId(), amount, user));
    }

    @GetMapping("/transactions")
    public List<Transaction> getTransactions(@AuthenticationPrincipal User user) {
        return walletService.getTransactions(user.getId());
    }
}
