const API_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000" : "");


const token = localStorage.getItem("gramlinkToken");


const resourceId = localStorage.getItem(
  "editResourceId"
);


const editResourceForm =
  document.getElementById("editResourceForm");


const message =
  document.getElementById("message");


const resourceStatus =
  document.getElementById("resourceStatus");


if (!token) {
  window.location.href = "login.html";
}


if (!resourceId) {
  resourceStatus.textContent =
    "No resource selected for editing.";


  resourceStatus.className = "error-message";


  editResourceForm.style.display = "none";
}


const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};


const showMessage = (element, text, className) => {
  element.textContent = text;
  element.className = className;
};


const getSelectedDays = () => {
  const checkboxes = document.querySelectorAll(
    ".day-checkbox"
  );


  const selectedDays = [];


  checkboxes.forEach((checkbox) => {
    if (checkbox.checked) {
      selectedDays.push(checkbox.value);
    }
  });


  return selectedDays;
};


const setSelectedDays = (days) => {
  const checkboxes = document.querySelectorAll(
    ".day-checkbox"
  );


  checkboxes.forEach((checkbox) => {
    checkbox.checked = days.includes(
      checkbox.value
    );
  });
};


const updatePreview = () => {
  const title =
    document.getElementById("title").value.trim();


  const type =
    document.getElementById("type").value;


  const description =
    document.getElementById("description").value.trim();


  const price =
    document.getElementById("price").value;


  const priceUnit =
    document.getElementById("priceUnit").value;


  const village =
    document.getElementById("village").value.trim();


  const district =
    document.getElementById("district").value.trim();


  const contactNumber =
    document.getElementById("contactNumber").value.trim();


  const isAvailable =
    document.getElementById("isAvailable").checked;


  const selectedDays = getSelectedDays();


  document.getElementById("previewTitle").textContent =
    title || "Resource title";


  document.getElementById("previewType").textContent =
    type || "Resource";


  document.getElementById(
    "previewDescription"
  ).textContent =
    description || "Resource description will appear here.";


  document.getElementById("previewPrice").textContent =
    price
      ? `₹${price} / ${priceUnit}`
      : "Price not set";


  document.getElementById(
    "previewLocation"
  ).textContent =
    village || district
      ? `${village}${district ? `, ${district}` : ""}`
      : "Location not set";


  document.getElementById(
    "previewContact"
  ).textContent =
    contactNumber || "Contact not set";


  document.getElementById(
    "previewAvailability"
  ).textContent = isAvailable
    ? "Available for booking"
    : "Currently unavailable";


  document.getElementById(
    "previewDays"
  ).textContent = selectedDays.length > 0
    ? `Available on: ${selectedDays.join(", ")}`
    : "Available days not set";
};


const loadResource = async () => {
  if (!resourceId) {
    return;
  }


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


    document.getElementById("isAvailable").checked =
      Boolean(resource.isAvailable);


    setSelectedDays(
      resource.availableDays || []
    );


    resourceStatus.textContent =
      "Resource loaded successfully. Update the details below.";


    resourceStatus.className = "success-message";


    updatePreview();
  } catch (error) {
    resourceStatus.textContent =
      error.message || "Unable to load resource";


    resourceStatus.className = "error-message";


    editResourceForm.style.display = "none";
  }
};


editResourceForm.addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();


    const contactNumber =
      document
        .getElementById("contactNumber")
        .value
        .trim();


    if (!/^\d{10}$/.test(contactNumber)) {
      showMessage(
        message,
        "Contact number must contain exactly 10 digits.",
        "error-message"
      );


      return;
    }


    const selectedDays = getSelectedDays();


    if (selectedDays.length === 0) {
      showMessage(
        message,
        "Please select at least one available day.",
        "error-message"
      );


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


      contactNumber,


      isAvailable: document.getElementById(
        "isAvailable"
      ).checked,


      availableDays: selectedDays
    };


    showMessage(
      message,
      "Saving changes...",
      "loading-message"
    );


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


      showMessage(
        message,
        "Resource updated successfully.",
        "success-message"
      );


      localStorage.removeItem("editResourceId");


      setTimeout(() => {
        window.location.href = "my-resources.html";
      }, 900);
    } catch (error) {
      showMessage(
        message,
        error.message || "Unable to update resource",
        "error-message"
      );
    }
  }
);


[
  "title",
  "type",
  "description",
  "price",
  "priceUnit",
  "village",
  "district",
  "contactNumber",
  "isAvailable"
].forEach((fieldId) => {
  document
    .getElementById(fieldId)
    .addEventListener("input", updatePreview);
});


document
  .querySelectorAll(".day-checkbox")
  .forEach((checkbox) => {
    checkbox.addEventListener(
      "change",
      updatePreview
    );
  });


document
  .getElementById("logoutBtn")
  .addEventListener("click", () => {
    localStorage.removeItem("gramlinkToken");
    localStorage.removeItem("gramlinkUser");
    localStorage.removeItem("editResourceId");


    window.location.href = "login.html";
  });


loadResource();