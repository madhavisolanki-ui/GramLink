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
const activeBookingList = document.getElementById(
  "activeBookingList"
);
const activeBookingsMessage = document.getElementById(
  "activeBookingsMessage"
);
const pastBookingList = document.getElementById(
  "pastBookingList"
);
const pastBookingsMessage = document.getElementById(
  "pastBookingsMessage"
);
const ratingModal =
  document.getElementById("ratingModal");
const ratingForm =
  document.getElementById("ratingForm");
const ratingMessage =
  document.getElementById("ratingMessage");
const ratingBookingInfo = document.getElementById(
  "ratingBookingInfo"
);

let ratingBookingId = null;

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

const createBookingCard = (booking) => {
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

    ${
      status === "pending"
        ? `<div class="booking-actions">
             <button
               type="button"
               class="form-btn edit-booking-btn"
               data-id="${booking._id}"
             >
               Edit Booking
             </button>

             <button
               type="button"
               class="booking-action-btn cancel-booking-btn"
               data-id="${booking._id}"
             >
               Cancel Booking
             </button>
           </div>`
        : ""
    }

    ${
      status === "completed"
        ? `<button
             type="button"
             class="booking-action-btn rate-booking-btn"
             data-id="${booking._id}"
             data-provider="${booking.provider?._id || ""}"
             data-title="${resourceTitle}"
           >
             ⭐ Rate Provider
           </button>`
        : ""
    }
  `;

  card
    .querySelector(".edit-booking-btn")
    ?.addEventListener("click", (event) => {
      const bookingId =
        event.currentTarget.dataset.id;

      localStorage.setItem(
        "editingBookingId",
        bookingId
      );

      window.location.href = "edit-booking.html";
    });

  card
    .querySelector(".cancel-booking-btn")
    ?.addEventListener("click", async (event) => {
      const bookingId =
        event.currentTarget.dataset.id;

      const confirmed = confirm(
        "Are you sure you want to cancel this booking?"
      );

      if (!confirmed) {
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/bookings/${bookingId}/cancel`,
          {
            method: "PATCH",
            headers: authHeaders
          }
        );

        const data = await getJsonResponse(response);

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to cancel booking"
          );
        }

        await loadBookings();
      } catch (error) {
        console.error("Cancel booking error:", error);

        if (
          error.name === "TypeError" ||
          error.message.includes("Failed to fetch") ||
          error.message.includes("NetworkError") ||
          !navigator.onLine
        ) {
          try {
            await savePendingCancellation(bookingId);

            activeBookingsMessage.textContent =
              "You are offline. Cancellation saved and will sync automatically when you are back online.";

            activeBookingsMessage.className =
              "warning-message";
          } catch (saveError) {
            console.error(
              "Offline cancellation save failed:",
              saveError
            );

            activeBookingsMessage.textContent =
              "Unable to save cancellation offline.";

            activeBookingsMessage.className =
              "error-message";
          }

          return;
        }

        activeBookingsMessage.textContent =
          error.message || "Unable to cancel booking.";

        activeBookingsMessage.className =
          "error-message";
      }
    });

  card
    .querySelector(".rate-booking-btn")
    ?.addEventListener("click", (event) => {
      const button = event.currentTarget;

      ratingBookingId = button.dataset.id;

      ratingBookingInfo.textContent =
        `Rate provider for: ${button.dataset.title}`;

      ratingMessage.textContent = "";
      ratingMessage.className = "";

      ratingModal.classList.remove("hidden");
    });

  return card;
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

    const bookings = data.bookings || [];

    const activeBookings = bookings.filter(
      (booking) =>
        booking.status === "pending" ||
        booking.status === "accepted"
    );

    const pastBookings = bookings.filter(
      (booking) =>
        booking.status === "completed" ||
        booking.status === "rejected" ||
        booking.status === "cancelled"
    );

    activeBookingList.innerHTML = "";
    pastBookingList.innerHTML = "";

    if (activeBookings.length === 0) {
      activeBookingsMessage.textContent =
        "No active booking requests found.";

      activeBookingsMessage.className =
        "loading-message";
    } else {
      activeBookingsMessage.textContent =
        `${activeBookings.length} active booking(s) found`;

      activeBookingsMessage.className =
        "success-message";

      activeBookings.forEach((booking) => {
        activeBookingList.appendChild(
          createBookingCard(booking)
        );
      });
    }

    if (pastBookings.length === 0) {
      pastBookingsMessage.textContent =
        "No past bookings found.";

      pastBookingsMessage.className =
        "loading-message";
    } else {
      pastBookingsMessage.textContent =
        `${pastBookings.length} past booking(s) found`;

      pastBookingsMessage.className =
        "success-message";

      pastBookings.forEach((booking) => {
        pastBookingList.appendChild(
          createBookingCard(booking)
        );
      });
    }
  } catch (error) {
    activeBookingsMessage.textContent =
      error.message || "Unable to load bookings";

    activeBookingsMessage.className = "error-message";

    pastBookingsMessage.textContent =
      error.message || "Unable to load bookings";

    pastBookingsMessage.className = "error-message";
  }
};

const isNetworkError = (error) => {
  return (
    error.name === "TypeError" ||
    error.message.includes("Failed to fetch") ||
    error.message.includes("NetworkError") ||
    error.message.includes("load failed")
  );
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

    if (isNetworkError(error) || !navigator.onLine) {
      try {
        await savePendingBooking(bookingData);

        showMessage(
          bookingMessage,
          "You are offline. Booking saved and will sync automatically when you are back online.",
          "warning-message"
        );

        bookingForm.reset();
        localStorage.removeItem("selectedResourceId");
      } catch (saveError) {
        console.error("Offline booking save failed:", saveError);

        showMessage(
          bookingMessage,
          "Unable to save booking offline.",
          "error-message"
        );
      }

      return;
    }

    showMessage(
      bookingMessage,
      error.message || "Unable to submit booking request.",
      "error-message"
    );
  }
});

ratingForm.addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    if (!ratingBookingId) {
      showMessage(
        ratingMessage,
        "No booking selected for rating.",
        "error-message"
      );

      return;
    }

    const rating = document.querySelector(
      'input[name="rating"]:checked'
    )?.value;

    if (!rating) {
      showMessage(
        ratingMessage,
        "Please select a rating.",
        "error-message"
      );

      return;
    }

    const review =
      document
        .getElementById("reviewText")
        .value
        .trim();

    showMessage(
      ratingMessage,
      "Submitting review...",
      "loading-message"
    );

    try {
      const response = await fetch(
        `${API_URL}/api/reviews`,
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({
            bookingId: ratingBookingId,
            rating: Number(rating),
            review
          })
        }
      );

      const data = await getJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit review"
        );
      }

      showMessage(
        ratingMessage,
        "Review submitted successfully.",
        "success-message"
      );

      ratingModal.classList.add("hidden");
      ratingBookingId = null;

      await loadBookings();
    } catch (error) {
      console.error("Rating error:", error);

      showMessage(
        ratingMessage,
        error.message || "Unable to submit review.",
        "error-message"
      );
    }
  }
);

document
  .getElementById("closeRatingBtn")
  .addEventListener("click", () => {
    ratingModal.classList.add("hidden");
    ratingBookingId = null;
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