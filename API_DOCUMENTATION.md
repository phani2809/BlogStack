# Blogstack API Documentation

Base URL:
- http://localhost:5000/api

Authentication:
- Use Bearer token in Authorization header for protected routes.
- For Clerk sync endpoint, send Bearer <clerk_session_token>.

## Auth APIs

### POST /auth/register
Request:
{
  "name": "Jane",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "Author"
}
Response:
- token
- user object

### POST /auth/login
Request:
{
  "email": "jane@example.com",
  "password": "secret123"
}
Response:
- token
- user object

### GET /auth/me
Protected.
Returns current user profile.

### POST /auth/clerk/sync
Protected by Clerk token.
Creates/links local app user from Clerk session and returns app JWT.
Request:
{
  "role": "Reader",
  "name": "Optional Name",
  "email": "optional@email.com"
}
Response:
- token
- user object

## User APIs

### GET /users/me
Protected.
Returns current user + bookmarks.

### PUT /users/me
Protected.
Multipart form data:
- name (optional)
- bio (optional)
- profileImage (optional image)

### GET /users/:userId
Public profile by user id.

### POST /users/:userId/follow
Protected.
Toggle follow/unfollow author/admin.

### GET /users
Admin only.
Returns all users.

### PATCH /users/:userId/role
Admin only.
Request:
{
  "role": "Author"
}

### DELETE /users/:userId
Admin only.
Deletes user.

## Blog APIs

### GET /posts
Public listing with query params:
- page
- limit
- search
- category
- tags (comma separated)
- sort (latest | popular | liked)
- status (draft | published, admin/author only)
- author (author id, admin/author only)

### GET /posts/trending
Returns top trending published posts.

### GET /posts/my
Protected (Author/Admin).
Returns own posts.

### GET /posts/:slug
Public for published posts.
Draft visible only to owner/admin.
Increments views.

### POST /posts
Protected (Author/Admin).
Multipart form data:
- title
- content (HTML from React Quill)
- category
- tags
- status (draft | published)
- coverImage (optional image)

### PUT /posts/:postId
Protected (owner/Admin).
Multipart form data (same as create).

### DELETE /posts/:postId
Protected (owner/Admin).

### PATCH /posts/:postId/publish
Protected (owner/Admin).
Sets post status to published.

### POST /posts/:postId/like
Protected.
Toggle like.

### POST /posts/:postId/bookmark
Protected.
Toggle bookmark.

## Comment APIs

### GET /comments/post/:postId
Returns nested comments for a post.

### POST /comments/post/:postId
Protected.
Request:
{
  "content": "Nice post!",
  "parent": "optionalParentCommentId"
}

### PUT /comments/:commentId
Protected (owner/Admin).
Request:
{
  "content": "Updated comment"
}

### DELETE /comments/:commentId
Protected (owner/Admin).
Deletes comment and direct/child reply chain.

### POST /comments/:commentId/like
Protected.
Toggle comment like.

## Analytics APIs

### GET /analytics/author
Protected (Author/Admin).
Returns:
- totals (views, likes, comments)
- postCount
- statusBreakdown
- monthlyData
- topPosts

### GET /analytics/admin
Protected (Admin).
Returns:
- usersCount
- postsCount
- commentsCount
- postsByStatus
- roleStats

## Error Format

Validation or runtime errors return:
{
  "message": "Error description",
  "errors": []
}
