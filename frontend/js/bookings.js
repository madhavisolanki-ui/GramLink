const API_URL = "http://localhost:5000";

const token = localStorage.getItem("gramlinkToken");
const selectedResourceId = localStorage.getItem(
  "selectedResourceId"
);

const bookingForm = document.getElementById("bookingForm");

const bookingMessage =
  document.getElementById("bookingMessage");

const selectedResourceName =
  document.getElementById("selectedResourceName");

const bookingList =
  document.getElementById("bookingList");

const bookingListMessage =
  document.getElementById("bookingListMessage");

if (!token) {
  window.location.href = "login.html";
}

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

const showMessage = (element, message, className) => {
  element.textContent = message;
  element.className = className;
};

const getJsonResponse = async (response) => {
  const contentType =
    response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return await response.json();
  }

  const text = await response.text();

  return {
    success: false,
    message: text || "Unexpected server response"
  };
};

const formatDate = (value) => {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const setMinimumDate = () => {
  const today = new Date().toISOString().split("T")[0];

  document
    .getElementById("bookingDate")
    .setAttribute("min", today);
};

const loadSelectedResource = async () => {
  if (!selectedResourceId) {
    selectedResourceName.textContent =
      "No resource selected. Please choose a resource first.";

    bookingForm.style.display = "none";
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/api/resources`
    );

    const data = await getJsonResponse(response);

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to load resources"
      );
    }

    const resource = data.resources.find(
      (item) => item._id === selectedResourceId
    );

    if (!resource) {
      selectedResourceName.textContent =
        "The selected resource was not found.";

      bookingForm.style.display = "none";
      return;
    }

    selectedResourceName.textContent =
      `Selected resource: ${resource.title} • ₹${resource.price}/${resource.priceUnit}`;
  } catch (error) {
    selectedResourceName.textContent =
      error.message || "Unable to load selected resource";

    bookingForm.style.display = "none";
  }
};

const loadBookings = async () => {
  try {
    const response = await fetch(
      `${API_URL}/api/bookings/my-bookings`,
      {
        method: "GET",
        headers: authHeaders
      }
    );

    const data = await getJsonResponse(response);

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to load bookings"
      );
    }

    bookingList.innerHTML = "";

    if (!data.bookings || data.bookings.length === 0) {
      bookingListMessage.textContent =
        "No booking requests found.";

      bookingListMessage.className = "loading-message";
      return;
    }

    bookingListMessage.textContent =
      `${data.count} booking(s) found`;

    bookingListMessage.className = "success-message";

    data.bookings.forEach((booking) => {
      const card = document.createElement("article");

      card.className = "resource-card";

      const resourceTitle =
        booking.resource?.title || "Resource";

      const providerName =
        booking.provider?.name || "Provider";

      const status = booking.status || "pending";

      card.innerHTML = `
        <span class="booking-card-status ${status}">
          ${status}
        </span>

        <h3>${resourceTitle}</h3>

        <p class="resource-description">
          ${booking.message || "No additional message"}
        </p>

        <div class="resource-details">
          <div class="resource-detail">
            <span>📅</span>
            <span>
              Date:
              <strong>
                ${formatDate(booking.bookingDate)}
              </strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>⏱️</span>
            <span>
              Duration:
              <strong>
                ${booking.duration} ${booking.durationUnit}
              </strong>
            </span>
          </div>

          <div class="resource-detail">
            <span>👤</span>
            <span>
              Provider:
              <strong>${providerName}</strong>
            </span>
          </div>
        </div>
      `;

      bookingList.appendChild(card);
    });
  } catch (error) {
    bookingListMessage.textContent =
      error.message || "Unable to load bookings";

    bookingListMessage.className = "error-message";
  }
};

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!selectedResourceId) {
    showMessage(
      bookingMessage,
      "Please select a resource before submitting.",
      "error-message"
    );

    return;
  }

  const bookingDate =
    document.getElementById("bookingDate").value;

  const duration =
    document.getElementById("duration").value;

  const durationUnit =
    document.getElementById("durationUnit").value;

  const message =
    document.getElementById("bookingNote").value.trim();

  if (!bookingDate || !duration) {
    showMessage(
      bookingMessage,
      "Please provide booking date and duration.",
      "error-message"
    );

    return;
  }

  const bookingData = {
    resourceId: selectedResourceId,
    bookingDate,
    duration: Number(duration),
    durationUnit,
    message
  };

  showMessage(
    bookingMessage,
    "Submitting booking request...",
    "loading-message"
  );

  try {
    const response = await fetch(
      `${API_URL}/api/bookings`,
      {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(bookingData)
      }
    );

    const data = await getJsonResponse(response);

    if (!response.ok) {
      throw new Error(
        data.message || "Booking request failed"
      );
    }

    showMessage(
      bookingMessage,
      "Booking request submitted successfully.",
      "success-message"
    );

    bookingForm.reset();

    localStorage.removeItem("selectedResourceId");

    await loadBookings();
  } catch (error) {
    console.error("Booking error:", error);

    showMessage(
      bookingMessage,
      error.message || "Unable to submit booking request.",
      "error-message"
    );
  }
});

document
  .getElementById("logoutBtn")
  .addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");
    localStorage.removeItem("selectedResourceId");

    window.location.href = "login.html";
  });

setMinimumDate();
loadSelectedResource();
loadBookings();