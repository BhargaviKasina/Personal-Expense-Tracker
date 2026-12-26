package com.expensetracker.service;

import com.expensetracker.dto.BudgetSummary;
import com.expensetracker.entity.Budget;
import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.ExpenseRepository;
import com.expensetracker.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.util.List;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            ExpenseRepository expenseRepository,
            UserRepository userRepository) {

        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    public Budget saveOrUpdateBudget(Long userId, String month, Double amount) {

        validateBudget(month, amount);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Budget budget = budgetRepository.findByUserIdAndMonth(userId, month)
                .orElse(new Budget());

        budget.setUser(user);
        budget.setMonth(month);
        budget.setAmount(amount);

        return budgetRepository.save(budget);
    }

    public List<Budget> getBudgets(Long userId) {
        return budgetRepository.findByUserId(userId);
    }

    public BudgetSummary getBudgetSummary(Long userId, String month) {

        if (month == null || !month.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw new IllegalArgumentException("Month must be in YYYY-MM format");
        }

        Budget budget = budgetRepository.findByUserIdAndMonth(userId, month)
                .orElseThrow(() -> new RuntimeException("Budget not found for this month"));

        double spent = expenseRepository.findByUserId(userId)
                .stream()
                .filter(expense -> expense.getDate() != null)
                .filter(expense -> "EXPENSE".equalsIgnoreCase(expense.getType()))
                .filter(expense -> YearMonth.from(expense.getDate()).toString().equals(month))
                .mapToDouble(expense -> expense.getAmount() == null ? 0.0 : expense.getAmount())
                .sum();

        double budgetAmount = budget.getAmount();
        double remaining = budgetAmount - spent;
        double percentage = budgetAmount > 0
                ? (spent / budgetAmount) * 100
                : 0;

        String status;

        if (percentage >= 100) {
            status = "EXCEEDED";
        } else if (percentage >= 80) {
            status = "WARNING";
        } else {
            status = "NORMAL";
        }

        BudgetSummary summary = new BudgetSummary();
        summary.setBudgetId(budget.getId());
        summary.setMonth(month);
        summary.setBudgetAmount(budgetAmount);
        summary.setSpentAmount(spent);
        summary.setRemainingAmount(remaining);
        summary.setPercentage(Math.round(percentage * 100.0) / 100.0);
        summary.setStatus(status);

        return summary;
    }

    private void validateBudget(String month, Double amount) {

        if (month == null || !month.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw new IllegalArgumentException("Month must be in YYYY-MM format");
        }

        if (amount == null || amount <= 0) {
            throw new IllegalArgumentException("Budget amount must be greater than zero");
        }
    }
}