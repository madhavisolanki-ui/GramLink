const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const token = localStorage.getItem("gramlinkToken");

const providerMessage =
  document.getElementById("providerMessage");

const providerBookingList =
  document.getElementById("providerBookingList");

const totalBookings =
  document.getElementById("totalBookings");

const pendingBookings =
  document.getElementById("pendingBookings");

const acceptedBookings =
  document.getElementById("acceptedBookings");

const refreshBtn =
  document.getElementById("refreshBtn");

const logoutBtn =
  document.getElementById("logoutBtn");

if (!token) {
  window.location.href = "login.html";
}

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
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
  if (!value) {
    return "Date not available";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const updateStats = (bookings) => {
  const pending = bookings.filter(
    (booking) => booking.status === "pending"
  );

  const accepted = bookings.filter(
    (booking) => booking.status === "accepted"
  );

  totalBookings.textContent = bookings.length;
  pendingBookings.textContent = pending.length;
  acceptedBookings.textContent = accepted.length;
};

const createBookingCard = (booking) => {
  const card = document.createElement("article");

  card.className = "resource-card";

  const status = booking.status || "pending";

  const requesterName =
    booking.requester?.name || "Unknown requester";

  const requesterPhone =
    booking.requester?.phone || "Phone not available";

  const requesterVillage =
    booking.requester?.village || "Village not available";

  const resourceTitle =
    booking.resource?.title || "Resource";

  card.innerHTML = `
    <span class="booking-card-status ${status}">
      ${status}
    </span>

    <h3>${resourceTitle}</h3>

    <p class="resource-description">
      ${booking.message || "No message provided"}
    </p>

    <div class="resource-details">
      <div class="resource-detail">
        <span>👤</span>
        <span>
          Requester:
          <strong>${requesterName}</strong>
        </span>
      </div>

      <div class="resource-detail">
        <span>📞</span>
        <span>
          Phone:
          <strong>${requesterPhone}</strong>
        </span>
      </div>

      <div class="resource-detail">
        <span>📍</span>
        <span>
          Village:
          <strong>${requesterVillage}</strong>
        </span>
      </div>

      <div class="resource-detail">
        <span>📅</span>
        <span>
          Booking Date:
          <strong>${formatDate(booking.bookingDate)}</strong>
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
    </div>

    <div class="booking-actions">
      ${
        status === "pending"
          ? `
            <button
              class="booking-action-btn accept-btn"
              data-id="${booking._id}"
              data-status="accepted"
              type="button"
            >
              Accept
            </button>

            <button
              class="booking-action-btn reject-btn"
              data-id="${booking._id}"
              data-status="rejected"
              type="button"
            >
              Reject
            </button>
          `
          : ""
      }

      ${
        status === "accepted"
          ? `
            <button
              class="booking-action-btn complete-btn"
              data-id="${booking._id}"
              data-status="completed"
              type="button"
            >
              Mark as Completed
            </button>
          `
          : ""
      }

      ${
        status === "rejected"
          ? `
            <p class="status-note">
              This request was rejected.
            </p>
          `
          : ""
      }

      ${
        status === "completed"
          ? `
            <p class="status-note completed-note">
              This booking is completed.
            </p>
          `
          : ""
      }
    </div>
  `;

  return card;
};

const loadReceivedBookings = async () => {
  providerMessage.textContent =
    "Loading booking requests...";

  providerMessage.className = "loading-message";

  providerBookingList.innerHTML = "";

  try {
    const response = await fetch(
      `${API_URL}/api/bookings/received`,
      {
        method: "GET",
        headers: authHeaders
      }
    );

    const data = await getJsonResponse(response);

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to load booking requests"
      );
    }

    const bookings = data.bookings || [];

    updateStats(bookings);

    if (bookings.length === 0) {
      providerMessage.textContent =
        "No incoming booking requests found.";

      providerMessage.className = "loading-message";

      providerBookingList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>

          <h3>No booking requests yet</h3>

          <p>
            New requests for your resources will appear here.
          </p>
        </div>
      `;

      return;
    }

    providerMessage.textContent =
      `${bookings.length} booking request(s) found`;

    providerMessage.className = "success-message";

    bookings.forEach((booking) => {
      providerBookingList.appendChild(
        createBookingCard(booking)
      );
    });

    attachStatusHandlers();
  } catch (error) {
    console.error("Load bookings error:", error);

    providerMessage.textContent =
      error.message || "Unable to load booking requests";

    providerMessage.className = "error-message";
  }
};

const updateBookingStatus = async (bookingId, status) => {
  try {
    const response = await fetch(
      `${API_URL}/api/bookings/${bookingId}/status`,
      {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ status })
      }
    );

    const data = await getJsonResponse(response);

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to update booking status"
      );
    }

    providerMessage.textContent =
      "Booking status updated successfully.";

    providerMessage.className = "success-message";

    await loadReceivedBookings();
  } catch (error) {
    console.error("Update status error:", error);

    providerMessage.textContent =
      error.message || "Unable to update booking status";

    providerMessage.className = "error-message";
  }
};

const attachStatusHandlers = () => {
  const actionButtons = document.querySelectorAll(
    "[data-status]"
  );

  actionButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const bookingId =
        button.getAttribute("data-id");

      const status =
        button.getAttribute("data-status");

      const confirmed = window.confirm(
        `Are you sure you want to mark this booking as ${status}?`
      );

      if (!confirmed) {
        return;
      }

      button.disabled = true;
      button.textContent = "Updating...";

      await updateBookingStatus(bookingId, status);
    });
  });
};

if (refreshBtn) {
  refreshBtn.addEventListener(
    "click",
    loadReceivedBookings
  );
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");
    localStorage.removeItem("selectedResourceId");

    window.location.href = "login.html";
  });
}

loadReceivedBookings();