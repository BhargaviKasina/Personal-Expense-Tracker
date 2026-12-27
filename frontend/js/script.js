
const API_URL = "https://personal-expense-tracker-mqiq.onrender.com/api/expenses";

const USER_ID = localStorage.getItem("userId");
const USER_NAME = localStorage.getItem("userName");

// =================================
// 1. PROTECT DASHBOARD PAGES
// =================================

if (!USER_ID) {
    window.location.href = "login.html";
}

const welcomeMessage = document.getElementById("welcomeMessage");

if (welcomeMessage && USER_NAME) {
    welcomeMessage.textContent = `Welcome, ${USER_NAME}!`;
}

const sidebarUserName = document.getElementById("sidebarUserName");

if (sidebarUserName && USER_NAME) {
    sidebarUserName.textContent = USER_NAME;
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");
const sidebarLogout = document.getElementById("sidebarLogout");

if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
}

if (sidebarLogout) {
    sidebarLogout.addEventListener("click", logout);
}

function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        sessionStorage.removeItem("editingTransaction");
        window.location.href = "login.html";
    }
}


// =================================
// 2. GET PAGE ELEMENTS
// =================================

const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const submitButton = transactionForm
    ? transactionForm.querySelector('button[type="submit"]')
    : null;

// Dashboard
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

// Monthly summary
const selectedMonthInput = document.getElementById("selectedMonth");

const monthlyIncomeElement = document.getElementById("monthlyIncome");
const monthlyExpenseElement = document.getElementById("monthlyExpense");
const monthlySavingsElement = document.getElementById("monthlySavings");

// Analytics
const categoryBreakdown = document.getElementById("categoryBreakdown");
const expenseChartCanvas = document.getElementById("expenseChart");

// Transactions
const transactionList = document.getElementById("transactionList");

// Search and filters
const searchTransaction = document.getElementById("searchTransaction");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");
const resetFilters = document.getElementById("resetFilters");
const filterResult = document.getElementById("filterResult");


// =================================
// 3. VARIABLES
// =================================

let transactions = [];
let editingId = null;
let expenseChart = null;
let cancelEditButton = null;

const chartMessage = document.createElement("p");

chartMessage.style.textAlign = "center";
chartMessage.style.marginTop = "15px";

if (expenseChartCanvas && expenseChartCanvas.parentElement) {
    expenseChartCanvas.parentElement.appendChild(chartMessage);
}


// =================================
// 4. DATE FUNCTIONS
// =================================

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getCurrentMonth() {
    return getTodayDate().slice(0, 7);
}

if (dateInput && !dateInput.value) {
    dateInput.value = getTodayDate();
}

if (selectedMonthInput && !selectedMonthInput.value) {
    selectedMonthInput.value = getCurrentMonth();
}


// =================================
// 5. LOAD TRANSACTIONS FROM BACKEND
// =================================

async function loadTransactions() {
    try {
        const response = await fetch(
            `${API_URL}?userId=${encodeURIComponent(USER_ID)}`
        );

        if (!response.ok) {
            throw new Error("Unable to load expenses");
        }

        transactions = await response.json();

        displayTransactions();
        updateDashboard();
        updateMonthlySummary();
        updateCategoryBreakdown();
        updateExpenseChart();

        loadPendingEdit();

    } catch (error) {
        console.error(error);
        alert("Cannot connect to backend or load expenses.");
    }
}


// =================================
// 6. ADD OR UPDATE TRANSACTION
// =================================

