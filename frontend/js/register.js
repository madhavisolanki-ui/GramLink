const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const userData = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
    role: document.getElementById("role").value,
    village: document.getElementById("village").value.trim(),
    district: document.getElementById("district").value.trim()
  };

  if (userData.phone.length !== 10) {
    message.style.color = "red";
    message.textContent = "Mobile number 10 digits ka hona chahiye";
    return;
  }

  message.style.color = "#475569";
  message.textContent = "Registration ho rahi hai...";

  try {
    const API_BASE =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:"
        ? "http://localhost:5000"
        : "";
    const response = await fetch(
      `${API_BASE}/api/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      message.style.color = "red";
      message.textContent = data.message || "Registration failed";
      return;
    }

    localStorage.setItem("gramlinkToken", data.token);
    localStorage.setItem(
      "gramlinkUser",
      JSON.stringify(data.user)
    );

    message.style.color = "green";
    message.textContent = "Registration successful";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } catch (error) {
    message.style.color = "red";
    message.textContent =
      "Server se connection nahi ho pa raha";
  }
});