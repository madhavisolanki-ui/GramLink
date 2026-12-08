const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");


const token = localStorage.getItem("gramlinkToken");


const resourceCheckboxList = document.getElementById(
  "resourceCheckboxList"
);


const bookingForm = document.getElementById("bookingForm");
const bookingMessage =
  document.getElementById("bookingMessage");


const bookingDayHint = document.getElementById(
  "bookingDayHint"
);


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


let availableResources = [];


const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];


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


const getSelectedResourceObjects = () => {
  const selectedIds = Array.from(
    document.querySelectorAll(
      "#resourceCheckboxList input[type='checkbox']:checked"
    )
  ).map((checkbox) => checkbox.value);


  return availableResources.filter((resource) =>
    selectedIds.includes(resource._id)
  );
};


const updateDayHint = () => {
  const bookingDate =
    document.getElementById("bookingDate").value;


  const selectedResources =
    getSelectedResourceObjects();


  if (!bookingDate) {
    bookingDayHint.textContent =
      "Select a date to see available days.";


    bookingDayHint.className = "day-hint";
    return;
  }


  const selectedDay =
    dayNames[new Date(bookingDate).getDay()];


  if (selectedResources.length === 0) {
    bookingDayHint.textContent =
      `Selected day: ${selectedDay}. Select resources to check availability.`;


    bookingDayHint.className = "day-hint";
    return;
  }


  const unavailable = selectedResources.filter(
    (resource) => {
      const days =
        resource.availableDays &&
        resource.availableDays.length > 0
          ? resource.availableDays
          : dayNames;


      return !days.includes(selectedDay);
    }
  );


  if (unavailable.length === 0) {
    bookingDayHint.textContent =
      `✅ All selected resources are available on ${selectedDay}.`;


    bookingDayHint.className =
      "day-hint success-message";
  } else {
    const names = unavailable
      .map((resource) => resource.title)
      .join(", ");


    bookingDayHint.textContent =
      `⚠️ Not available on ${selectedDay}: ${names}`;


    bookingDayHint.className =
      "day-hint warning-message";
  }
};


const loadAvailableResources = async () => {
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


    const currentUser = JSON.parse(
      localStorage.getItem("gramlinkUser")
    );


    availableResources = (data.resources || []).filter(
      (resource) =>
        resource.isAvailable &&
        resource.owner &&
        resource.owner._id !== currentUser.userId
    );


    renderResourceCheckboxes(availableResources);
  } catch (error) {
    console.error("Load resources error:", error);


    resourceCheckboxList.innerHTML =
      error.message || "Unable to load resources";
  }
};


const renderResourceCheckboxes = (resources) => {
  resourceCheckboxList.innerHTML = "";


  if (resources.length === 0) {
    resourceCheckboxList.innerHTML =
      "No available resources found.";


    bookingForm.style.display = "none";
    return;
  }


  bookingForm.style.display = "block";


  resources.forEach((resource) => {
    const item = document.createElement("label");
    item.className = "resource-checkbox-item";


    const days =
      resource.availableDays &&
      resource.availableDays.length > 0
        ? resource.availableDays.join(", ")
        : "All days";


    item.innerHTML = `
      <input
        type="checkbox"
        value="${resource._id}"
      />
      <span>
        <strong>${resource.title}</strong>
        (${resource.type}) • ${resource.village} •
        ₹${resource.price}/${resource.priceUnit}
        <br />
        <small>📅 Available: ${days}</small>
      </span>
    `;


    item
      .querySelector("input")
      .addEventListener("change", updateDayHint);


    resourceCheckboxList.appendChild(item);
  });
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


const createSingleBooking = async (bookingData) => {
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


  return data;
};


bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();


  const selectedIds = Array.from(
    document.querySelectorAll(
      "#resourceCheckboxList input[type='checkbox']:checked"
    )
  ).map((checkbox) => checkbox.value);


  if (selectedIds.length === 0) {
    showMessage(
      bookingMessage,
      "Please select at least one resource.",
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


  const selectedDay =
    dayNames[new Date(bookingDate).getDay()];


  const selectedResources =
    getSelectedResourceObjects();


  const unavailable = selectedResources.filter(
    (resource) => {
      const days =
        resource.availableDays &&
        resource.availableDays.length > 0
          ? resource.availableDays
          : dayNames;


      return !days.includes(selectedDay);
    }
  );


  if (unavailable.length > 0) {
    const names = unavailable
      .map((resource) => resource.title)
      .join(", ");


    showMessage(
      bookingMessage,
      `These resources are not available on ${selectedDay}: ${names}. Please choose another date.`,
      "error-message"
    );


    return;
  }


  showMessage(
    bookingMessage,
    `Creating ${selectedIds.length} booking(s)...`,
    "loading-message"
  );


  let successCount = 0;
  let failCount = 0;
  let offlineCount = 0;


  for (const resourceId of selectedIds) {
    const bookingData = {
      resourceId,
      bookingDate,
      duration: Number(duration),
      durationUnit,
      message
    };


    try {
      await createSingleBooking(bookingData);


      successCount++;
    } catch (error) {
      console.error("Booking error:", error);


      if (isNetworkError(error) || !navigator.onLine) {
        try {
          await savePendingBooking(bookingData);


          offlineCount++;
        } catch (saveError) {
          console.error(
            "Offline booking save failed:",
            saveError
          );


          failCount++;
        }
      } else {
        failCount++;
      }
    }
  }


  let resultMessage = "";


  if (successCount > 0) {
    resultMessage += `${successCount} booking(s) created successfully.`;
  }


  if (offlineCount > 0) {
    resultMessage += ` ${offlineCount} booking(s) saved offline and will sync automatically.`;
  }


  if (failCount > 0) {
    resultMessage += ` ${failCount} booking(s) failed.`;
  }


  if (successCount > 0 || offlineCount > 0) {
    showMessage(
      bookingMessage,
      resultMessage.trim(),
      offlineCount > 0 && successCount === 0
        ? "warning-message"
        : "success-message"
    );


    bookingForm.reset();


    document
      .querySelectorAll(
        "#resourceCheckboxList input[type='checkbox']"
      )
      .forEach((checkbox) => {
        checkbox.checked = false;
      });


    updateDayHint();


    await loadBookings();
  } else {
    showMessage(
      bookingMessage,
      resultMessage.trim() ||
        "Unable to submit booking requests.",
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


document
  .getElementById("bookingDate")
  .addEventListener("change", updateDayHint);


setMinimumDate();
loadAvailableResources();
loadBookings();