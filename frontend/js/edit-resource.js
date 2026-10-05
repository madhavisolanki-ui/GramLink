const API_URL = "http://localhost:5000";

const token = localStorage.getItem("gramlinkToken");

const resourceId = localStorage.getItem(
  "editResourceId"
);

const editResourceForm =
  document.getElementById("editResourceForm");

const message =
  document.getElementById("message");

if (!token) {
  window.location.href = "login.html";
}

if (!resourceId) {
  message.textContent =
    "No resource selected for editing.";

  message.className = "error-message";

  editResourceForm.style.display = "none";
}

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

const loadResource = async () => {
  try {
    const response = await fetch(
      `${API_URL}/api/resources/my-resources`,
      {
        method: "GET",
        headers: authHeaders
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Failed to load resources"
      );
    }

    const resource = data.resources.find(
      (item) => item._id === resourceId
    );

    if (!resource) {
      throw new Error(
        "Resource not found or access denied"
      );
    }

    document.getElementById("title").value =
      resource.title || "";

    document.getElementById("type").value =
      resource.type || "other";

    document.getElementById("description").value =
      resource.description || "";

    document.getElementById("price").value =
      resource.price || 0;

    document.getElementById("priceUnit").value =
      resource.priceUnit || "day";

    document.getElementById("village").value =
      resource.village || "";

    document.getElementById("district").value =
      resource.district || "";

    document.getElementById("contactNumber").value =
      resource.contactNumber || "";
  } catch (error) {
    message.textContent =
      error.message || "Unable to load resource";

    message.className = "error-message";

    editResourceForm.style.display = "none";
  }
};

editResourceForm.addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    const contactNumber =
      document.getElementById("contactNumber")
        .value
        .trim();

    if (contactNumber.length !== 10) {
      message.textContent =
        "Contact number must contain 10 digits";

      message.className = "error-message";
      return;
    }

    const updatedResource = {
      title: document
        .getElementById("title")
        .value
        .trim(),

      type: document.getElementById("type").value,

      description: document
        .getElementById("description")
        .value
        .trim(),

      price: Number(
        document.getElementById("price").value
      ),

      priceUnit:
        document.getElementById("priceUnit").value,

      village: document
        .getElementById("village")
        .value
        .trim(),

      district: document
        .getElementById("district")
        .value
        .trim(),

      contactNumber
    };

    message.textContent =
      "Saving changes...";

    message.className = "loading-message";

    try {
      const response = await fetch(
        `${API_URL}/api/resources/${resourceId}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(updatedResource)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update resource"
        );
      }

      message.textContent =
        "Resource updated successfully.";

      message.className = "success-message";

      localStorage.removeItem("editResourceId");

      setTimeout(() => {
        window.location.href = "my-resources.html";
      }, 900);
    } catch (error) {
      message.textContent =
        error.message || "Unable to update resource";

      message.className = "error-message";
    }
  }
);

document
  .getElementById("logoutBtn")
  .addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");
    localStorage.removeItem("editResourceId");

    window.location.href = "login.html";
  });

loadResource();