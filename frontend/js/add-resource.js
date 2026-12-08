const resourceForm = document.getElementById("resourceForm");
const message = document.getElementById("message");

const token = localStorage.getItem("gramlinkToken");

if (!token) {
  window.location.href = "login.html";
}

resourceForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const resourceData = {
    title: document.getElementById("title").value.trim(),
    type: document.getElementById("type").value,
    description: document
      .getElementById("description")
      .value
      .trim(),
    price: Number(document.getElementById("price").value),
    priceUnit: document.getElementById("priceUnit").value,
    village: document.getElementById("village").value.trim(),
    district: document.getElementById("district").value.trim(),
    contactNumber: document
      .getElementById("contactNumber")
      .value
      .trim()
  };

  if (resourceData.contactNumber.length !== 10) {
    message.style.color = "red";
    message.textContent =
      "Contact number must contain 10 digits";
    return;
  }

  message.style.color = "#475569";
  message.textContent = "Publishing resource...";

  try {
    const API_BASE =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:"
        ? "http://localhost:5000"
        : "";
    const response = await fetch(
      `${API_BASE}/api/resources`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(resourceData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      message.style.color = "red";
      message.textContent =
        data.message || "Failed to publish resource";
      return;
    }

    message.style.color = "green";
    message.textContent =
      "Resource published successfully";

    resourceForm.reset();
  } catch (error) {
    message.style.color = "red";
    message.textContent =
      "Unable to connect to the server";
  }
});