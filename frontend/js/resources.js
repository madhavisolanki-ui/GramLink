const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "") + "/api";

const token = localStorage.getItem("gramlinkToken");

if (!token) {
  window.location.href = "login.html";
}

const resourceGrid = document.getElementById("resourceGrid");
const resourceMessage = document.getElementById("resourceMessage");
const villageSearch = document.getElementById("villageSearch");
const typeFilter = document.getElementById("typeFilter");
const searchBtn = document.getElementById("searchBtn");
const maxPriceFilter = document.getElementById("maxPriceFilter");
const clearBtn = document.getElementById("clearBtn");

const user = JSON.parse(
  localStorage.getItem("gramlinkUser") || "{}"
);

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

const getProviderRatings = async (resources) => {
  const providerIds = [
    ...new Set(
      resources
        .map((resource) => resource.owner?._id || resource.owner)
        .filter(Boolean)
    )
  ];

  const ratingsByProvider = {};

  await Promise.all(
    providerIds.map(async (providerId) => {
      try {
        const response = await fetch(
          `${API_URL}/reviews/provider/${providerId}`
        );

        const data = await response.json();

        if (response.ok) {
          ratingsByProvider[providerId] = {
            averageRating: data.averageRating || 0,
            totalReviews: data.count || 0
          };
        }
      } catch (error) {
        console.error("Provider rating error:", error);
      }
    })
  );

  return ratingsByProvider;
};

const getRatingHtml = (resource, ratingsByProvider) => {
  const providerId = resource.owner?._id || resource.owner;
  const ratingData = ratingsByProvider[providerId];

  if (!ratingData || ratingData.totalReviews === 0) {
    return `
      <div class="resource-detail provider-rating">
        <span>⭐</span>
        <span>
          Rating:
          <strong>No reviews yet</strong>
        </span>
      </div>
    `;
  }

  return `
    <div class="resource-detail provider-rating">
      <span>⭐</span>
      <span>
        Rating:
        <strong>
          ${ratingData.averageRating}/5
          (${ratingData.totalReviews} review${
            ratingData.totalReviews === 1 ? "" : "s"
          })
        </strong>
      </span>
    </div>
  `;
};

const renderResources = (resources, ratingsByProvider = {}) => {
  resourceGrid.innerHTML = "";

  resources.forEach((resource) => {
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

        ${getRatingHtml(resource, ratingsByProvider)}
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
};

const loadResources = async () => {
  resourceMessage.textContent = "Loading resources...";
  resourceMessage.className = "loading-message";
  resourceGrid.innerHTML = "";

  const village = villageSearch.value.trim();
  const type = typeFilter.value;
  const maxPrice = maxPriceFilter ? maxPriceFilter.value.trim() : "";

  const params = new URLSearchParams();

  if (village) {
    params.append("village", village);
  }

  if (type) {
    params.append("type", type);
  }

  if (maxPrice) {
    params.append("maxPrice", maxPrice);
  }

  params.append("available", "true");

  try {
    const response = await fetch(
      `${API_URL}/resources?${params.toString()}`
    );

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

    // Save resources for offline use
    try {
      await saveResourcesOffline(data.resources);
    } catch (cacheError) {
      console.error("Offline resource caching failed:", cacheError);
    }

    const ratingsByProvider = await getProviderRatings(data.resources);

    renderResources(data.resources, ratingsByProvider);
  } catch (error) {
    // Offline fallback: show cached resources
    try {
      const offlineResources = await getResourcesOffline();

      if (offlineResources.length > 0) {
        resourceMessage.textContent =
          "You are offline. Showing saved resources.";
        resourceMessage.className = "warning-message";

        renderResources(offlineResources);
        return;
      }
    } catch (offlineError) {
      console.error("Offline resources load failed:", offlineError);
    }

    resourceMessage.textContent =
      error.message || "Unable to load resources";
    resourceMessage.className = "error-message";
  }
};

searchBtn.addEventListener("click", loadResources);

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    villageSearch.value = "";
    typeFilter.value = "";
    if (maxPriceFilter) {
      maxPriceFilter.value = "";
    }
    loadResources();
  });
}

villageSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    loadResources();
  }
});

if (maxPriceFilter) {
  maxPriceFilter.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      loadResources();
    }
  });
}

loadResources();