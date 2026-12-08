const NOTIF_API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const notificationToken = localStorage.getItem("gramlinkToken");

if (!notificationToken) {
  // Not logged in — no notifications
} else {
  const askPermission = async () => {
    if (!("Notification" in window)) {
      return;
    }

    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  const showNotification = (title, body) => {
    if (Notification.permission !== "granted") {
      return;
    }

    new Notification(title, {
      body,
      icon: "icons/icon-192.png"
    });
  };

  const checkBookingStatus = async () => {
    try {
      const response = await fetch(
        `${NOTIF_API_URL}/api/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${notificationToken}`
          }
        }
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const bookings = data.bookings || [];

      const storedStatuses =
        JSON.parse(
          localStorage.getItem("gramlinkBookingStatuses") || "{}"
        );

      bookings.forEach((booking) => {
        const oldStatus = storedStatuses[booking._id];
        const newStatus = booking.status;

        if (
          oldStatus &&
          oldStatus !== newStatus &&
          newStatus !== "pending"
        ) {
          const messages = {
            accepted: "Your booking request was accepted! 🎉",
            rejected: "Your booking request was rejected.",
            completed: "Your booking was marked completed.",
            cancelled: "Your booking was cancelled."
          };

          showNotification(
            "GramLink Booking Update",
            messages[newStatus] ||
              `Booking status: ${newStatus}`
          );
        }

        storedStatuses[booking._id] = newStatus;
      });

      localStorage.setItem(
        "gramlinkBookingStatuses",
        JSON.stringify(storedStatuses)
      );
    } catch (error) {
      // Offline — ignore
    }
  };

  askPermission();
  checkBookingStatus();

  setInterval(checkBookingStatus, 30000);
}