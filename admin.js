// "My Blogs" page: only for signed-in users, shows and changes only their own blogs
const isLocalDev =
  (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
  location.port !== "3000";
const API_BASE = isLocalDev ? "http://localhost:3000" : "";
const API = API_BASE + "/api/blogs";

const token = localStorage.getItem("nextoraToken");
if (!token) {
  window.location.href = "login.html"; // not signed in
}

const form = document.getElementById("blogForm");
const list = document.getElementById("blogList");
const message = document.getElementById("formMessage");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelEdit");

let editingId = null;

function logout() {
  localStorage.removeItem("nextoraToken");
  localStorage.removeItem("nextoraUser");
  window.location.href = "login.html";
}

// fetch with the login token attached; a 401 means the session ended
async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
  });
  if (res.status === 401) logout();
  return res;
}

function showMessage(text, ok) {
  message.textContent = text;
  message.className = "form-message " + (ok ? "ok" : "error");
}

function resetForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = "Add New Blog";
  saveBtn.textContent = "Add Blog";
  cancelBtn.hidden = true;
}

function renderList(blogs) {
  list.innerHTML = "";

  if (!blogs.length) {
    list.textContent = "You have no blogs yet. Add your first one above.";
    return;
  }

  blogs.forEach((b) => {
    const item = document.createElement("div");
    item.className = "admin-item";

    const info = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.textContent = b.title;
    const p = document.createElement("p");
    p.textContent = b.description;
    info.append(h3, p);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(b));

    const delBtn = document.createElement("button");
    delBtn.className = "delete";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteBlog(b.id));

    actions.append(editBtn, delBtn);
    item.append(info, actions);
    list.appendChild(item);
  });
}

async function loadBlogs() {
  try {
    const res = await api(API + "/mine");
    if (!res.ok) throw new Error("API error");
    renderList(await res.json());
  } catch (err) {
    list.textContent = "";
    showMessage("Cannot reach the server. Please try again.", false);
  }
}

function startEdit(blog) {
  editingId = blog.id;
  document.getElementById("title").value = blog.title;
  document.getElementById("description").value = blog.description;
  document.getElementById("image").value = blog.image;
  formTitle.textContent = "Edit Blog";
  saveBtn.textContent = "Update Blog";
  cancelBtn.hidden = false;
  showMessage("", true);
  form.scrollIntoView({ behavior: "smooth" });
}

async function deleteBlog(id) {
  if (!confirm("Delete this blog?")) return;
  try {
    const res = await api(API + "/" + id, { method: "DELETE" });
    if (!res.ok) throw new Error();
    if (editingId === id) resetForm();
    loadBlogs();
  } catch (err) {
    showMessage("Could not delete the blog.", false);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    image: document.getElementById("image").value,
  };

  try {
    const res = await api(editingId ? API + "/" + editingId : API, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.details ? data.details.join(". ") : data.error, false);
      return;
    }

    showMessage(editingId ? "Blog updated." : "Blog added.", true);
    resetForm();
    loadBlogs();
  } catch (err) {
    showMessage("Cannot reach the server. Please try again.", false);
  }
});

cancelBtn.addEventListener("click", () => {
  resetForm();
  showMessage("", true);
});

document.getElementById("logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  logout();
});

if (token) {
  try {
    const user = JSON.parse(localStorage.getItem("nextoraUser"));
    document.getElementById("welcome").textContent = user ? "Hi, " + user.name : "";
  } catch (err) {}
  document.addEventListener("DOMContentLoaded", loadBlogs);
}