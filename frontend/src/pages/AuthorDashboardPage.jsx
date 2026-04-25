import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import PageTransition from "../components/PageTransition";
import PageLoader from "../components/PageLoader";
import RichTextEditor from "../components/RichTextEditor";
import {
  createPost,
  deletePost,
  getMyPosts,
  publishPost,
  updatePost,
} from "../services/blogService";
import { getAuthorAnalytics } from "../services/analyticsService";
import { formatDate } from "../utils/format";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

const initialPostForm = {
  title: "",
  category: "",
  tags: "",
  status: "draft",
  content: "",
  coverImage: null,
};

const AuthorDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingPostId, setEditingPostId] = useState("");
  const [form, setForm] = useState(initialPostForm);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [analyticsResponse, postsResponse] = await Promise.all([
        getAuthorAnalytics(),
        getMyPosts(),
      ]);

      setAnalytics(analyticsResponse);
      setPosts(postsResponse.posts || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const monthlyChartData = useMemo(() => {
    const monthly = analytics?.monthlyData || [];
    return {
      labels: monthly.map((item) => `${item._id.month}/${item._id.year}`),
      datasets: [
        {
          label: "Posts per month",
          data: monthly.map((item) => item.count),
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13, 110, 253, 0.2)",
          tension: 0.35,
        },
      ],
    };
  }, [analytics]);

  const engagementChartData = useMemo(() => {
    const totals = analytics?.totals || { views: 0, likes: 0, comments: 0 };
    return {
      labels: ["Views", "Likes", "Comments"],
      datasets: [
        {
          label: "Engagement",
          data: [totals.views, totals.likes, totals.comments],
          backgroundColor: ["#0d6efd", "#198754", "#dc3545"],
        },
      ],
    };
  }, [analytics]);

  const resetForm = () => {
    setForm(initialPostForm);
    setEditingPostId("");
  };

  const onSubmitPost = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      const payload = new FormData();
      payload.append("title", form.title);
      payload.append("category", form.category);
      payload.append("tags", form.tags);
      payload.append("status", form.status);
      payload.append("content", form.content);
      if (form.coverImage) payload.append("coverImage", form.coverImage);

      if (editingPostId) {
        await updatePost(editingPostId, payload);
        toast.success("Post updated");
      } else {
        await createPost(payload);
        toast.success("Post created");
      }

      resetForm();
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  const onEditPost = (post) => {
    setEditingPostId(post._id);
    setForm({
      title: post.title,
      category: post.category,
      tags: (post.tags || []).join(","),
      status: post.status,
      content: post.content,
      coverImage: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDeletePost = async (postId) => {
    if (!window.confirm("Delete this post permanently?")) return;

    try {
      await deletePost(postId);
      toast.success("Post deleted");
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete post");
    }
  };

  const onPublishPost = async (postId) => {
    try {
      await publishPost(postId);
      toast.success("Post published");
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to publish post");
    }
  };

  if (loading) {
    return <PageLoader text="Loading author dashboard..." />;
  }

  return (
    <PageTransition>
      <div className="container py-4 py-lg-5">
        <h1 className="h3 fw-bold mb-4">Author Dashboard</h1>

        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <h2 className="h5 fw-bold mb-3">Monthly Publishing Trend</h2>
                <Line data={monthlyChartData} />
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <h2 className="h5 fw-bold mb-3">Engagement Summary</h2>
                <Bar data={engagementChartData} />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h2 className="h5 fw-bold mb-3">{editingPostId ? "Edit Post" : "Create New Post"}</h2>
                <form className="d-flex flex-column gap-3" onSubmit={onSubmitPost}>
                  <input
                    className="form-control"
                    placeholder="Title"
                    value={form.title}
                    onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                    required
                  />
                  <input
                    className="form-control"
                    placeholder="Category"
                    value={form.category}
                    onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                    required
                  />
                  <input
                    className="form-control"
                    placeholder="Tags (comma separated)"
                    value={form.tags}
                    onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
                  />
                  <select
                    className="form-select"
                    value={form.status}
                    onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        coverImage: event.target.files?.[0] || null,
                      }))
                    }
                  />
                  <RichTextEditor
                    value={form.content}
                    onChange={(value) => setForm((prev) => ({ ...prev, content: value }))}
                  />

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? "Saving..." : editingPostId ? "Update Post" : "Create Post"}
                    </button>
                    {editingPostId && (
                      <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h2 className="h5 fw-bold mb-3">Your Posts</h2>
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.map((post) => (
                        <tr key={post._id}>
                          <td>{post.title}</td>
                          <td>
                            <span className={`badge ${post.status === "published" ? "text-bg-success" : "text-bg-secondary"}`}>
                              {post.status}
                            </span>
                          </td>
                          <td>{formatDate(post.createdAt)}</td>
                          <td>
                            <div className="d-flex justify-content-end gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => onEditPost(post)}
                              >
                                Edit
                              </button>
                              {post.status === "draft" && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() => onPublishPost(post._id)}
                                >
                                  Publish
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => onDeletePost(post._id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {posts.length === 0 && (
                        <tr>
                          <td colSpan={4} className="text-center text-body-secondary py-4">
                            You have not created any posts yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default AuthorDashboardPage;
