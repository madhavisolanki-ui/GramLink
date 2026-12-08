const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const token = localStorage.getItem("gramlinkToken");
const editingBookingId = localStorage.getItem(
  "editingBookingId"
);

const editBookingForm =
  document.getElementById("editBookingForm");

const editBookingMessage =
  document.getElementById("editBookingMessage");

const editBookingResource =
  document.getElementById("editBookingResource");

if (!token) {
  window.location.href = "login.html";
}

if (!editingBookingId) {
  editBookingResource.textContent =
    "No booking selected for editing.";

  editBookingForm.style.display = "none";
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

const formatDateForInput = (value) => {
  return new Date(value).toISOString().split("T")[0];
};

const loadBookingDetails = async () => {
  if (!editingBookingId) {
    return;
  }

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
        data.message || "Unable to load booking details"
      );
    }

    const booking = data.bookings.find(
      (item) => item._id === editingBookingId
    );

    if (!booking) {
      editBookingResource.textContent =
        "Booking not found.";

      editBookingForm.style.display = "none";
      return;
    }

    if (booking.status !== "pending") {
      editBookingResource.textContent =
        "Only pending bookings can be edited.";

      editBookingForm.style.display = "none";
      return;
    }

    editBookingResource.textContent =
      `Editing booking for: ${
        booking.resource?.title || "Resource"
      }`;

    document.getElementById("editBookingDate").value =
      formatDateForInput(booking.bookingDate);

    document.getElementById("editDuration").value =
      booking.duration;

    document.getElementById("editDurationUnit").value =
      booking.durationUnit;

    document.getElementById("editBookingNote").value =
      booking.message || "";
  } catch (error) {
    console.error("Load booking error:", error);

    editBookingResource.textContent =
      error.message || "Unable to load booking details";

    editBookingForm.style.display = "none";
  }
};

editBookingForm.addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    if (!editingBookingId) {
      showMessage(
        editBookingMessage,
        "No booking selected for editing.",
        "error-message"
      );

      return;
    }

    const bookingDate =
      document.getElementById("editBookingDate").value;

    const duration =
      document.getElementById("editDuration").value;

    const durationUnit =
      document.getElementById("editDurationUnit").value;

    const message =
      document
        .getElementById("editBookingNote")
        .value
        .trim();

    if (!bookingDate || !duration) {
      showMessage(
        editBookingMessage,
        "Please provide booking date and duration.",
        "error-message"
      );

      return;
    }

    showMessage(
      editBookingMessage,
      "Saving changes...",
      "loading-message"
    );

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/${editingBookingId}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify({
            bookingDate,
            duration: Number(duration),
            durationUnit,
            message
          })
        }
      );

      const data = await getJsonResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update booking"
        );
      }

      showMessage(
        editBookingMessage,
        "Booking updated successfully.",
        "success-message"
      );

      localStorage.removeItem("editingBookingId");

      setTimeout(() => {
        window.location.href = "bookings.html";
      }, 1200);
    } catch (error) {
      console.error("Edit booking error:", error);

      showMessage(
        editBookingMessage,
        error.message || "Unable to update booking.",
        "error-message"
      );
    }
  }
);

document
  .getElementById("deleteBookingBtn")
  .addEventListener("click", async () => {
    if (!editingBookingId) {
      showMessage(
        editBookingMessage,
        "No booking selected for deletion.",
        "error-message"
      );

      return;
    }

    const confirmed = confirm(
      "Are you sure you want to delete this booking?"
    );

    if (!confirmed) {
      return;
    }

    showMessage(
      editBookingMessage,
      "Deleting booking...",
      "loading-message"
    );

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/${editingBookingId}`,
        {
          method: "DELETE",
          headers: authHeaders
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete booking"
        );
      }

      localStorage.removeItem("editingBookingId");

      setTimeout(() => {
        window.location.href = "bookings.html";
      }, 900);
    } catch (error) {
      console.error("Delete booking error:", error);

      showMessage(
        editBookingMessage,
        error.message || "Unable to delete booking.",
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
    localStorage.removeItem("editingBookingId");

    window.location.href = "login.html";
  });

loadBookingDetails();