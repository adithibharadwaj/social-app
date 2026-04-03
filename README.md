# 🌐 SocialPlanet — Mini Social Post App

A full-stack social feed application inspired by TaskPlanet, built with React.js, Node.js/Express, and MongoDB.

## ✨ Features

- 🔐 **Auth** — Signup & Login with JWT (stored in localStorage)
- 📝 **Create Posts** — Text, image (via Cloudinary), or both
- 📰 **Public Feed** — All posts visible to everyone, newest first
- ❤️ **Like / Unlike** — Toggle likes with instant UI update; saves username
- 💬 **Comments** — Add/delete comments; shows author usernames
- 🔍 **Search** — Filter feed by username or content
- 📊 **Sort Tabs** — All Post / For You / Most Liked / Most Commented
- 🗑️ **Delete** — Authors can delete their own posts and comments
- 📄 **Pagination** — Load more posts on demand
- 📱 **Responsive** — Mobile-first design matching TaskPlanet UI

---

## 📁 Project Structure

```
social-app/
├── backend/
│   ├── config/
│   │   └── cloudinary.js      # Cloudinary + Multer setup
│   ├── middleware/
│   │   └── auth.js            # JWT protect middleware
│   ├── models/
│   │   ├── User.js            # User schema (collection 1)
│   │   └── Post.js            # Post schema (collection 2)
│   ├── routes/
│   │   ├── auth.js            # /api/auth (signup, login, me)
│   │   └── posts.js           # /api/posts (CRUD, like, comment)
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── index.js        # Axios instance + all API calls
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state
    │   ├── components/
    │   │   ├── PostCard.js     # Post display + like/comment
    │   │   └── CreatePostCard.js # Post creation form
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Signup.js
    │   │   └── Feed.js         # Main social feed
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── .env.example
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)
- Cloudinary account (free tier)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/social-app.git
cd social-app
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Cloudinary credentials
npm run dev
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm start
```

The app runs at `http://localhost:3000`

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random string for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry e.g. `7d` |
| `PORT` | Server port (default 5000) |
| `CLOUDINARY_CLOUD_NAME` | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |
| `CLIENT_URL` | Frontend URL for CORS |

### Frontend (`frontend/.env`)
| Variable | Description |
|---|---|
| `REACT_APP_API_URL` | Backend API base URL |

---

## 🌍 Deployment

### Database — MongoDB Atlas
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free cluster
2. Create database user → Whitelist IP `0.0.0.0/0`
3. Click **Connect** → Copy connection string into `MONGO_URI`

### Image Storage — Cloudinary
1. Go to [cloudinary.com](https://cloudinary.com) → Sign up free
2. Dashboard → Copy **Cloud name**, **API Key**, **API Secret**

### Backend — Render
1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repo → Set **Root Directory** to `backend`
3. **Build Command:** `npm install`
4. **Start Command:** `node server.js`
5. Add all environment variables from `backend/.env`
6. Deploy → Copy the `https://your-app.onrender.com` URL

### Frontend — Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → Import repo
2. Set **Root Directory** to `frontend`
3. Add environment variable: `REACT_APP_API_URL=https://your-app.onrender.com/api`
4. Deploy → Your app is live!

> ⚠️ After deploying frontend, update `CLIENT_URL` in Render backend env to your Vercel URL.

---

## 📡 API Reference

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user |

### Posts
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/posts?page=1&limit=10` | No | Get paginated feed |
| POST | `/api/posts` | Yes | Create post (multipart) |
| DELETE | `/api/posts/:id` | Yes | Delete own post |
| POST | `/api/posts/:id/like` | Yes | Toggle like |
| POST | `/api/posts/:id/comment` | Yes | Add comment |
| DELETE | `/api/posts/:id/comment/:cid` | Yes | Delete comment |

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 18, React Router v6 |
| UI Library | Material UI (MUI) v5 |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Image Storage | Cloudinary |
| File Upload | Multer + multer-storage-cloudinary |
| Deployment | Vercel (FE) + Render (BE) + MongoDB Atlas |
