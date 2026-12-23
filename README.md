# Nextora

Responsive multi-page website (HTML, CSS, JavaScript) with a **REST API built with Express** (Task 02) that stores data in a **MongoDB database** (Task 03).

## Project structure

```
Landing-page-website/
├── README.md
├── index.html, about.html, blog.html, ... (website pages)
├── admin.html, admin.js, admin.css   <- add / edit / delete blogs
├── blog.js                           <- blog page reads blogs from the API
├── style.css, script.js
├── images/
└── server/
    ├── server.js                     <- Express API
    ├── models/Blog.js                <- Mongoose schema
    └── package.json
```

## What you need

- Node.js
- MongoDB running locally (default `mongodb://127.0.0.1:27017/nextora`), or a MongoDB Atlas link

## Run the API

```bash
cd server
npm install
npm start
```

You should see `MongoDB connected` and `API running on http://localhost:3000`.

To use Atlas or another database, set the link before starting:

```bash
# Windows (CMD)
set MONGODB_URI=your-connection-string
# Mac / Linux / Git Bash
export MONGODB_URI=your-connection-string
```

On first start an empty database gets 3 starter blogs.

## Run the website

Open `blog.html` or `admin.html` with VS Code Live Server (the API must be running).

- `blog.html` shows the blogs from the database.
- `admin.html` lets you add, edit and delete blogs.
- Data stays after the server restarts, because it lives in MongoDB.

## Schema (Blog)

| Field | Type | Rules |
|-------|------|-------|
| title | String | required, 3-100 characters |
| description | String | required, 10-300 characters |
| image | String | optional, must start with `images/` or `http(s)://`, default `images/blog1.svg` |
| author | String | optional, max 50 characters, default `Nextora Team` |
| createdAt, updatedAt | Date | added automatically |

## Endpoints

| Method | URL | Description | Success | Errors |
|--------|-----|-------------|---------|--------|
| GET | /api/blogs | List all blogs | 200 | - |
| GET | /api/blogs/:id | Get one blog | 200 | 404 missing, 400 bad id |
| POST | /api/blogs | Create a blog | 201 | 400 validation failed |
| PUT | /api/blogs/:id | Update a blog | 200 | 404 missing, 400 invalid |
| DELETE | /api/blogs/:id | Delete a blog | 200 | 404 missing, 400 bad id |

## Try it with curl

```bash
curl http://localhost:3000/api/blogs
curl -X POST http://localhost:3000/api/blogs -H "Content-Type: application/json" -d '{"title":"New Post","description":"A short summary of the post"}'
curl -X POST http://localhost:3000/api/blogs -H "Content-Type: application/json" -d '{"title":"A"}'   # 400 with error details
```

## Decisions I made

- MongoDB with Mongoose, because it matches the MERN stack I am learning and I can define a schema with rules.
- Validation happens twice: in the browser form (required, min/max length) and in the API through the Mongoose schema, so bad data never reaches the database.
- The API only accepts the fields in the schema (`title`, `description`, `image`, `author`), everything else is ignored.
- Image is chosen from the project's images instead of free upload, to keep the app small.
- Missing records return 404, invalid input or invalid id returns 400, create returns 201, and errors are always JSON.