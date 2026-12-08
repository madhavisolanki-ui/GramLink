const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const passwordSuggestBox = document.getElementById("passwordSuggestBox");
const suggestedPasswordText = document.getElementById("suggestedPasswordText");
const useSuggestedPasswordBtn = document.getElementById("useSuggestedPasswordBtn");
const refreshSuggestedPasswordBtn = document.getElementById("refreshSuggestedPasswordBtn");

const ruleLength = document.getElementById("ruleLength");
const ruleUpper = document.getElementById("ruleUpper");
const ruleLower = document.getElementById("ruleLower");
const ruleNumber = document.getElementById("ruleNumber");
const ruleSpecial = document.getElementById("ruleSpecial");

function checkPasswordRules(pwd) {
  return {
    length: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    lower: /[a-z]/.test(pwd),
    number: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd)
  };
}

function updatePasswordRulesUI(pwd) {
  const rules = checkPasswordRules(pwd);
  if (ruleLength) ruleLength.classList.toggle("valid", rules.length);
  if (ruleUpper) ruleUpper.classList.toggle("valid", rules.upper);
  if (ruleLower) ruleLower.classList.toggle("valid", rules.lower);
  if (ruleNumber) ruleNumber.classList.toggle("valid", rules.number);
  if (ruleSpecial) ruleSpecial.classList.toggle("valid", rules.special);
  return Object.values(rules).every(Boolean);
}

function setEyeIcon(isVisible) {
  if (!togglePasswordBtn) return;
  const eyeOpen = togglePasswordBtn.querySelector(".eye-open");
  const eyeClosed = togglePasswordBtn.querySelector(".eye-closed");
  if (eyeOpen) eyeOpen.hidden = isVisible;
  if (eyeClosed) eyeClosed.hidden = !isVisible;
  togglePasswordBtn.setAttribute(
    "aria-label",
    isVisible ? "Hide password" : "Show password"
  );
}

function generateStrongPassword() {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "@#$%&*!";
  const all = upper + lower + digits + symbols;

  const chars = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)]
  ];

  for (let i = chars.length; i < 10; i++) {
    chars.push(all[Math.floor(Math.random() * all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

function updateSuggestedPassword() {
  if (suggestedPasswordText) {
    suggestedPasswordText.textContent = generateStrongPassword();
  }
}

if (passwordInput && passwordSuggestBox) {
  updateSuggestedPassword();

  passwordInput.addEventListener("focus", () => {
    if (!passwordInput.value) {
      updateSuggestedPassword();
      passwordSuggestBox.hidden = false;
    }
  });

  passwordInput.addEventListener("input", () => {
    passwordSuggestBox.hidden = passwordInput.value.length > 0;
    updatePasswordRulesUI(passwordInput.value);
  });
}

if (useSuggestedPasswordBtn && passwordInput && passwordSuggestBox) {
  useSuggestedPasswordBtn.addEventListener("click", () => {
    passwordInput.value = suggestedPasswordText.textContent;
    passwordInput.type = "text";
    setEyeIcon(true);
    updatePasswordRulesUI(passwordInput.value);
    passwordSuggestBox.hidden = true;
  });
}

if (refreshSuggestedPasswordBtn) {
  refreshSuggestedPasswordBtn.addEventListener("click", () => {
    updateSuggestedPassword();
  });
}

if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    setEyeIcon(isHidden);
  });
}

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const userData = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
    role: document.getElementById("role").value,
    village: document.getElementById("village").value.trim(),
    district: document.getElementById("district").value.trim()
  };

  if (userData.phone.length !== 10) {
    message.style.color = "red";
    message.textContent = "Mobile number 10 digits ka hona chahiye";
    return;
  }

  if (!updatePasswordRulesUI(userData.password)) {
    message.style.color = "red";
    message.textContent =
      "Password must be at least 8 characters with uppercase, lowercase, number, and special character.";
    passwordInput.focus();
    return;
  }

  message.style.color = "#475569";
  message.textContent = "Loading...";

  try {
    const API_BASE =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:"
        ? "http://localhost:5000"
        : "";
    const response = await fetch(
      `${API_BASE}/api/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      message.style.color = "red";
      message.textContent = data.message || "Registration failed";
      return;
    }

    localStorage.setItem("gramlinkToken", data.token);
    localStorage.setItem(
      "gramlinkUser",
      JSON.stringify(data.user)
    );

    message.style.color = "green";
    message.textContent = "Registration successful";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } catch (error) {
    message.style.color = "red";
    message.textContent =
      "Server se connection nahi ho pa raha";
  }
});