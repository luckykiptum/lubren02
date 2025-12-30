// login.js

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("errorMsg");

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const res = await fetch("/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        // Redirect to admin dashboard on successful login
        window.location.href = "/admin";
      } else {
        // Display error message on failed login
        errorMsg.textContent = "Invalid credentials";
      }
    } catch (err) {
      console.error("Login error:", err);
      errorMsg.textContent = "An error occurred. Please try again.";
    }
  });
});
