// ✅ Ensure this is the only declaration of API_URL in your project
const API_URL = "https://lubren02.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const errorMsg = document.getElementById("errorMsg");

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    // Validate input
    if (!username || !password) {
      errorMsg.textContent = "Enter username and password";
      return;
    }

    try {
      // Send login request to backend
      const res = await fetch(`${API_URL}/admin-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include" // Send cookies for session
      });

      if (res.ok) {
        // Redirect to admin dashboard (frontend path)
        window.location.href = "/admin";
      } else if (res.status === 401) {
        errorMsg.textContent = "Invalid credentials";
      } else {
        errorMsg.textContent = "Login failed. Try again.";
      }
    } catch (err) {
      console.error("Login error:", err);
      errorMsg.textContent = "Unable to connect to server. Check your network or CORS settings.";
    }
  });
});