if (transactionForm) {

    transactionForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const transaction = {
            description: descriptionInput.value.trim(),
            amount: Number(amountInput.value),
            type: typeInput.value,
            category: categoryInput.value,
            date: dateInput.value
        };

        if (
            !transaction.description ||
            !Number.isFinite(transaction.amount) ||
            transaction.amount <= 0 ||
            !transaction.date
        ) {
            alert("Please enter valid details.");
            return;
        }

        try {

            const isEditing = editingId !== null;

            const url = isEditing
                ? `${API_URL}/${editingId}?userId=${encodeURIComponent(USER_ID)}`
                : `${API_URL}?userId=${encodeURIComponent(USER_ID)}`;

            const response = await fetch(url, {

                method: isEditing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(transaction)
            });

            if (!response.ok) {
                throw new Error("Unable to save transaction");
            }

            alert(
                isEditing
                    ? "Transaction updated successfully!"
                    : "Transaction added successfully!"
            );

            editingId = null;

            sessionStorage.removeItem("editingTransaction");

            transactionForm.reset();

            if (dateInput) {
                dateInput.value = getTodayDate();
            }

            if (submitButton) {
                submitButton.textContent = "Add Transaction";
            }

            if (cancelEditButton) {
                cancelEditButton.style.display = "none";
            }

            await loadTransactions();

        } catch (error) {
            console.error(error);
            alert("Could not save transaction.");
        }
    });
}


// =================================
// 7. CANCEL EDIT BUTTON
// =================================

if (transactionForm) {

    cancelEditButton = document.createElement("button");

    cancelEditButton.type = "button";
    cancelEditButton.textContent = "Cancel Edit";
    cancelEditButton.className = "reset-filter-btn";
    cancelEditButton.style.display = "none";
    cancelEditButton.style.marginTop = "12px";

    transactionForm.appendChild(cancelEditButton);

    cancelEditButton.addEventListener("click", function () {

        editingId = null;

        sessionStorage.removeItem("editingTransaction");

        transactionForm.reset();

        if (dateInput) {
            dateInput.value = getTodayDate();
        }

        if (submitButton) {
            submitButton.textContent = "Add Transaction";
        }

        cancelEditButton.style.display = "none";
    });
}


// =================================
// 8. DISPLAY TRANSACTIONS
// =================================

