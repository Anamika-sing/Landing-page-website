# Nextora

Website (HTML, CSS, JavaScript) with a full-stack app: users **sign up and log in**, and manage **their own blogs** stored in **MongoDB**. Built with Express and Mongoose.

**Live URL:** `https://landing-page-website-brqa.onrender.com/`

> The free hosting goes to sleep when nobody visits for a while. The first load can take about a minute.

## What it does

- **Sign up / Login** with email and password. Passwords are hashed with bcrypt and only the hash is stored.
- After login the server gives a signed token (JWT). The browser sends it with every request that changes data.
- **My Blogs** (`admin.html`): add, edit and delete blogs. Each user sees and changes **only their own blogs**.
- **Blog page** (`blog.html`): public page that lists published blogs.
- Input is validated in the browser form and again in the API (Mongoose schema) before anything is stored.

## Project structure

```
Landing-page-website/
├── README.md
├── index.html, about.html, blog.html, ... (website pages)
├── login.html, signup.html, auth.js, auth.css
├── admin.html, admin.js, admin.css      <- My Blogs (login required)
├── blog.js                              <- public blog page
├── images/
└── server/
    ├── server.js                        <- Express API + serves the website
    ├── models/User.js, models/Blog.js   <- Mongoose schemas
    ├── middleware/auth.js               <- checks the login token
    └── package.json
```

## Run it on your computer

You need Node.js and a MongoDB database (local MongoDB or a free MongoDB Atlas link).

```bash
cd server
npm install
export MONGODB_URI="your-mongodb-connection-string"   # Windows CMD: set MONGODB_URI=...
npm start
```

Open `http://localhost:3000`. The server serves the website and the API on the same address.

Optional: set `JWT_SECRET` to your own long random text (a default is used only when not in production).

## Deploy on Render (free)

1. Push this repo to a **public** GitHub repository.
2. On [render.com](https://render.com) click **New > Web Service** and connect the repo.
3. Use these settings:
   - **Root Directory:** leave empty
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && npm start`
   - **Instance type:** Free
4. Add these **Environment Variables**:
   - `MONGODB_URI` = your MongoDB Atlas connection string (database name `nextora`)
   - `JWT_SECRET` = a long random text
   - `NODE_ENV` = `production`
5. In MongoDB Atlas, under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Render can connect.
6. Deploy, then open the `onrender.com` link.

Secrets are never stored in the code or the repo. They only live in environment variables.

## API

| Method | URL | Login needed | Description |
|--------|-----|--------------|-------------|
| POST | /api/auth/signup | no | Create account, returns token |
| POST | /api/auth/login | no | Log in, returns token |
| GET | /api/auth/me | yes | Current user |
| GET | /api/blogs | no | All blogs (public page) |
| GET | /api/blogs/mine | yes | Only my blogs |
| GET | /api/blogs/:id | no | One blog |
| POST | /api/blogs | yes | Create a blog (owner = me) |
| PUT | /api/blogs/:id | yes | Update my blog |
| DELETE | /api/blogs/:id | yes | Delete my blog |

Status codes: `200` ok, `201` created, `400` invalid input, `401` not logged in or wrong password, `404` not found (also used when a blog belongs to someone else), `409` email already used.

## Schemas

**User:** name (2-50), email (unique, valid), passwordHash (bcrypt).
**Blog:** title (3-100), description (10-300), image, author, owner (the user who created it).

## Decisions I made

- **bcryptjs** instead of bcrypt, because it needs no native build and installs easily on Windows and on Render.
- **JWT in localStorage** to keep the frontend simple. A cookie-based session would be safer against XSS, but needs more setup.
- Every change to a blog looks it up by **id and owner**, so another user's blog just returns 404.
- Login gives the same message for a wrong email and a wrong password, so nobody can find out which emails have accounts.
- One Express server serves both the website and the API, so there is a single public URL and no CORS problems in production.
- The public blog page shows all blogs, while My Blogs is private to each user.