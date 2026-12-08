const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");

const token = localStorage.getItem("gramlinkToken");

if (!token) {
  window.location.href = "login.html";
}

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

let villageChart = null;
let resourceChart = null;
let shortageChart = null;

const loadAnalytics = async () => {
  try {
    const response = await fetch(
      `${API_URL}/api/analytics/summary`,
      {
        headers: authHeaders
      }
    );

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message);
    }

    const analytics = data.analytics;

    document.getElementById("totalBookings").textContent =
      analytics.totalBookings;

    document.getElementById("totalResources").textContent =
      analytics.totalResources;

    document.getElementById(
      "availableResources"
    ).textContent = analytics.availableResources;

    document.getElementById("shortageCount").textContent =
      analytics.shortages.length;

    renderVillageStats(analytics.villageStats);

    renderResourceDemand(analytics.resourceDemand);

    renderShortages(analytics.shortages);
  } catch (error) {
    console.error("Analytics error:", error);
  }
};

const renderVillageStats = (villageStats) => {
  const container = document.getElementById(
    "villageStats"
  );

  container.innerHTML = "";

  if (villageStats.length === 0) {
    container.innerHTML = "<p>No booking data yet.</p>";
    return;
  }

  villageStats.forEach((stat) => {
    const item = document.createElement("div");
    item.className = "analytics-item";

    item.innerHTML = `
      <strong>${stat.village}</strong>
      <span>
        ${stat.totalBookings} bookings •
        ${stat.completed} completed •
        ${stat.pending} pending
      </span>
    `;

    container.appendChild(item);
  });

  const labels = villageStats.map(
    (stat) => stat.village
  );

  const totals = villageStats.map(
    (stat) => stat.totalBookings
  );

  const completed = villageStats.map(
    (stat) => stat.completed
  );

  if (villageChart) {
    villageChart.destroy();
  }

  villageChart = new Chart(
    document.getElementById("villageChart"),
    {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Total Bookings",
            data: totals,
            backgroundColor: "#22c55e"
          },
          {
            label: "Completed",
            data: completed,
            backgroundColor: "#16a34a"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    }
  );
};

const renderResourceDemand = (resourceDemand) => {
  const container = document.getElementById(
    "resourceDemand"
  );

  container.innerHTML = "";

  if (resourceDemand.length === 0) {
    container.innerHTML = "<p>No demand data yet.</p>";
    return;
  }

  resourceDemand.forEach((item) => {
    const row = document.createElement("div");
    row.className = "analytics-item";

    row.innerHTML = `
      <strong>${item.type}</strong>
      <span>${item.totalBookings} booking(s)</span>
    `;

    container.appendChild(row);
  });

  const labels = resourceDemand.map(
    (item) => item.type
  );

  const values = resourceDemand.map(
    (item) => item.totalBookings
  );

  if (resourceChart) {
    resourceChart.destroy();
  }

  resourceChart = new Chart(
    document.getElementById("resourceChart"),
    {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: [
              "#22c55e",
              "#f59e0b",
              "#3b82f6",
              "#ef4444",
              "#8b5cf6",
              "#14b8a6"
            ]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    }
  );
};

const renderShortages = (shortages) => {
  const container = document.getElementById(
    "shortageList"
  );

  container.innerHTML = "";

  if (shortages.length === 0) {
    container.innerHTML =
      "<p>No shortages. Supply meets demand. ✅</p>";
    return;
  }

  shortages.forEach((item) => {
    const row = document.createElement("div");
    row.className = "analytics-item shortage";

    row.innerHTML = `
      <strong>⚠️ ${item.type}</strong>
      <span>
        Demand: ${item.demand} •
        Supply: ${item.supply} •
        Gap: ${item.gap}
      </span>
    `;

    container.appendChild(row);
  });

  const labels = shortages.map((item) => item.type);

  const demandValues = shortages.map(
    (item) => item.demand
  );

  const supplyValues = shortages.map(
    (item) => item.supply
  );

  if (shortageChart) {
    shortageChart.destroy();
  }

  shortageChart = new Chart(
    document.getElementById("shortageChart"),
    {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Demand",
            data: demandValues,
            backgroundColor: "#ef4444"
          },
          {
            label: "Supply",
            data: supplyValues,
            backgroundColor: "#22c55e"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    }
  );
};

document
  .getElementById("logoutBtn")
  .addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");

    window.location.href = "login.html";
  });

loadAnalytics();