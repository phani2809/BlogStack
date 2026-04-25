# Blogstack

Full-stack blog application built with React + Bootstrap (frontend), Express + MongoDB (backend), JWT auth, and local image uploads.

## Tech Stack

- Frontend: React (Vite), Bootstrap, Framer Motion, React Quill, Chart.js
- Backend: Node.js, Express.js, MongoDB + Mongoose
- Authentication: JWT + bcryptjs
- Uploads: Multer (local uploads folder)

## Project Structure

- backend
  - src
    - config
    - controllers
    - middleware
    - models
    - routes
    - utils
  - scripts
  - uploads
- frontend
  - src
    - components
    - pages
    - services
    - context
    - hooks
    - utils

## Step 1: Backend Setup

1. Open terminal in backend folder.
2. Install dependencies:
   npm install
3. Create environment file:
   copy .env.example .env
4. Update .env with your MongoDB URI and JWT secret.
5. Run backend server:
   npm run dev
6. Optional: Seed dummy data:
   npm run seed

### Atlas-first configuration (recommended for deployment)

- Use MongoDB Atlas SRV URI in backend .env:
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/blogstack?retryWrites=true&w=majority
- Set database name:
   MONGO_DB_NAME=blogstack
- In Atlas, allow your server IP in Network Access and create a DB user.

Backend runs at http://localhost:5000.

## Step 2: Frontend Setup

1. Open terminal in frontend folder.
2. Install dependencies:
   npm install
3. Create environment file:
   copy .env.example .env
4. Confirm API URL in .env:
   VITE_API_URL=http://localhost:5000/api
5. Add Clerk publishable key in .env:
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
6. Run frontend:
   npm run dev

Frontend runs at http://localhost:5173.

## Step 3: Connect and Verify

1. Make sure backend is running first.
2. Start frontend in a second terminal.
3. Configure Clerk secret key in backend .env:
   CLERK_SECRET_KEY=sk_test_...
4. Sign up and sign in through Clerk screens.
5. Backend automatically syncs Clerk session to app user via /api/auth/clerk/sync.
6. Verify key flows:
   - Login and protected routes
   - Create/Edit/Delete posts (Author/Admin)
   - Draft and Publish
   - Post likes and bookmarks
   - Follow author
   - Comment add/edit/delete/like
   - Search, category filter, pagination
   - Author analytics dashboard charts
   - Admin dashboard user and post management

## Dummy Data (Seeded Accounts)

Run npm run seed in backend. Then login with:

- Admin
  - email: admin@blogstack.dev
  - password: admin123
- Author
  - email: author@blogstack.dev
  - password: author123
- Reader
  - email: reader@blogstack.dev
  - password: reader123

Seeded data includes published posts, one draft post, likes, bookmarks, follows, and comments.

## Scripts

Backend:
- npm run dev
- npm run start
- npm run seed

Frontend:
- npm run dev
- npm run build
- npm run preview

## API Documentation

Detailed API docs are available in API_DOCUMENTATION.md.

## Notes

- Images are saved locally under backend/uploads.
- For production, use cloud storage and hardened CORS/security settings.
- Frontend build currently produces a large bundle because charts/editor are included globally; this is acceptable for student-level scope and can be optimized with route-level lazy loading.
- Authentication UI now uses Clerk (login/signup), while backend continues issuing app JWT for API authorization.
