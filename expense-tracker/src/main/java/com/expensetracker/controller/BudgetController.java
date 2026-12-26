package com.expensetracker.controller;

import com.expensetracker.dto.BudgetSummary;
import com.expensetracker.entity.Budget;
import com.expensetracker.service.BudgetService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "*")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    // Save or update monthly budget
    @PostMapping
    public Budget saveBudget(
            @RequestParam Long userId,
            @RequestBody BudgetRequest request) {

        return budgetService.saveOrUpdateBudget(
                userId,
                request.getMonth(),
                request.getAmount()
        );
    }

    // Get all budgets
    @GetMapping
    public List<Budget> getBudgets(@RequestParam Long userId) {
        return budgetService.getBudgets(userId);
    }

    // Get monthly budget summary
    @GetMapping("/summary")
    public BudgetSummary getBudgetSummary(
            @RequestParam Long userId,
            @RequestParam String month) {

        return budgetService.getBudgetSummary(userId, month);
    }

    // Request body class
    public static class BudgetRequest {

        private String month;
        private Double amount;

        public String getMonth() {
            return month;
        }

        public void setMonth(String month) {
            this.month = month;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }
    }
}