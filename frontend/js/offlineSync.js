const SYNC_API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const syncToken = localStorage.getItem("gramlinkToken");

const syncAuthHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${syncToken}`
};

const syncPendingBookings = async () => {
  if (!navigator.onLine) {
    return;
  }

  try {
    const pendingBookings = await getPendingBookings();

    for (const booking of pendingBookings) {
      try {
        const response = await fetch(
          `${SYNC_API_URL}/api/bookings`,
          {
            method: "POST",
            headers: syncAuthHeaders,
            body: JSON.stringify({
              resourceId: booking.resourceId,
              bookingDate: booking.bookingDate,
              duration: booking.duration,
              durationUnit: booking.durationUnit,
              message: booking.message
            })
          }
        );

        if (response.ok) {
          await deletePendingBooking(booking.localId);
          console.log("Offline booking synced:", booking.localId);
        } else if (response.status === 409) {
          await deletePendingBooking(booking.localId);
          console.log(
            "Booking already exists in database, removed from queue:",
            booking.localId
          );
        } else {
          const data = await response
            .json()
            .catch(() => ({}));

          console.error(
            "Sync failed for booking:",
            booking.localId,
            response.status,
            data.message || ""
          );
        }
      } catch (error) {
        console.error(
          "Sync failed for booking:",
          booking.localId,
          error
        );
      }
    }
  } catch (error) {
    console.error("Offline sync error:", error);
  }
};

const syncPendingCancellations = async () => {
  if (!navigator.onLine) {
    return;
  }

  try {
    const cancellations = await getPendingCancellations();

    for (const cancellation of cancellations) {
      try {
        const response = await fetch(
          `${SYNC_API_URL}/api/bookings/${cancellation.bookingId}/cancel`,
          {
            method: "PATCH",
            headers: syncAuthHeaders
          }
        );

        if (response.ok || response.status === 400 || response.status === 404) {
          await deletePendingCancellation(cancellation.localId);
          console.log("Offline cancellation synced:", cancellation.localId);
        } else {
          console.error("Cancellation sync failed:", cancellation.localId, response.status);
        }
      } catch (error) {
        console.error("Cancellation sync error:", cancellation.localId, error);
      }
    }
  } catch (error) {
    console.error("Cancellation sync error:", error);
  }
};

window.addEventListener("online", () => {
  console.log("Back online — syncing pending bookings...");
  syncPendingBookings();
  syncPendingCancellations();
});

document.addEventListener("DOMContentLoaded", () => {
  syncPendingBookings();
  syncPendingCancellations();
});