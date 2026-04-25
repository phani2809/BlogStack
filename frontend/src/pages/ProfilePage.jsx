import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import PageTransition from "../components/PageTransition";
import PageLoader from "../components/PageLoader";
import { API_ORIGIN } from "../services/api";
import { becomeAuthor, getMyProfile, updateMyProfile } from "../services/userService";
import useAuth from "../hooks/useAuth";
import { formatDate } from "../utils/format";

const imageSrc = (path) => {
  if (!path) return "https://ui-avatars.com/api/?name=Blogstack&background=0d8abc&color=fff";
  if (path.startsWith("http")) return path;

  const normalized = String(path)
    .replace(/\\/g, "/")
    .replace(/^\.+\//, "")
    .replace(/^\/+/, "");

  return `${API_ORIGIN}/${normalized}`;
};

const ProfilePage = () => {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgradingRole, setUpgradingRole] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", profileImage: null });

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await getMyProfile();
      setProfile(response.user);
      setBookmarks(response.bookmarks || []);
      setForm((prev) => ({ ...prev, name: response.user.name || "", bio: response.user.bio || "" }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onUpdateProfile = async (event) => {
    event.preventDefault();
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("bio", form.bio);
    if (form.profileImage) {
      payload.append("profileImage", form.profileImage);
    }

    try {
      const response = await updateMyProfile(payload);
      setUser(response.user);
      toast.success(response.message || "Profile updated");
      loadProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || "Profile update failed");
    }
  };

  const onBecomeAuthor = async () => {
    try {
      setUpgradingRole(true);
      const response = await becomeAuthor();
      setProfile((prev) => ({ ...prev, role: response.user.role }));
      setUser((prev) => ({ ...prev, role: response.user.role }));
      toast.success(response.message || "Author access enabled");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to enable author access");
    } finally {
      setUpgradingRole(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading profile..." />;
  }

  if (!profile) {
    return null;
  }

  return (
    <PageTransition>
      <div className="container py-4 py-lg-5">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center">
                <img
                  src={imageSrc(profile.profileImage)}
                  alt={profile.name}
                  className="rounded-circle mb-3 profile-avatar"
                />
                <h3 className="h5 fw-bold">{profile.name}</h3>
                <p className="text-body-secondary mb-1">{profile.email}</p>
                <span className="badge text-bg-primary-subtle text-primary-emphasis">{profile.role}</span>
                {profile.role === "Reader" && (
                  <div className="mt-3">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={onBecomeAuthor}
                      disabled={upgradingRole}
                    >
                      {upgradingRole ? "Enabling..." : "Enable Author Portal"}
                    </button>
                  </div>
                )}
                <p className="small text-body-secondary mt-3 mb-0">Joined {formatDate(profile.createdAt)}</p>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h4 className="h5 fw-bold mb-3">Edit Profile</h4>
                <form className="row g-3" onSubmit={onUpdateProfile}>
                  <div className="col-md-6">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Profile image</label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          profileImage: event.target.files?.[0] || null,
                        }))
                      }
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Bio</label>
                    <textarea
                      className="form-control"
                      rows={4}
                      value={form.bio}
                      onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
                    />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-primary">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h4 className="h5 fw-bold mb-3">Bookmarked Posts</h4>
                {bookmarks.length === 0 && (
                  <div className="alert alert-light border mb-0">No bookmarked posts yet.</div>
                )}
                <div className="d-flex flex-column gap-3">
                  {bookmarks.map((bookmark) => (
                    <div key={bookmark._id} className="p-3 rounded-3 bookmark-item">
                      <div className="d-flex justify-content-between align-items-center gap-3">
                        <div>
                          <h5 className="h6 mb-1">{bookmark.title}</h5>
                          <p className="small text-body-secondary mb-0">{bookmark.category}</p>
                        </div>
                        <Link to={`/blog/${bookmark.slug}`} className="btn btn-sm btn-outline-primary">
                          Read
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default ProfilePage;
