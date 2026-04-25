import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { API_ORIGIN } from "../services/api";
import { formatDate, stripHtml, truncate } from "../utils/format";

const resolveImage = (coverImage) => {
  if (!coverImage) return "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80";
  if (coverImage.startsWith("http")) return coverImage;

  const normalized = String(coverImage)
    .replace(/\\/g, "/")
    .replace(/^\.+\//, "")
    .replace(/^\/+/, "");

  return `${API_ORIGIN}/${normalized}`;
};

const BlogCard = ({ post }) => {
  const excerpt = truncate(stripHtml(post.content || ""), 135);

  return (
    <motion.article
      className="card blog-card h-100 border-0"
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      <img src={resolveImage(post.coverImage)} className="card-img-top blog-card-img" alt={post.title} />

      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="badge text-bg-light-emphasis border">{post.category}</span>
          <small className="text-body-secondary">{formatDate(post.createdAt)}</small>
        </div>

        <h5 className="card-title fw-bold">{post.title}</h5>
        <p className="card-text text-body-secondary">{excerpt}</p>

        <div className="d-flex flex-wrap gap-1 mb-3">
          {(post.tags || []).slice(0, 3).map((tag) => (
            <span key={tag} className="badge rounded-pill text-bg-secondary-subtle text-secondary-emphasis">
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-auto d-flex justify-content-between align-items-center">
          <small className="text-body-secondary">By {post.author?.name || "Unknown"}</small>
          <Link className="btn btn-sm btn-primary" to={`/blog/${post.slug}`}>
            Read
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default BlogCard;
