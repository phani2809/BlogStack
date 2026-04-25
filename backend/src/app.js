const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const fs = require("fs");
const path = require("path");
const { clerkMiddleware } = require("@clerk/express");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const postRoutes = require("./routes/post.routes");
const commentRoutes = require("./routes/comment.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const hasClerkSecretKey = Boolean(process.env.CLERK_SECRET_KEY?.trim());
const hasClerkPublishableKey = Boolean(process.env.CLERK_PUBLISHABLE_KEY?.trim());

if (hasClerkSecretKey && hasClerkPublishableKey) {
  app.use(clerkMiddleware());
} else {
  // eslint-disable-next-line no-console
  console.warn(
    "Clerk middleware disabled. Set both CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY in backend .env to enable Clerk auth endpoints."
  );
}

const uploadsDir = path.resolve(__dirname, "../uploads");
app.use("/uploads", express.static(uploadsDir));

// Backward compatibility in case files were saved from a different cwd setup.
const legacyUploadsDir = path.join(process.cwd(), "uploads");
if (legacyUploadsDir !== uploadsDir && fs.existsSync(legacyUploadsDir)) {
  app.use("/uploads", express.static(legacyUploadsDir));
}

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", app: "BlogStack API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
