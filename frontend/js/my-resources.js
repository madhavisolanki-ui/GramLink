const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const token = localStorage.getItem("gramlinkToken");

const resourceMessage =
  document.getElementById("resourceMessage");

const myResourceGrid =
  document.getElementById("myResourceGrid");

if (!token) {
  window.location.href = "login.html";
}

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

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

const updateResourceCounts = (resources) => {
  const total = resources.length;

  const available = resources.filter(
    (resource) => resource.isAvailable
  ).length;

  const unavailable = total - available;

  document.getElementById("myResourceCount").textContent = total;

  document.getElementById("availableResourceCount").textContent =
    available;

  document.getElementById("unavailableResourceCount").textContent =
    unavailable;
};

const loadMyResources = async () => {
  resourceMessage.textContent ="Loading your resources...";
  resourceMessage.className = "loading-message";

  myResourceGrid.innerHTML = "";

  try {
    const response = await fetch(
      `${API_URL}/api/resources/my-resources`,
      {
        method: "GET",
        headers: authHeaders
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to load resources"
      );
    }

    if (!Array.isArray(data.resources)) {
      throw new Error("Invalid resource response from server");
    }

    updateResourceCounts(data.resources);

    if (data.resources.length === 0) {
      resourceMessage.textContent = "";

      myResourceGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🚜</div>

          <h3>No resources added yet</h3>

          <p>
            Add your first resource for the community.
          </p>

          <br />

          <a
            href="add-resource.html"
            class="btn primary"
          >
            Add Resource
          </a>
        </div>
      `;

      return;
    }

    resourceMessage.textContent =
      `${data.resources.length} resource(s) found`;

    resourceMessage.className = "success-message";

    data.resources.forEach((resource) => {
      const card = document.createElement("article");

      card.className = "resource-card";

      const icon =
        resourceIcons[resource.type] || "📦";

      const availabilityText =
        resource.isAvailable
          ? "Available"
          : "Unavailable";

      const availabilityClass =
        resource.isAvailable
          ? ""
          : "unavailable";

      card.innerHTML = `
        <div class="resource-card-top">
          <div class="resource-type-icon">
            ${icon}
          </div>

          <span
            class="availability-badge ${availabilityClass}"
          >
            ${availabilityText}
          </span>
        </div>

        <h3>${resource.title}</h3>

        <p class="resource-description">
          ${resource.description}
        </p>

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
              <strong>
                ₹${resource.price}/${resource.priceUnit}
              </strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>📍</span>
            <span>
              Village:
              <strong>${resource.village}</strong>
            </span>
          </div>
        </div>

        <div class="resource-management-actions">
          <button
            class="resource-action-btn edit-resource-btn"
            data-id="${resource._id}"
            type="button"
          >
            Edit
          </button>

          <button
            class="resource-action-btn toggle-resource-btn"
            data-id="${resource._id}"
            type="button"
          >
            ${
              resource.isAvailable
                ? "Mark Unavailable"
                : "Mark Available"
            }
          </button>

          <button
            class="resource-action-btn delete-resource-btn"
            data-id="${resource._id}"
            type="button"
          >
            Delete
          </button>
        </div>
      `;

      myResourceGrid.appendChild(card);
    });

    attachResourceHandlers();
  } catch (error) {
    resourceMessage.textContent =
      error.message || "Unable to load resources";

    resourceMessage.className = "error-message";
  }
};

const toggleAvailability = async (resourceId) => {
  try {
    const response = await fetch(
      `${API_URL}/api/resources/${resourceId}/toggle-availability`,
      {
        method: "PATCH",
        headers: authHeaders
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to update availability"
      );
    }

    await loadMyResources();
  } catch (error) {
    resourceMessage.textContent =
      error.message || "Unable to update availability";

    resourceMessage.className = "error-message";
  }
};

const deleteResource = async (resourceId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this resource?"
  );

  if (!confirmed) {
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/resources/${resourceId}`,
      {
        method: "DELETE",
        headers: authHeaders
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to delete resource"
      );
    }

    await loadMyResources();
  } catch (error) {
    resourceMessage.textContent =
      error.message || "Unable to delete resource";

    resourceMessage.className = "error-message";
  }
};

const attachResourceHandlers = () => {
  document
    .querySelectorAll(".toggle-resource-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const resourceId =
          button.getAttribute("data-id");

        toggleAvailability(resourceId);
      });
    });

  document
    .querySelectorAll(".delete-resource-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const resourceId =
          button.getAttribute("data-id");

        deleteResource(resourceId);
      });
    });

  document
    .querySelectorAll(".edit-resource-btn")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const resourceId =
          button.getAttribute("data-id");

        localStorage.setItem(
          "editResourceId",
          resourceId
        );

        window.location.href = "edit-resource.html";
      });
    });
};

document
  .getElementById("logoutBtn")
  .addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");
    localStorage.removeItem("editResourceId");

    window.location.href = "login.html";
  });

loadMyResources();