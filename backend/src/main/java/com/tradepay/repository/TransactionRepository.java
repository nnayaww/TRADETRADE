package com.tradepay.repository;

import com.tradepay.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, String> {
    List<Transaction> findByUser_IdOrderByCreatedAtDesc(String userId);
}
