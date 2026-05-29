package com.tradepay.service;

import com.tradepay.dto.WalletResponse;
import com.tradepay.entity.Transaction;
import com.tradepay.entity.User;
import com.tradepay.entity.Wallet;
import com.tradepay.repository.TransactionRepository;
import com.tradepay.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;

    public WalletResponse getWallet(String userId) {
        Wallet w = walletRepository.findByUser_Id(userId)
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));
        return new WalletResponse(w.getId(), w.getBalance());
    }

    @Transactional
    public WalletResponse topUp(String userId, BigDecimal amount, User user) {
        Wallet w = walletRepository.findByUser_Id(userId)
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));
        w.setBalance(w.getBalance().add(amount));
        walletRepository.save(w);

        transactionRepository.save(Transaction.builder()
                .user(user)
                .type(Transaction.Type.TOPUP)
                .amount(amount)
                .description("Top up")
                .build());

        return new WalletResponse(w.getId(), w.getBalance());
    }

    public List<Transaction> getTransactions(String userId) {
        return transactionRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }
}
