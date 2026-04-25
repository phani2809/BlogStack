import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import PageLoader from "../components/PageLoader";
import CommentSection from "../components/CommentSection";
import useAuth from "../hooks/useAuth";
import { API_ORIGIN } from "../services/api";
import { getPostBySlug, toggleBookmark, togglePostLike } from "../services/blogService";
import { getCommentsByPost } from "../services/commentService";
import { toggleFollowAuthor } from "../services/userService";
import { formatDate } from "../utils/format";

const imageUrl = (path) => {
  if (!path) return "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1400&q=80";
  if (path.startsWith("http")) return path;

  const normalized = String(path)
    .replace(/\\/g, "/")
    .replace(/^\.+\//, "")
    .replace(/^\/+/, "");

  return `${API_ORIGIN}/${normalized}`;
};

const normalizeAssetUrl = (rawUrl = "") => {
  if (!rawUrl) return rawUrl;

  const url = String(rawUrl).trim().replace(/\\/g, "/");

  if (/^(https?:|data:|blob:)/i.test(url)) {
    return url;
  }

  const cleaned = url.replace(/^\.+\//, "").replace(/^\/+/, "");
  if (cleaned.startsWith("uploads/")) {
    return `${API_ORIGIN}/${cleaned}`;
  }

  return url;
};

const normalizePostContent = (content = "") =>
  String(content).replace(/(<img\b[^>]*\bsrc=["'])([^"']+)(["'])/gi, (_, start, src, end) => {
    return `${start}${normalizeAssetUrl(src)}${end}`;
  });

const BlogDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPost = async () => {
    try {
      setLoading(true);
      const response = await getPostBySlug(slug);
      setPost(response.post);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load post");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (postId) => {
    try {
      const response = await getCommentsByPost(postId);
      setComments(response.comments || []);
    } catch {
      setComments([]);
    }
  };

  useEffect(() => {
    loadPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (post?._id) {
      loadComments(post._id);
    }
  }, [post?._id]);

  const handleLikePost = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to like posts");
      return;
    }

    try {
      await togglePostLike(post._id);
      await loadPost();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to like post");
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to bookmark posts");
      return;
    }

    try {
      const response = await toggleBookmark(post._id);
      toast.success(response.message || "Bookmark updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to bookmark post");
    }
  };

  const handleFollowAuthor = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to follow authors");
      return;
    }

    if (!post?.author?._id || post.author._id === user?._id) {
      return;
    }

    try {
      const response = await toggleFollowAuthor(post.author._id);
      toast.success(response.message || "Updated follow state");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to follow author");
    }
  };

  if (loading) {
    return <PageLoader text="Loading article..." />;
  }

  if (!post) {
    return null;
  }

  const contentHtml = normalizePostContent(post.content);

  return (
    <PageTransition>
      <article className="container py-4 py-lg-5">
        <div className="detail-hero mb-4">
          <img src={imageUrl(post.coverImage)} alt={post.title} className="detail-cover rounded-4 shadow-sm" />
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span className="badge text-bg-primary-subtle text-primary-emphasis">{post.category}</span>
          <span className="badge text-bg-light border text-body-secondary">{post.status}</span>
          <small className="text-body-secondary">{formatDate(post.createdAt)}</small>
        </div>

        <h1 className="display-6 fw-bold mb-3">{post.title}</h1>

        <div className="d-flex flex-wrap justify-content-between gap-3 align-items-center mb-4">
          <div>
            <p className="mb-0 fw-semibold">{post.author?.name}</p>
            <small className="text-body-secondary">{post.author?.role}</small>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleLikePost}>
              Like ({post.likes?.length || post.likesCount || 0})
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleBookmark}>
              Bookmark
            </button>
            {user?._id !== post.author?._id && (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleFollowAuthor}>
                Follow Author
              </button>
            )}
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-4">
          {(post.tags || []).map((tag) => (
            <span key={tag} className="badge rounded-pill text-bg-secondary-subtle text-secondary-emphasis">
              #{tag}
            </span>
          ))}
        </div>

        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        <div className="d-flex gap-4 mt-4 text-body-secondary small">
          <span>{post.views || 0} views</span>
          <span>{post.commentsCount || 0} comments</span>
          <span>{post.likes?.length || post.likesCount || 0} likes</span>
        </div>

        <CommentSection postId={post._id} comments={comments} onRefresh={() => loadComments(post._id)} />
      </article>
    </PageTransition>
  );
};

export default BlogDetailPage;
