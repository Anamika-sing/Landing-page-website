// Login and signup pages: talk to the API and keep the token in the browser
const isLocalDev =
  (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
  location.port !== "3000";
const API_BASE = isLocalDev ? "http://localhost:3000" : "";

const message = document.getElementById("authMessage");

function showMessage(text) {
  message.textContent = text;
}

function saveSession(data) {
  localStorage.setItem("nextoraToken", data.token);
  localStorage.setItem("nextoraUser", JSON.stringify(data.user));
}

async function submitAuth(path, body) {
  try {
    const res = await fetch(API_BASE + "/api/auth/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.details ? data.details.join(". ") : data.error);
      return;
    }

    saveSession(data);
    window.location.href = "admin.html";
  } catch (err) {
    showMessage("Cannot reach the server. Please try again.");
  }
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitAuth("login", {
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    });
  });
}

const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitAuth("signup", {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    });
  });
}