const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("gramlinkToken");

if (!token) {
  window.location.href = "login.html";
}

const resourceGrid = document.getElementById("resourceGrid");
const resourceMessage = document.getElementById("resourceMessage");
const villageSearch = document.getElementById("villageSearch");
const typeFilter = document.getElementById("typeFilter");
const searchBtn = document.getElementById("searchBtn");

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

const resourceIcons = {
  tractor: "🚜",
  tanker: "🚰",
  vehicle: "🚚",
  labour: "👨‍🌾",
  equipment: "🛠️",
  other: "📦"
};

const formatType = (type) => {
  return type.charAt(0).toUpperCase() + type.slice(1);
};

const loadResources = async () => {
  resourceMessage.textContent = "Loading resources...";
  resourceMessage.className = "loading-message";
  resourceGrid.innerHTML = "";

  const village = villageSearch.value.trim();
  const type = typeFilter.value;

  const params = new URLSearchParams();

  if (village) {
    params.append("village", village);
  }

  if (type) {
    params.append("type", type);
  }

  params.append("available", "true");

  try {
    const response = await fetch(`${API_URL}/resources?${params.toString()}`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load resources");
    }

    if (!data.resources || data.resources.length === 0) {
      resourceMessage.textContent = "";
      resourceGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔎</div>
          <h3>No resources found</h3>
          <p>Try another village or resource type.</p>
        </div>
      `;

      return;
    }

    resourceMessage.textContent = `${data.count} resource(s) found`;
    resourceMessage.className = "success-message";

    data.resources.forEach((resource) => {
      const card = document.createElement("article");
      card.className = "resource-card";

      const icon = resourceIcons[resource.type] || "📦";
      const ownerName = resource.owner?.name || "Resource provider";

      card.innerHTML = `
        <div class="resource-card-top">
          <div class="resource-type-icon">${icon}</div>

          <span class="availability-badge">Available</span>
        </div>

        <h3>${resource.title}</h3>

        <p class="resource-description">${resource.description}</p>

        <div class="resource-details">
          <div class="resource-detail">
            <span>🏷️</span>
            <span>
              Type:
              <strong>${formatType(resource.type)}</strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>💰</span>
            <span>
              Price:
              <strong>₹${resource.price}/${resource.priceUnit}</strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>📍</span>
            <span>
              Location:
              <strong>${resource.village}</strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>👤</span>
            <span>
              Provider:
              <strong>${ownerName}</strong>
            </span>
          </div>
        </div>

        <button
          class="form-btn book-resource-btn"
          data-resource-id="${resource._id}"
          type="button"
        >
          Request Booking
        </button>
      `;

      resourceGrid.appendChild(card);
    });

    document.querySelectorAll(".book-resource-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const resourceId = button.getAttribute("data-resource-id");

        if (!resourceId) {
          alert("Resource ID is missing.");
          return;
        }

        localStorage.setItem("selectedResourceId", resourceId);
        window.location.href = "bookings.html";
      });
    });
  } catch (error) {
    resourceMessage.textContent = error.message || "Unable to load resources";
    resourceMessage.className = "error-message";
  }
};

searchBtn.addEventListener("click", loadResources);

villageSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    loadResources();
  }
});

loadResources();