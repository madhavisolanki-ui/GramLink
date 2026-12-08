const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "") + "/api";

const token = localStorage.getItem("gramlinkToken");

if (!token) {
  window.location.href = "login.html";
}

const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("profileMessage");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const villageInput = document.getElementById("village");
const roleInput = document.getElementById("role");

const user = JSON.parse(localStorage.getItem("gramlinkUser") || "{}");

document.getElementById("profileInitial").textContent =
  user.name ? user.name.charAt(0).toUpperCase() : "U";

document.getElementById("dropdownUserName").textContent =
  user.name || "User";

document.getElementById("dropdownUserPhone").textContent =
  user.phone || "Phone not added";

const profileAvatarBtn = document.getElementById("profileAvatarBtn");
const profileDropdown = document.getElementById("profileDropdown");

profileAvatarBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  profileDropdown.classList.toggle("show");
});

document.addEventListener("click", () => {
  profileDropdown.classList.remove("show");
});

document.getElementById("dropdownProfileBtn").addEventListener("click", () => {
  window.location.href = "profile.html";
});

document.getElementById("dropdownLogoutBtn").addEventListener("click", () => {
  localStorage.removeItem("gramlinkToken");
  localStorage.removeItem("gramlinkUser");
  localStorage.removeItem("selectedResourceId");
  localStorage.removeItem("editResourceId");

  window.location.href = "login.html";
});

async function loadProfile() {
  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load profile");
    }

    nameInput.value = data.user.name || "";
    phoneInput.value = data.user.phone || "";
    villageInput.value = data.user.village || "";
    roleInput.value = data.user.role || "";
  } catch (error) {
    profileMessage.style.color = "red";
    profileMessage.textContent = error.message;
  }
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const village = villageInput.value.trim();

  if (!name || !village) {
    profileMessage.style.color = "red";
    profileMessage.textContent = "Name and village are required";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name, village })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to update profile");
    }

    localStorage.setItem("gramlinkUser", JSON.stringify(data.user));

    document.getElementById("profileInitial").textContent =
      data.user.name ? data.user.name.charAt(0).toUpperCase() : "U";

    document.getElementById("dropdownUserName").textContent =
      data.user.name || "User";

    profileMessage.style.color = "green";
    profileMessage.textContent = "Profile updated successfully";
  } catch (error) {
    profileMessage.style.color = "red";
    profileMessage.textContent = error.message;
  }
});

loadProfile();