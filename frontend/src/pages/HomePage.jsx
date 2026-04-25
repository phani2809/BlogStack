import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import BlogCard from "../components/BlogCard";
import PostCardSkeleton from "../components/PostCardSkeleton";
import PageTransition from "../components/PageTransition";
import { getPosts, getTrendingPosts } from "../services/blogService";

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 9 });
  const [filters, setFilters] = useState({ search: "", category: "", tags: "" });
  const [draftSearch, setDraftSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const categories = useMemo(() => {
    const set = new Set(posts.map((post) => post.category).filter(Boolean));
    return Array.from(set);
  }, [posts]);

  const fetchPosts = async (page = 1, overrideFilters = filters) => {
    try {
      setLoading(true);
      const response = await getPosts({
        page,
        limit: 9,
        search: overrideFilters.search || undefined,
        category: overrideFilters.category || undefined,
        tags: overrideFilters.tags || undefined,
        sort: "latest",
      });

      setPosts(response.posts || []);
      setPagination(response.pagination || { page: 1, pages: 1, total: 0, limit: 9 });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  };

  const fetchTrending = async () => {
    try {
      const response = await getTrendingPosts();
      setTrending(response.posts || []);
    } catch {
      setTrending([]);
    }
  };

  useEffect(() => {
    fetchPosts(1);
    fetchTrending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onApplySearch = (event) => {
    event.preventDefault();
    const next = { ...filters, search: draftSearch.trim() };
    setFilters(next);
    fetchPosts(1, next);
  };

  const onCategoryChange = (event) => {
    const next = { ...filters, category: event.target.value };
    setFilters(next);
    fetchPosts(1, next);
  };

  const onTagsBlur = (event) => {
    const next = { ...filters, tags: event.target.value };
    setFilters(next);
    fetchPosts(1, next);
  };

  return (
    <PageTransition>
      <section className="hero-section mb-5">
        <div className="container py-5">
          <motion.div
            className="row align-items-center gy-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="col-lg-8">
              <span className="hero-chip">Publishing Platform</span>
              <h1 className="display-5 fw-bold mt-3">Write. Publish. Grow with Blogstack.</h1>
              <p className="lead text-body-secondary mt-3 mb-4">
                Discover trending stories, publish polished articles, and track your impact with analytics.
              </p>

              <form className="row g-2" onSubmit={onApplySearch}>
                <div className="col-md-7">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by title, category, tags"
                    value={draftSearch}
                    onChange={(event) => setDraftSearch(event.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={filters.category}
                    onChange={onCategoryChange}
                  >
                    <option value="">All categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2 d-grid">
                  <button type="submit" className="btn btn-primary">
                    Search
                  </button>
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Filter by tags (comma separated, e.g. react,node)"
                    defaultValue={filters.tags}
                    onBlur={onTagsBlur}
                  />
                </div>
              </form>
            </div>

            <div className="col-lg-4">
              <div className="trending-box">
                <h5 className="fw-bold mb-3">Trending Now</h5>
                <div className="d-flex flex-column gap-3">
                  {trending.slice(0, 4).map((post) => (
                    <Link
                      key={post._id}
                      to={`/blog/${post.slug}`}
                      className="text-decoration-none trending-link"
                    >
                      <div className="small text-body-secondary">{post.category}</div>
                      <div className="fw-semibold text-body">{post.title}</div>
                    </Link>
                  ))}
                  {trending.length === 0 && <p className="mb-0 text-body-secondary">No trending posts yet.</p>}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container pb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Latest Posts</h2>
          <small className="text-body-secondary">{pagination.total || 0} total results</small>
        </div>

        <div className="row g-4">
          {loading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="col-md-6 col-lg-4">
                <PostCardSkeleton />
              </div>
            ))}

          {!loading &&
            posts.map((post) => (
              <div key={post._id} className="col-md-6 col-lg-4">
                <BlogCard post={post} />
              </div>
            ))}

          {!loading && posts.length === 0 && (
            <div className="col-12">
              <div className="alert alert-secondary mb-0">No posts found for current filters.</div>
            </div>
          )}
        </div>

        <div className="d-flex justify-content-center gap-2 mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={pagination.page <= 1 || loading}
            onClick={() => fetchPosts(pagination.page - 1)}
          >
            Previous
          </button>
          <span className="btn btn-light disabled">
            Page {pagination.page} / {pagination.pages || 1}
          </span>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={pagination.page >= (pagination.pages || 1) || loading}
            onClick={() => fetchPosts(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </PageTransition>
  );
};

export default HomePage;
