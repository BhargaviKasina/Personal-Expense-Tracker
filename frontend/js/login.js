
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const messageElement = document.getElementById("loginMessage");

    if (!email || !password) {
        messageElement.textContent = "Please enter email and password.";
        messageElement.style.color = "red";
        return;
    }

    try {
        const response = await fetch("https://personal-expense-tracker-mqiq.onrender.com/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("userId", data.id);
            localStorage.setItem("userName", data.name);

            messageElement.textContent = "Login Successful!";
            messageElement.style.color = "green";

            setTimeout(function() {
                window.location.href = "index.html";
            }, 1500);

        } else {
            messageElement.textContent = data.message || "Login failed!";
            messageElement.style.color = "red";
        }

    } catch (error) {
        messageElement.textContent = "Unable to connect to server.";
        messageElement.style.color = "red";
        console.error(error);
    }
});
