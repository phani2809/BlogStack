require("dotenv").config();
const connectDB = require("../src/config/db");
const User = require("../src/models/User");
const Post = require("../src/models/Post");
const Comment = require("../src/models/Comment");
const { generateUniqueSlug } = require("../src/utils/slug");
const { ROLES } = require("../src/config/constants");

const seed = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Post.deleteMany({}), Comment.deleteMany({})]);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@blogstack.dev",
    password: "admin123",
    role: ROLES.ADMIN,
    bio: "Platform administrator",
  });

  const author = await User.create({
    name: "Ava Writer",
    email: "author@blogstack.dev",
    password: "author123",
    role: ROLES.AUTHOR,
    bio: "Writes about product, design and engineering.",
  });

  const reader = await User.create({
    name: "Rian Reader",
    email: "reader@blogstack.dev",
    password: "reader123",
    role: ROLES.READER,
    bio: "Loves reading tech blogs.",
  });

  reader.following.push(author._id);
  author.followers.push(reader._id);
  await Promise.all([reader.save(), author.save()]);

  const post1 = await Post.create({
    title: "Building Better Habits as a Developer",
    slug: await generateUniqueSlug(Post, "Building Better Habits as a Developer"),
    content:
      "<p>Strong habits compound over time. Start with small, repeatable actions and track your consistency.</p><p>Use weekly reflection to identify what to improve.</p>",
    author: author._id,
    category: "Productivity",
    tags: ["habits", "developer", "career"],
    status: "published",
    publishedAt: new Date(),
    views: 54,
    likes: [reader._id],
    commentsCount: 1,
  });

  const post2 = await Post.create({
    title: "React Performance Tips for Students",
    slug: await generateUniqueSlug(Post, "React Performance Tips for Students"),
    content:
      "<p>Learn to optimize rendering by using memoization and component splitting. Measure before optimizing.</p>",
    author: author._id,
    category: "Frontend",
    tags: ["react", "performance", "javascript"],
    status: "published",
    publishedAt: new Date(),
    views: 83,
    likes: [admin._id, reader._id],
    commentsCount: 2,
  });

  const draft = await Post.create({
    title: "Draft: Notes on API Security",
    slug: await generateUniqueSlug(Post, "Draft: Notes on API Security"),
    content: "<p>This draft covers authentication, authorization, and secure defaults.</p>",
    author: author._id,
    category: "Backend",
    tags: ["security", "api", "node"],
    status: "draft",
  });

  const comment1 = await Comment.create({
    post: post1._id,
    user: reader._id,
    content: "Great post! The weekly reflection idea is very practical.",
    likes: [author._id],
  });

  await Comment.create({
    post: post2._id,
    user: reader._id,
    content: "Can you add examples for memoization?",
  });

  await Comment.create({
    post: post2._id,
    user: author._id,
    parent: comment1._id,
    content: "Thanks! I will publish a follow-up with examples.",
  });

  reader.bookmarks.push(post1._id, post2._id);
  await reader.save();

  // eslint-disable-next-line no-console
  console.log("Seed complete");
  // eslint-disable-next-line no-console
  console.log("Admin: admin@blogstack.dev / admin123");
  // eslint-disable-next-line no-console
  console.log("Author: author@blogstack.dev / author123");
  // eslint-disable-next-line no-console
  console.log("Reader: reader@blogstack.dev / reader123");
  // eslint-disable-next-line no-console
  console.log("Posts created:", [post1.title, post2.title, draft.title].join(" | "));

  process.exit(0);
};

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", error.message);
  process.exit(1);
});