function displayTransactions() {

    if (!transactionList) {
        return;
    }

    transactionList.innerHTML = "";

    const searchText = searchTransaction
        ? searchTransaction.value.trim().toLowerCase()
        : "";

    const selectedType = filterType
        ? filterType.value.trim().toLowerCase()
        : "";

    const selectedCategory = filterCategory
        ? filterCategory.value.trim().toLowerCase()
        : "";

    const filteredTransactions = transactions.filter(function (transaction) {

        const description = String(transaction.description || "").toLowerCase();
        const category = String(transaction.category || "").trim().toLowerCase();
        const type = String(transaction.type || "").trim().toLowerCase();
        const amount = String(transaction.amount ?? "").toLowerCase();
        const date = String(transaction.date || "").toLowerCase();

        const matchesSearch =
            description.includes(searchText) ||
            category.includes(searchText) ||
            type.includes(searchText) ||
            amount.includes(searchText) ||
            date.includes(searchText);

        // All Types / Income / Expense
        const matchesType =
            !selectedType ||
            selectedType === "all" ||
            selectedType === "all types" ||
            type === selectedType;

        // All Categories / Food / Travel / Shopping etc.
        const matchesCategory =
            !selectedCategory ||
            selectedCategory === "all" ||
            selectedCategory === "all categories" ||
            category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    // Result count
    if (filterResult) {
        filterResult.textContent =
            `Showing ${filteredTransactions.length} of ${transactions.length} transactions`;
    }

    // No results
    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No matching transactions found.";
        cell.style.textAlign = "center";
        cell.style.padding = "20px";

        row.appendChild(cell);
        transactionList.appendChild(row);

        return;
    }

    // Display transactions
    filteredTransactions.forEach(function (transaction) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const typeCell = document.createElement("td");
        typeCell.textContent = transaction.type;

        const amountCell = document.createElement("td");
        amountCell.textContent =
            "₹" + Number(transaction.amount).toFixed(2);

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.date;

        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function () {
            editTransaction(transaction);
        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
}


// =================================
// 9. SEARCH TRANSACTIONS
// =================================

if (searchTransaction) {
    searchTransaction.addEventListener("input", function () {
        displayTransactions();
    });
}


// =================================
// 10. FILTER BY TYPE
// =================================

if (filterType) {
    filterType.addEventListener("change", function () {
        displayTransactions();
    });
}


// =================================
// 11. FILTER BY CATEGORY
// =================================

if (filterCategory) {
    filterCategory.addEventListener("change", function () {
        displayTransactions();
    });
}


// =================================
// 12. RESET FILTERS
// =================================

if (resetFilters) {

    resetFilters.addEventListener("click", function () {

        if (searchTransaction) {
            searchTransaction.value = "";
        }

        if (filterType) {
            filterType.value = "";
        }

        if (filterCategory) {
            filterCategory.value = "";
        }

        displayTransactions();
    });
}


// =================================
// 13. EDIT TRANSACTION
// =================================

function editTransaction(transaction) {

    if (!transactionForm) {

        sessionStorage.setItem(
            "editingTransaction",
            JSON.stringify(transaction)
        );

        window.location.href = "add-transaction.html";

        return;
    }

    editingId = transaction.id;

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    if (submitButton) {
        submitButton.textContent = "Update Transaction";
    }

    if (cancelEditButton) {
        cancelEditButton.style.display = "inline-block";
    }

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });
}


// =================================
// 14. LOAD PENDING EDIT
// =================================

function loadPendingEdit() {

    if (!transactionForm) {
        return;
    }

    const savedTransaction =
        sessionStorage.getItem("editingTransaction");

    if (!savedTransaction) {
        return;
    }

    try {

        const transaction = JSON.parse(savedTransaction);

        const matchingTransaction = transactions.find(function (item) {
            return String(item.id) === String(transaction.id);
        });

        if (!matchingTransaction) {
            sessionStorage.removeItem("editingTransaction");
            return;
        }

        editTransaction(matchingTransaction);

    } catch (error) {

        console.error("Could not load transaction for editing:", error);

        sessionStorage.removeItem("editingTransaction");
    }
}


// =================================
// 15. UPDATE MAIN DASHBOARD
// =================================

function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function (transaction) {

        if (String(transaction.type).toLowerCase() === "income") {
            totalIncome += Number(transaction.amount);
        } else {
            totalExpense += Number(transaction.amount);
        }
    });

    const balance = totalIncome - totalExpense;

    if (incomeElement) {
        incomeElement.textContent = "₹" + totalIncome.toFixed(2);
    }

    if (expenseElement) {
        expenseElement.textContent = "₹" + totalExpense.toFixed(2);
    }

    if (balanceElement) {
        balanceElement.textContent = "₹" + balance.toFixed(2);
    }
}


// =================================
// 16. UPDATE MONTHLY SUMMARY
// =================================

function updateMonthlySummary() {

    if (
        !monthlyIncomeElement &&
        !monthlyExpenseElement &&
        !monthlySavingsElement
    ) {
        return;
    }

    const selectedMonth = selectedMonthInput
        ? selectedMonthInput.value
        : getCurrentMonth();

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    transactions.forEach(function (transaction) {

        if (String(transaction.date).substring(0, 7) === selectedMonth) {

            if (String(transaction.type).toLowerCase() === "income") {
                monthlyIncome += Number(transaction.amount);
            } else {
                monthlyExpense += Number(transaction.amount);
            }
        }
    });

    const monthlySavings = monthlyIncome - monthlyExpense;

    if (monthlyIncomeElement) {
        monthlyIncomeElement.textContent =
            "₹" + monthlyIncome.toFixed(2);
    }

    if (monthlyExpenseElement) {
        monthlyExpenseElement.textContent =
            "₹" + monthlyExpense.toFixed(2);
    }

    if (monthlySavingsElement) {
        monthlySavingsElement.textContent =
            "₹" + monthlySavings.toFixed(2);
    }
}


// =================================
// 17. CATEGORY BREAKDOWN
// =================================

