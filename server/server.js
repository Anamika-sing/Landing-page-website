const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Blog = require("./models/Blog");
const User = require("./models/User");
const { signToken, requireAuth } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nextora";

app.use(express.json());

// CORS: lets the site on Live Server (another port) call this API while developing
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

function pickFields(body) {
  const data = {};
  ["title", "description", "image"].forEach((key) => {
    if (body && body[key] !== undefined) data[key] = body[key];
  });
  return data;
}

const badId = (id) => !mongoose.isValidObjectId(id);

/* ---------------- AUTH ---------------- */

function validateSignup({ name, email, password }) {
  const errors = [];
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 50)
    errors.push("Name must be 2-50 characters");
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim()))
    errors.push("Enter a valid email");
  if (typeof password !== "string" || password.length < 8 || password.length > 72)
    errors.push("Password must be 8-72 characters");
  return errors;
}

app.post("/api/auth/signup", wrap(async (req, res) => {
  const errors = validateSignup(req.body || {});
  if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });

  const email = req.body.email.trim().toLowerCase();
  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await User.create({ name: req.body.name, email, passwordHash });
  res.status(201).json({ token: signToken(user), user });
}));

app.post("/api/auth/login", wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  // Same message for unknown email and wrong password
  if (!ok) return res.status(401).json({ error: "Invalid email or password" });

  res.status(200).json({ token: signToken(user), user });
}));

app.get("/api/auth/me", requireAuth, wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: "Login required" });
  res.status(200).json(user);
}));

/* ---------------- BLOGS ---------------- */

// Public: all blogs (used by the public blog page)
app.get("/api/blogs", wrap(async (req, res) => {
  res.status(200).json(await Blog.find().sort({ createdAt: -1 }));
}));

// Private: only the signed-in user's blogs (must be above "/:id")
app.get("/api/blogs/mine", requireAuth, wrap(async (req, res) => {
  res.status(200).json(await Blog.find({ owner: req.userId }).sort({ createdAt: -1 }));
}));

app.get("/api/blogs/:id", wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.status(200).json(blog);
}));

app.post("/api/blogs", requireAuth, wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: "Login required" });

  const blog = await Blog.create({
    ...pickFields(req.body),
    owner: user._id,
    author: user.name,
  });
  res.status(201).json(blog);
}));

// Update and delete look up the blog by id AND owner, so other users' blogs return 404
app.put("/api/blogs/:id", requireAuth, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findOne({ _id: req.params.id, owner: req.userId });
  if (!blog) return res.status(404).json({ error: "Blog not found" });

  const data = pickFields(req.body);
  blog.title = data.title;
  blog.description = data.description;
  if (data.image !== undefined) blog.image = data.image;

  await blog.save();
  res.status(200).json(blog);
}));

app.delete("/api/blogs/:id", requireAuth, wrap(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ error: "Invalid blog id" });
  const blog = await Blog.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.status(200).json({ message: "Blog deleted", blog });
}));

app.use("/api", (req, res) => res.status(404).json({ error: "Route not found" }));

/* ---------------- WEBSITE (one public URL for site + API) ---------------- */

// Never serve the server source code (path is decoded and cleaned first,
// so tricks like /%73erver or /images/../server do not get through)
app.use((req, res, next) => {
  let clean;
  try {
    clean = path.posix.normalize(decodeURIComponent(req.path));
  } catch (err) {
    return res.status(400).send("Bad request");
  }
  if (/^\/+server(\/|$)/i.test(clean)) return res.status(404).send("Not found");
  next();
});
app.use(express.static(path.join(__dirname, "..")));

app.use((req, res) => res.status(404).send("Page not found"));

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: "Validation failed", details });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

function start() {
  mongoose
    .connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error("Could not connect to MongoDB:", err.message);
      console.error("Start MongoDB (or set MONGODB_URI to your Atlas link) and run again.");
      process.exit(1);
    });
}

if (require.main === module) start();

module.exports = app;