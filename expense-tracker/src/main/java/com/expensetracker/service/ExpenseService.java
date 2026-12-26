
package com.expensetracker.service;

import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import com.expensetracker.repository.ExpenseRepository;
import com.expensetracker.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            UserRepository userRepository) {

        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    // Get user
    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Add expense for a specific user
    public Expense addExpense(Long userId, Expense expense) {
        User user = getUser(userId);
        expense.setUser(user);
        return expenseRepository.save(expense);
    }

    // Get all expenses of a specific user
    public List<Expense> getAllExpenses(Long userId) {
        return expenseRepository.findByUserId(userId);
    }

    // Get one expense belonging to a specific user
    public Optional<Expense> getExpenseById(Long id, Long userId) {
        return expenseRepository.findByIdAndUserId(id, userId);
    }

    // Update expense belonging to a specific user
    public Expense updateExpense(Long id, Long userId, Expense updatedExpense) {

        Expense existingExpense = expenseRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        existingExpense.setDescription(updatedExpense.getDescription());
        existingExpense.setAmount(updatedExpense.getAmount());
        existingExpense.setType(updatedExpense.getType());
        existingExpense.setCategory(updatedExpense.getCategory());
        existingExpense.setDate(updatedExpense.getDate());

        return expenseRepository.save(existingExpense);
    }

    // Delete expense belonging to a specific user
    public void deleteExpense(Long id, Long userId) {

        Expense existingExpense = expenseRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        expenseRepository.delete(existingExpense);
    }
}
