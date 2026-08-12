# Task 2 — Social Network Platform (MERN Stack)

A full-fledged social networking platform with user profiles, posts, comments,
likes, friend requests, real-time updates (Socket.io), notifications, privacy
settings, and multimedia content sharing.

## Tech Stack
- **Frontend:** React (Vite), React Router, Axios, Socket.io-client
- **Backend:** Node.js, Express, Socket.io, JWT auth, Multer (file uploads)
- **Database:** MongoDB (Mongoose)

## Folder Structure
```
Task2_SocialNetworkPlatform/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/           # JWT auth guard, file upload
│   ├── models/                # User, Post, FriendRequest, Notification
│   ├── routes/
│   ├── socket/index.js        # Socket.io real-time layer
│   ├── uploads/                # uploaded media files
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/api.js
    │   ├── components/
    │   ├── context/           # AuthContext, SocketContext
    │   ├── pages/              # Login, Register, Feed, Profile, Notifications
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Features
- **Auth:** register/login with JWT, hashed passwords (bcrypt)
- **Profiles:** bio, avatar, cover photo, friends list, privacy setting (public / friends / private)
- **Posts:** text + image/video upload, visibility control (public / friends / only me)
- **Interactions:** like/unlike, comment, delete own posts
- **Friend requests:** send, accept, decline, remove friend
- **Notifications:** likes, comments, friend requests, friend accepts — pushed live via WebSockets
- **Real-time updates:** new posts, likes and comments appear instantly for all connected clients via Socket.io

## How to Run Locally

### 1. Backend
```bash
cd backend
cp .env.example .env      # fill in MongoDB URI and a strong JWT_SECRET
npm install
npm run dev                 # starts on http://localhost:5001
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                  # starts on http://localhost:5174
```

Open two browser windows (or one normal + one incognito) with two different
accounts to see the real-time features (live posts, likes, comments,
notifications) in action.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get logged-in user |
| GET | /api/users/:id | Get a user's profile (privacy-aware) |
| PUT | /api/users/me | Update own profile |
| GET | /api/users/search?query= | Search users |
| GET | /api/posts/feed | Get news feed |
| GET | /api/posts/user/:userId | Get a user's posts |
| POST | /api/posts | Create a post |
| POST | /api/posts/upload | Upload media (multipart/form-data) |
| PUT | /api/posts/:id/like | Toggle like |
| POST | /api/posts/:id/comment | Add comment |
| DELETE | /api/posts/:id | Delete own post |
| GET | /api/friends | Get friends list |
| GET | /api/friends/requests | Get pending friend requests |
| POST | /api/friends/request/:userId | Send friend request |
| PUT | /api/friends/respond/:requestId | Accept/decline request |
| DELETE | /api/friends/:userId | Remove a friend |
| GET | /api/notifications | Get notifications |
| PUT | /api/notifications/:id/read | Mark one as read |
| PUT | /api/notifications/read-all | Mark all as read |

## Build Verification
- Backend: all files passed `node --check` (no syntax errors); server was
  test-started and confirmed listening with no errors.
- Frontend: `npm run build` completed successfully with zero errors.

### Default starter feed

When the MongoDB database has no posts, the backend automatically creates a small public starter feed with demo users and sample posts. This only runs when the posts collection is empty, so it does not overwrite existing project data.

Demo users are created with email addresses ending in `@socialhub.local` and the password `DemoUser123!`. They are intended only for local/demo presentation.
