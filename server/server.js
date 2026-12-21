const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Allow the website (Live Server on another port) to call this API
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// In-memory data for one resource: blogs
let blogs = [
  { id: 1, title: "Top Web Design Trends", description: "Discover modern UI trends that improve user experience.", image: "images/blog1.svg" },
  { id: 2, title: "SEO Tips for Beginners", description: "Learn how SEO helps websites rank higher on Google.", image: "images/blog2.svg" },
  { id: 3, title: "Why Responsive Design Matters", description: "Create websites that look great on every device.", image: "images/blog3.svg" },
];
let nextId = 4;

function validate(body) {
  if (!body || typeof body.title !== "string" || !body.title.trim())
    return "title is required and must be a non-empty string";
  if (typeof body.description !== "string" || !body.description.trim())
    return "description is required and must be a non-empty string";
  if (body.image !== undefined && typeof body.image !== "string")
    return "image must be a string";
  return null;
}

app.get("/api/blogs", (req, res) => res.status(200).json(blogs));
app.get("/", (req, res) => {
  res.json({ message: "Nextora API is running", blogs: "/api/blogs" });
});

app.get("/api/blogs/:id", (req, res) => {
  const blog = blogs.find((b) => b.id === Number(req.params.id));
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.status(200).json(blog);
});

app.post("/api/blogs", (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const blog = {
    id: nextId++,
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    image: req.body.image || "images/blog1.svg",
  };
  blogs.push(blog);
  res.status(201).json(blog);
});

app.put("/api/blogs/:id", (req, res) => {
  const blog = blogs.find((b) => b.id === Number(req.params.id));
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  blog.title = req.body.title.trim();
  blog.description = req.body.description.trim();
  if (req.body.image) blog.image = req.body.image;
  res.status(200).json(blog);
});

app.delete("/api/blogs/:id", (req, res) => {
  const index = blogs.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Blog not found" });
  const [removed] = blogs.splice(index, 1);
  res.status(200).json({ message: "Blog deleted", blog: removed });
});

app.use((req, res) => res.status(404).json({ error: "Route not found" }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Invalid JSON body" });
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));