
package com.expensetracker.controller;

import com.expensetracker.entity.Expense;
import com.expensetracker.service.ExpenseService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    // Add expense
    @PostMapping
    public Expense addExpense(
            @RequestParam Long userId,
            @RequestBody Expense expense) {

        return expenseService.addExpense(userId, expense);
    }

    // Get all expenses
    @GetMapping
    public List<Expense> getAllExpenses(@RequestParam Long userId) {
        return expenseService.getAllExpenses(userId);
    }

    // Get expense by ID
    @GetMapping("/{id}")
    public Expense getExpenseById(
            @PathVariable Long id,
            @RequestParam Long userId) {

        return expenseService.getExpenseById(id, userId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
    }

    // Update expense
    @PutMapping("/{id}")
    public Expense updateExpense(
            @PathVariable Long id,
            @RequestParam Long userId,
            @RequestBody Expense expense) {

        return expenseService.updateExpense(id, userId, expense);
    }

    // Delete expense
    @DeleteMapping("/{id}")
    public String deleteExpense(
            @PathVariable Long id,
            @RequestParam Long userId) {

        expenseService.deleteExpense(id, userId);
        return "Expense deleted successfully!";
    }
}
