# BlogStack Backend

Express + MongoDB REST API for BlogStack.

## Quick Start

1. Install dependencies:
   npm install
2. Copy environment file:
   copy .env.example .env
3. Update .env values (especially MONGO_URI and JWT_SECRET).
4. Run server:
   npm run dev
5. Seed sample data (optional):
   npm run seed

## Clerk Authentication Setup

1. Create a Clerk application.
2. Copy your Clerk secret key into backend .env:
  CLERK_SECRET_KEY=sk_test_...
3. Frontend will send Clerk session tokens to backend /api/auth/clerk/sync.
4. Backend creates/links local user and returns app JWT for protected API routes.

## MongoDB Atlas Setup (Recommended)

1. Create a free cluster in MongoDB Atlas.
2. Create a database user and keep the username/password.
3. In Network Access, allow your deployment IPs (for testing you can use 0.0.0.0/0).
4. Copy the SRV connection string and set it in .env as MONGO_URI.
5. Set MONGO_DB_NAME=blogstack (or your preferred DB name).

Example:
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/blogstack?retryWrites=true&w=majority
MONGO_DB_NAME=blogstack

## Core Features

- JWT authentication + bcrypt password hashing
- Role based access (Admin, Author, Reader)
- Blog CRUD with draft/publish and slug URLs
- Comments with optional nested replies
- Post likes, bookmarks, and author follow
- Search, filtering, and pagination
- Author and Admin analytics endpoints
- Local image uploads via multer to /uploads

## API Summary

- Auth
  - POST /api/auth/register
  - POST /api/auth/login
  - GET /api/auth/me
  - POST /api/auth/clerk/sync
- Users
  - GET /api/users/me
  - PUT /api/users/me
  - GET /api/users/:userId
  - POST /api/users/:userId/follow
  - GET /api/users (Admin)
  - PATCH /api/users/:userId/role (Admin)
  - DELETE /api/users/:userId (Admin)
- Posts
  - GET /api/posts
  - GET /api/posts/trending
  - GET /api/posts/my
  - GET /api/posts/:slug
  - POST /api/posts
  - PUT /api/posts/:postId
  - DELETE /api/posts/:postId
  - PATCH /api/posts/:postId/publish
  - POST /api/posts/:postId/like
  - POST /api/posts/:postId/bookmark
- Comments
  - GET /api/comments/post/:postId
  - POST /api/comments/post/:postId
  - PUT /api/comments/:commentId
  - DELETE /api/comments/:commentId
  - POST /api/comments/:commentId/like
- Analytics
  - GET /api/analytics/author
  - GET /api/analytics/admin

## Notes

- Uploaded images are served from /uploads.
- Keep JWT_SECRET strong in production.
- For production, move uploads to cloud object storage.
- Atlas is recommended for deployment instead of local MongoDB Compass.
- For Clerk mode, configure CLERK_SECRET_KEY in backend and publishable key in frontend.
