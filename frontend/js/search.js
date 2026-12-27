
// =========================================
// SEARCH & FILTER TRANSACTIONS
// =========================================

const API_URL = "https://personal-expense-tracker-mqiq.onrender.com/api/expenses";

const USER_ID = localStorage.getItem("userId");

// HTML ELEMENTS
const searchInput = document.getElementById("searchTransaction");
const typeFilter = document.getElementById("filterType");
const categoryFilter = document.getElementById("filterCategory");
const resetButton = document.getElementById("resetFilters");
const resultText = document.getElementById("filterResult");
const transactionTable = document.getElementById("transactionList");

let allTransactions = [];


// =========================================
// CHECK LOGIN
// =========================================

if (!USER_ID) {
    window.location.href = "login.html";
}


// =========================================
// LOAD TRANSACTIONS
// =========================================

async function loadSearchTransactions() {

    try {

        resultText.textContent = "Loading transactions...";

        const response = await fetch(
            API_URL + "?userId=" + encodeURIComponent(USER_ID)
        );

        if (!response.ok) {
            throw new Error("Unable to fetch transactions");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
            allTransactions = data;
        } else {
            throw new Error("Backend response is not a transaction list");
        }

        console.log("Transactions loaded:", allTransactions);

        displaySearchTransactions();

    } catch (error) {

        console.error("Loading error:", error);

        resultText.textContent = "Unable to load transactions.";

        transactionTable.innerHTML =
            '<tr><td colspan="6">Error loading transactions.</td></tr>';
    }
}


// =========================================
// DISPLAY AND FILTER TRANSACTIONS
// =========================================

function displaySearchTransactions() {

    transactionTable.innerHTML = "";

    const keyword = searchInput.value.trim().toLowerCase();

    const selectedType = typeFilter.value.trim().toLowerCase();

    const selectedCategory = categoryFilter.value.trim().toLowerCase();

    // No filters selected: show every transaction
    let filteredTransactions = allTransactions.slice();

    // SEARCH
    if (keyword !== "") {

        filteredTransactions = filteredTransactions.filter(function (item) {

            const description = String(item.description || "").toLowerCase();
            const category = String(item.category || "").toLowerCase();
            const type = String(item.type || "").toLowerCase();
            const amount = String(item.amount || "").toLowerCase();
            const date = String(item.date || "").toLowerCase();

            return (
                description.includes(keyword) ||
                category.includes(keyword) ||
                type.includes(keyword) ||
                amount.includes(keyword) ||
                date.includes(keyword)
            );
        });
    }

    // FILTER BY TYPE
    if (selectedType !== "") {

        filteredTransactions = filteredTransactions.filter(function (item) {

            return String(item.type || "").trim().toLowerCase()
                === selectedType;
        });
    }

    // FILTER BY CATEGORY
    if (selectedCategory !== "") {

        filteredTransactions = filteredTransactions.filter(function (item) {

            return String(item.category || "").trim().toLowerCase()
                === selectedCategory;
        });
    }

    // RESULT COUNT
    resultText.textContent =
        "Showing " + filteredTransactions.length +
        " of " + allTransactions.length + " transactions";

    // NO RESULTS
    if (filteredTransactions.length === 0) {

        transactionTable.innerHTML =
            '<tr><td colspan="6" style="text-align:center;padding:20px;">No matching transactions found.</td></tr>';

        return;
    }

    // DISPLAY ROWS
    filteredTransactions.forEach(function (transaction) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description || "";

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category || "";

        const typeCell = document.createElement("td");
        typeCell.textContent = transaction.type || "";

        const amountCell = document.createElement("td");
        amountCell.textContent =
            "₹" + Number(transaction.amount || 0).toFixed(2);

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.date || "";

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function () {

            sessionStorage.setItem(
                "editingTransaction",
                JSON.stringify(transaction)
            );

            window.location.href = "add-transaction.html";
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteSearchTransaction(transaction.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);

        transactionTable.appendChild(row);
    });
}


// =========================================
// SEARCH INPUT EVENT
// =========================================

searchInput.addEventListener("input", function () {
    displaySearchTransactions();
});


// =========================================
// TYPE FILTER EVENT
// =========================================

typeFilter.addEventListener("change", function () {
    displaySearchTransactions();
});


// =========================================
// CATEGORY FILTER EVENT
// =========================================

categoryFilter.addEventListener("change", function () {
    displaySearchTransactions();
});


// =========================================
// RESET FILTERS
// =========================================

resetButton.addEventListener("click", function () {

    searchInput.value = "";
    typeFilter.value = "";
    categoryFilter.value = "";

    displaySearchTransactions();
});


// =========================================
// DELETE TRANSACTION
// =========================================

async function deleteSearchTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    try {

        const response = await fetch(
            API_URL + "/" + id + "?userId=" + encodeURIComponent(USER_ID),
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        alert("Transaction deleted successfully!");

        await loadSearchTransactions();

    } catch (error) {

        console.error(error);
        alert("Could not delete transaction.");
    }
}


// =========================================
// START
// =========================================

if (USER_ID) {
    loadSearchTransactions();
}
