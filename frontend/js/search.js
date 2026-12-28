
const API_URL = "https://personal-expense-tracker-mqiq.onrender.com/api/expenses";
const USER_ID = localStorage.getItem("userId");

// =========================================
// CUSTOM CONFIRMATION MODAL
// =========================================

function showSearchConfirmation(title, message, confirmText) {
    return new Promise((resolve) => {
        const oldModal = document.getElementById("searchConfirmationModal");
        if (oldModal) oldModal.remove();

        const overlay = document.createElement("div");
        overlay.id = "searchConfirmationModal";

        Object.assign(overlay.style, {
            position: "fixed",
            inset: "0",
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: "10000",
            padding: "20px"
        });

        const modal = document.createElement("div");

        Object.assign(modal.style, {
            background: "#ffffff",
            padding: "25px",
            borderRadius: "12px",
            width: "100%",
            maxWidth: "380px",
            textAlign: "center",
            boxShadow: "0 5px 20px rgba(0,0,0,0.2)"
        });

        const heading = document.createElement("h3");
        heading.textContent = title;

        const description = document.createElement("p");
        description.textContent = message;
        description.style.margin = "18px 0";

        const buttons = document.createElement("div");

        Object.assign(buttons.style, {
            display: "flex",
            justifyContent: "center",
            gap: "12px"
        });

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel";

        Object.assign(cancelButton.style, {
            padding: "10px 18px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            background: "#ffffff",
            cursor: "pointer"
        });

        const confirmButton = document.createElement("button");
        confirmButton.type = "button";
        confirmButton.textContent = confirmText;

        Object.assign(confirmButton.style, {
            padding: "10px 18px",
            border: "none",
            borderRadius: "6px",
            background: "#dc3545",
            color: "#ffffff",
            cursor: "pointer"
        });

        let resolved = false;

        function closeModal(result) {
            if (resolved) return;
            resolved = true;
            overlay.remove();
            resolve(result);
        }

        cancelButton.addEventListener("click", () => closeModal(false));
        confirmButton.addEventListener("click", () => closeModal(true));

        overlay.addEventListener("click", function(event) {
            if (event.target === overlay) {
                closeModal(false);
            }
        });

        buttons.appendChild(cancelButton);
        buttons.appendChild(confirmButton);

        modal.appendChild(heading);
        modal.appendChild(description);
        modal.appendChild(buttons);

        overlay.appendChild(modal);
        document.body.appendChild(overlay);
    });
}

// =========================================
// CUSTOM TOAST MESSAGE
// =========================================

function showSearchToast(message, type = "success") {
    const oldToast = document.getElementById("searchToast");
    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.id = "searchToast";
    toast.textContent = message;

    Object.assign(toast.style, {
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: "10001",
        padding: "14px 22px",
        borderRadius: "8px",
        color: "#ffffff",
        background: type === "error" ? "#dc3545" : "#198754",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        fontSize: "14px",
        fontWeight: "600",
        maxWidth: "90%"
    });

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

// =========================================
// HTML ELEMENTS
// =========================================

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

        if (!Array.isArray(data)) {
            throw new Error("Backend response is not a transaction list");
        }

        allTransactions = data;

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

    let filteredTransactions = allTransactions.slice();

    // SEARCH
    if (keyword !== "") {
        filteredTransactions = filteredTransactions.filter(function(item) {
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
    if (selectedType !== "" && selectedType !== "all") {
        filteredTransactions = filteredTransactions.filter(function(item) {
            return String(item.type || "").trim().toLowerCase() === selectedType;
        });
    }

    // FILTER BY CATEGORY
    if (selectedCategory !== "" && selectedCategory !== "all") {
        filteredTransactions = filteredTransactions.filter(function(item) {
            return String(item.category || "").trim().toLowerCase() === selectedCategory;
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
    filteredTransactions.forEach(function(transaction) {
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
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            sessionStorage.setItem(
                "editingTransaction",
                JSON.stringify(transaction)
            );

            window.location.href = "add-transaction.html";
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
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

searchInput.addEventListener("input", displaySearchTransactions);

// =========================================
// TYPE FILTER EVENT
// =========================================

typeFilter.addEventListener("change", displaySearchTransactions);

// =========================================
// CATEGORY FILTER EVENT
// =========================================

categoryFilter.addEventListener("change", displaySearchTransactions);

// =========================================
// RESET FILTERS
// =========================================

resetButton.addEventListener("click", function() {
    searchInput.value = "";
    typeFilter.value = "";
    categoryFilter.value = "";

    displaySearchTransactions();
});

// =========================================
// DELETE TRANSACTION
// =========================================
async function deleteSearchTransaction(id) {
    const confirmed = await showSearchConfirmation(
        "Confirm Delete",
        "Are you sure you want to delete this transaction?",
        "Yes, Delete"
    );

    if (!confirmed) return;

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

        showSearchToast("Transaction deleted successfully!", "success");
        await loadSearchTransactions();

    } catch (error) {
        console.error(error);
        showSearchToast("Could not delete transaction.", "error");
    }
}

// =========================================
// START
// =========================================

if (USER_ID) {
    loadSearchTransactions();
}
