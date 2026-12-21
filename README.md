# Nextora

Responsive multi-page website (HTML, CSS, JavaScript) plus a **REST API built with Express** (Task 02).

## Project structure

```
nextora/
├── index.html, about.html, ... (website pages)
├── style.css, script.js, blog.js
├── images/
└── server/            <- Task 02: REST API with Express
    ├── server.js
    └── package.json
```

## Run the website

Open `index.html` with VS Code Live Server.

## Run the API (Task 02)

```bash
cd server
npm install
npm start
```

API runs at `http://localhost:3000`. The blog page (`blog.html`) loads its cards from this API when it is running, and falls back to the built-in static cards when it is not.

## Endpoints (resource: blogs)

| Method | URL | Description | Success | Errors |
|--------|-----|-------------|---------|--------|
| GET | /api/blogs | List all blogs | 200 | - |
| GET | /api/blogs/:id | Get one blog | 200 | 404 if missing |
| POST | /api/blogs | Create a blog | 201 | 400 if invalid |
| PUT | /api/blogs/:id | Update a blog | 200 | 404 missing, 400 invalid |
| DELETE | /api/blogs/:id | Delete a blog | 200 | 404 if missing |

JSON body for POST and PUT:

```json
{ "title": "New Post", "description": "Short summary", "image": "images/blog1.svg" }
```

`image` is optional.

## Try it with curl

```bash
curl http://localhost:3000/api/blogs
curl -X POST http://localhost:3000/api/blogs -H "Content-Type: application/json" -d '{"title":"New Post","description":"Short summary"}'
curl -X PUT http://localhost:3000/api/blogs/1 -H "Content-Type: application/json" -d '{"title":"Updated","description":"Updated text"}'
curl -X DELETE http://localhost:3000/api/blogs/2
curl -i http://localhost:3000/api/blogs/999   # 404
```

## Decisions I made

- In-memory array instead of a database, to keep Task 02 simple (data resets on restart).
- Resource is `blogs` so the API is actually used by the blog page.
- PUT replaces title and description, so both are required.
- Missing records return 404, invalid input 400, create returns 201; errors are JSON.
- CORS headers are added so the site on Live Server can call the API on port 3000.