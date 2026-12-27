
const BUDGET_API = "https://personal-expense-tracker-mqiq.onrender.com/api/budgets";
const BUDGET_USER_ID = localStorage.getItem("userId");

// HTML ELEMENTS
const budgetMonth = document.getElementById("budgetMonth");
const budgetAmount = document.getElementById("budgetAmount");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");
const viewBudgetBtn = document.getElementById("viewBudgetBtn");
const budgetMessage = document.getElementById("budgetMessage");

const totalBudget = document.getElementById("totalBudget");
const budgetSpent = document.getElementById("budgetSpent");
const budgetRemaining = document.getElementById("budgetRemaining");
const budgetPercentage = document.getElementById("budgetPercentage");
const budgetProgressBar = document.getElementById("budgetProgressBar");
const budgetStatus = document.getElementById("budgetStatus");

// CHECK LOGIN
if (!BUDGET_USER_ID) {
    window.location.href = "login.html";
} else {

    // SET CURRENT MONTH
    const now = new Date();
    const currentMonth = now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");

    budgetMonth.value = currentMonth;

    // CURRENCY FORMAT
    function formatCurrency(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // LOAD SUMMARY
    async function loadBudgetSummary() {
        const month = budgetMonth.value;

        if (!month) {
            budgetStatus.textContent = "Please select a month.";
            return;
        }

        try {
            budgetStatus.textContent = "Loading budget details...";

            const url = BUDGET_API + "/summary?userId=" +
                encodeURIComponent(BUDGET_USER_ID) +
                "&month=" + encodeURIComponent(month);

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Server error: " + response.status);
            }

            const data = await response.json();

            totalBudget.textContent = formatCurrency(data.budgetAmount);
            budgetSpent.textContent = formatCurrency(data.spentAmount);
            budgetRemaining.textContent = formatCurrency(data.remainingAmount);

            budgetPercentage.textContent = data.percentage + "%";

            const progress = Math.min(Math.max(Number(data.percentage), 0), 100);
            budgetProgressBar.style.width = progress + "%";

            if (data.status === "EXCEEDED") {
                budgetStatus.textContent = "Budget Exceeded! You have crossed your spending limit.";
                budgetProgressBar.style.backgroundColor = "#e74c3c";
            } else if (data.status === "WARNING") {
                budgetStatus.textContent = "Warning! You have used most of your budget.";
                budgetProgressBar.style.backgroundColor = "#f39c12";
            } else {
                budgetStatus.textContent = "Good! Your spending is within budget.";
                budgetProgressBar.style.backgroundColor = "#7863c9";
            }

        } catch (error) {
            console.error("Budget Summary Error:", error);
            budgetStatus.textContent = "Error: " + error.message;
        }
    }

    // SAVE BUDGET
    saveBudgetBtn.addEventListener("click", async function () {
        const month = budgetMonth.value;
        const amount = Number(budgetAmount.value);

        if (!month || amount <= 0) {
            budgetMessage.textContent = "Please select a month and enter a valid amount.";
            return;
        }

        try {
            budgetMessage.textContent = "Saving budget...";

            const url = BUDGET_API + "?userId=" +
                encodeURIComponent(BUDGET_USER_ID);

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    month: month,
                    amount: amount
                })
            });

            if (!response.ok) {
                throw new Error("Unable to save budget. Server error: " + response.status);
            }

            budgetMessage.textContent = "Budget saved successfully!";
            budgetMessage.style.color = "green";

            await loadBudgetSummary();

        } catch (error) {
            console.error("Save Budget Error:", error);
            budgetMessage.textContent = "Error: " + error.message;
            budgetMessage.style.color = "red";
        }
    });

    // VIEW SUMMARY
    viewBudgetBtn.addEventListener("click", loadBudgetSummary);

    // LOAD WHEN PAGE OPENS
    loadBudgetSummary();
}
