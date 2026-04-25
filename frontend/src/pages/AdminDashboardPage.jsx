import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import PageLoader from "../components/PageLoader";
import { getAdminAnalytics } from "../services/analyticsService";
import { deletePost, getPosts } from "../services/blogService";
import { deleteUser, getUsers, updateUserRole } from "../services/userService";

const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [analyticsResponse, usersResponse, postsResponse] = await Promise.all([
        getAdminAnalytics(),
        getUsers(),
        getPosts({ page: 1, limit: 20 }),
      ]);

      setAnalytics(analyticsResponse);
      setUsers(usersResponse.users || []);
      setPosts(postsResponse.posts || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const onRoleChange = async (userId, role) => {
    try {
      await updateUserRole(userId, role);
      toast.success("Role updated");
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update role");
    }
  };

  const onDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await deleteUser(userId);
      toast.success("User deleted");
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  const onDeletePost = async (postId) => {
    if (!window.confirm("Delete this post?")) return;

    try {
      await deletePost(postId);
      toast.success("Post deleted");
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete post");
    }
  };

  if (loading) {
    return <PageLoader text="Loading admin dashboard..." />;
  }

  return (
    <PageTransition>
      <div className="container py-4 py-lg-5">
        <h1 className="h3 fw-bold mb-4">Admin Dashboard</h1>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm dashboard-metric">
              <div className="card-body">
                <p className="mb-1 text-body-secondary">Users</p>
                <h2 className="h3 mb-0">{analytics?.usersCount || 0}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm dashboard-metric">
              <div className="card-body">
                <p className="mb-1 text-body-secondary">Posts</p>
                <h2 className="h3 mb-0">{analytics?.postsCount || 0}</h2>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm dashboard-metric">
              <div className="card-body">
                <p className="mb-1 text-body-secondary">Comments</p>
                <h2 className="h3 mb-0">{analytics?.commentsCount || 0}</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-3">Manage Users</h2>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={user.role}
                          onChange={(event) => onRoleChange(user._id, event.target.value)}
                        >
                          <option value="Reader">Reader</option>
                          <option value="Author">Author</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => onDeleteUser(user._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-3">Manage Posts</h2>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post._id}>
                      <td>{post.title}</td>
                      <td>{post.author?.name || "Unknown"}</td>
                      <td>{post.category}</td>
                      <td>{post.status}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => onDeletePost(post._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-body-secondary py-4">
                        No posts available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default AdminDashboardPage;
