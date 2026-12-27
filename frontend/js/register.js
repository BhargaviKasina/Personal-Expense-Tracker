
const registerForm = document.getElementById("registerForm");

const emailInput = document.getElementById("email");

// Email message area
const emailMessage = document.createElement("p");
emailMessage.style.fontSize = "13px";
emailMessage.style.marginTop = "6px";
emailMessage.style.fontWeight = "bold";

emailInput.parentElement.appendChild(emailMessage);

// Registration message area
const messageElement = document.createElement("p");
messageElement.id = "registerMessage";
messageElement.style.textAlign = "center";
messageElement.style.marginTop = "15px";
messageElement.style.fontWeight = "bold";

registerForm.appendChild(messageElement);

function showMessage(message, color) {
    messageElement.textContent = message;
    messageElement.style.color = color;
}

// Check email with backend
async function checkEmail() {

    const email = emailInput.value.trim();

    emailMessage.textContent = "";

    if (!email) {
        return false;
    }

    if (!emailInput.checkValidity()) {
        emailMessage.textContent = "Please enter a valid email address.";
        emailMessage.style.color = "red";
        return false;
    }

    try {

        const response = await fetch(
            "https://personal-expense-tracker-mqiq.onrender.com/api/auth/check-email?email=" +
            encodeURIComponent(email)
        );

        if (!response.ok) {
            emailMessage.textContent = "Unable to check email.";
            emailMessage.style.color = "red";
            return false;
        }

        const exists = await response.json();

        if (exists) {
            emailMessage.textContent = "Email already exists! Please login.";
            emailMessage.style.color = "red";
            return true;
        } else {
            emailMessage.textContent = "Email is available!";
            emailMessage.style.color = "green";
            return false;
        }

    } catch (error) {

        emailMessage.textContent = "Unable to connect to server.";
        emailMessage.style.color = "red";
        console.error(error);

        return false;
    }
}

// Check when user leaves email field
emailInput.addEventListener("blur", checkEmail);

// Clear old message when user edits email
emailInput.addEventListener("input", function() {
    emailMessage.textContent = "";
});

// Registration form
registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = emailInput.value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    messageElement.textContent = "";

    if (!name || !email || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", "red");
        return;
    }

    if (password.length < 6) {
        showMessage("Password must contain at least 6 characters.", "red");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match!", "red");
        return;
    }

    // Check email again before registration
    const emailExists = await checkEmail();

    if (emailExists) {
        showMessage("Email already exists! Please login.", "red");
        return;
    }

    try {

        const response = await fetch(
            "https://personal-expense-tracker-mqiq.onrender.com/api/auth/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            }
        );

        const message = await response.text();

        if (response.ok) {

            showMessage(
                "Registration successful! Please login.",
                "green"
            );

            setTimeout(function() {
                window.location.href = "login.html";
            }, 2000);

        } else if (
            message.toLowerCase().includes("email already registered")
        ) {

            emailMessage.textContent = "Email already exists! Please login.";
            emailMessage.style.color = "red";

            showMessage("Email already exists! Please login.", "red");

        } else {

            showMessage("Registration failed: " + message, "red");
        }

    } catch (error) {

        showMessage(
            "Unable to connect to the server. Please try again.",
            "red"
        );

        console.error(error);
    }
});
