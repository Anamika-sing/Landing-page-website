// Loads blog cards from the Express API. If the API is not running,
// the static cards already in blog.html stay as they are.
const isLocalDev =
  (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
  location.port !== "3000";
const API_BASE = isLocalDev ? "http://localhost:3000" : "";

async function loadBlogs() {
  const grid = document.getElementById("blogGrid");
  if (!grid) return;

  try {
    const res = await fetch(API_BASE + "/api/blogs");
    if (!res.ok) throw new Error("API error");
    const blogs = await res.json();
    if (!blogs.length) return;

    grid.innerHTML = "";
    blogs.forEach((b) => {
      const card = document.createElement("div");
      card.className = "blog-card";

      const img = document.createElement("img");
      img.src = b.image || "images/blog1.svg";
      img.alt = b.title;

      const h3 = document.createElement("h3");
      h3.textContent = b.title;

      const p = document.createElement("p");
      p.textContent = b.description;

      const a = document.createElement("a");
      a.href = "#";
      a.className = "btn1";
      a.textContent = "Read More";

      card.append(img, h3, p, a);
      grid.appendChild(card);
    });
  } catch (err) {
    console.log("Blog API not running, showing static blogs.");
  }
}

document.addEventListener("DOMContentLoaded", loadBlogs);