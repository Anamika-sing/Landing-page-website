const express = require("express");
const mongoose = require("mongoose");
const Blog = require("./models/Blog");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nextora";

app.use(express.json());

// Allow the website (Live Server on another port) to call this API
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Pass async errors to the error handler
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Only these fields can be set from the request body
function pickFields(body) {
  const data = {};
  ["title", "description", "image", "author"].forEach((key) => {
    if (body && body[key] !== undefined) data[key] = body[key];
  });
  return data;
}

function badId(id) {
  return !mongoose.isValidObjectId(id);
}

// READ all (newest first)
app.get("/api/blogs", wrap(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.status(200).json(blogs);
}));

// READ one
app.get("/api/blogs/:id", wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.status(200).json(blog);
}));

// CREATE (validated by the schema before it is stored)
app.post("/api/blogs", wrap(async (req, res) => {
  const blog = await Blog.create(pickFields(req.body));
  res.status(201).json(blog);
}));

// UPDATE
app.put("/api/blogs/:id", wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ error: "Blog not found" });

  const data = pickFields(req.body);
  blog.title = data.title;
  blog.description = data.description;
  if (data.image !== undefined) blog.image = data.image;
  if (data.author !== undefined) blog.author = data.author;

  await blog.save(); // runs validation
  res.status(200).json(blog);
}));

// DELETE
app.delete("/api/blogs/:id", wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.status(200).json({ message: "Blog deleted", blog });
}));

app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Error handler: validation errors -> 400, bad JSON -> 400
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: "Validation failed", details });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Put 3 starter blogs in an empty database so the blog page is not blank
async function seed() {
  if ((await Blog.countDocuments()) > 0) return;
  await Blog.insertMany([
    { title: "Top Web Design Trends", description: "Discover modern UI trends that improve user experience.", image: "images/blog1.svg" },
    { title: "SEO Tips for Beginners", description: "Learn how SEO helps websites rank higher on Google.", image: "images/blog2.svg" },
    { title: "Why Responsive Design Matters", description: "Create websites that look great on every device.", image: "images/blog3.svg" },
  ]);
  console.log("Database was empty: added 3 starter blogs");
}

mongoose
  .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(async () => {
    console.log("MongoDB connected");
    await seed();
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    console.error("Start MongoDB (or set MONGODB_URI to your Atlas link) and run again.");
    process.exit(1);
  });