document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        // Send request to server to clear session or token
        const res = await fetch("/logout", { method: "POST" });

        if (res.ok) {
          // Redirect to login page
          window.location.href = "/admin-login.html";
        } else {
          alert("Logout failed.");
        }
      } catch (err) {
        console.error("Logout error:", err);
      }
    });
  }
});