function updateCategoryBreakdown() {

    if (!categoryBreakdown) {
        return;
    }

    categoryBreakdown.innerHTML = "";

    const selectedMonth = selectedMonthInput
        ? selectedMonthInput.value
        : getCurrentMonth();

    const categoryTotals = {};

    transactions.forEach(function (transaction) {

        if (
            String(transaction.type).toLowerCase() === "expense" &&
            String(transaction.date).substring(0, 7) === selectedMonth
        ) {

            const category = transaction.category;
            const amount = Number(transaction.amount);

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    const totalExpenses = Object.values(categoryTotals)
        .reduce(function (total, amount) {
            return total + amount;
        }, 0);

    if (totalExpenses === 0) {

        categoryBreakdown.innerHTML =
            "<p>No expenses available for this month.</p>";

        return;
    }

    Object.entries(categoryTotals).forEach(function (entry) {

        const category = entry[0];
        const amount = entry[1];

        const percentage = (amount / totalExpenses) * 100;

        const categoryItem = document.createElement("div");
        categoryItem.className = "category-item";

        const categoryInfo = document.createElement("div");
        categoryInfo.className = "category-info";

        const categoryName = document.createElement("span");
        categoryName.textContent = category;

        const categoryAmount = document.createElement("span");

        categoryAmount.textContent =
            "₹" + amount.toFixed(2) +
            " (" + percentage.toFixed(1) + "%)";

        categoryInfo.appendChild(categoryName);
        categoryInfo.appendChild(categoryAmount);

        const progressBar = document.createElement("div");
        progressBar.className = "progress-bar";

        const progress = document.createElement("div");
        progress.className = "progress";
        progress.style.width = percentage + "%";

        progressBar.appendChild(progress);

        categoryItem.appendChild(categoryInfo);
        categoryItem.appendChild(progressBar);

        categoryBreakdown.appendChild(categoryItem);
    });
}


// =================================
// 18. UPDATE EXPENSE PIE CHART
// =================================

function updateExpenseChart() {

    if (!expenseChartCanvas) {
        return;
    }

    const selectedMonth = selectedMonthInput
        ? selectedMonthInput.value
        : getCurrentMonth();

    const categoryTotals = {};

    transactions.forEach(function (transaction) {

        if (
            String(transaction.type).toLowerCase() === "expense" &&
            String(transaction.date).substring(0, 7) === selectedMonth
        ) {

            const category = transaction.category;
            const amount = Number(transaction.amount);

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    if (expenseChart !== null) {
        expenseChart.destroy();
        expenseChart = null;
    }

    if (typeof Chart === "undefined") {

        chartMessage.textContent =
            "Chart library could not load. Please check your internet connection.";

        return;
    }

    if (Object.keys(categoryTotals).length === 0) {

        chartMessage.textContent =
            "No expenses available for this month.";

        return;
    }

    chartMessage.textContent = "";

    expenseChart = new Chart(expenseChartCanvas, {

        type: "pie",

        data: {

            labels: Object.keys(categoryTotals),

            datasets: [{

                label: "Monthly Expenses",

                data: Object.values(categoryTotals),

                backgroundColor: [
                    "#6258d8",
                    "#f4a261",
                    "#2a9d8f",
                    "#e76f51",
                    "#457b9d",
                    "#e9c46a",
                    "#9b5de5",
                    "#00b4d8"
                ],

                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function (context) {

                            return context.label + ": ₹" +
                                Number(context.raw).toFixed(2);
                        }
                    }
                }
            }
        }
    });
}


// =================================
// 19. CHANGE SELECTED MONTH
// =================================

if (selectedMonthInput) {

    selectedMonthInput.addEventListener("change", function () {

        updateMonthlySummary();
        updateCategoryBreakdown();
        updateExpenseChart();

    });
}


// =================================
// 20. DELETE TRANSACTION
// =================================

async function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/${id}?userId=${encodeURIComponent(USER_ID)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete transaction");
        }

        alert("Transaction deleted successfully!");

        await loadTransactions();

    } catch (error) {

        console.error(error);
        alert("Could not delete transaction.");
    }
}


// =================================
// 21. LOAD DATA WHEN PAGE OPENS
// =================================

if (USER_ID) {
    loadTransactions();
}
