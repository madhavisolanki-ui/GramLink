const NOTIF_API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const notifToken = localStorage.getItem("gramlinkToken");

if (notifToken) {
  const bellBtn = document.getElementById("notificationBellBtn");
  const dropdown = document.getElementById("notificationDropdown");
  const badge = document.getElementById("notificationBadge");
  const list = document.getElementById("notificationList");
  const markAllBtn = document.getElementById("markAllReadBtn");

  const loadNotifications = async () => {
    try {
      const response = await fetch(`${NOTIF_API_URL}/api/notifications`, {
        headers: {
          Authorization: `Bearer ${notifToken}`
        }
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      const notifications = data.notifications || [];

      if (data.unreadCount > 0) {
        badge.textContent = data.unreadCount;
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }

      list.innerHTML = "";

      if (notifications.length === 0) {
        list.innerHTML = '<p class="notification-empty">No notifications yet</p>';
        return;
      }

      notifications.forEach((notification) => {
        const item = document.createElement("div");
        item.className = `notification-item ${notification.isRead ? "" : "unread"}`;

        item.innerHTML = `
          <h5>${notification.title}</h5>
          <p>${notification.message}</p>
        `;

        list.appendChild(item);
      });
    } catch (error) {
      // Offline — ignore
    }
  };

  bellBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    dropdown.classList.toggle("hidden");
    loadNotifications();
  });

  document.addEventListener("click", () => {
    dropdown.classList.add("hidden");
  });

  markAllBtn.addEventListener("click", async () => {
    await fetch(`${NOTIF_API_URL}/api/notifications/mark-read`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${notifToken}`
      }
    });

    loadNotifications();
  });

  loadNotifications();
  setInterval(loadNotifications, 30000);
}