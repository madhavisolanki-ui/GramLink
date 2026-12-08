const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value;

  if (phone.length !== 10) {
    message.style.color = "red";
    message.textContent =
      "Mobile number 10 digits ka hona chahiye";
    return;
  }

  message.textContent = "";

  try {
    const API_BASE =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:"
        ? "http://localhost:5000"
        : "";
    const response = await fetch(
      `${API_BASE}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone,
          password
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      message.style.color = "red";
      message.textContent =
        data.message || "Login failed";
      return;
    }

    localStorage.setItem("gramlinkToken", data.token);
    localStorage.setItem(
      "gramlinkUser",
      JSON.stringify(data.user)
    );

    message.style.color = "green";
    message.textContent = "Login successful";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  } catch (error) {
    message.style.color = "red";
    message.textContent =
      "Server se connection nahi ho pa raha";
  }
});