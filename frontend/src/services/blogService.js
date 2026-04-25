import api from "./api";

export const getPosts = async (params = {}) => {
  const { data } = await api.get("/posts", { params });
  return data;
};

export const getTrendingPosts = async () => {
  const { data } = await api.get("/posts/trending");
  return data;
};

export const getPostBySlug = async (slug) => {
  const { data } = await api.get(`/posts/${slug}`);
  return data;
};

export const getMyPosts = async (params = {}) => {
  const { data } = await api.get("/posts/my", { params });
  return data;
};

export const createPost = async (payload) => {
  const { data } = await api.post("/posts", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const updatePost = async (postId, payload) => {
  const { data } = await api.put(`/posts/${postId}`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const deletePost = async (postId) => {
  const { data } = await api.delete(`/posts/${postId}`);
  return data;
};

export const publishPost = async (postId) => {
  const { data } = await api.patch(`/posts/${postId}/publish`);
  return data;
};

export const togglePostLike = async (postId) => {
  const { data } = await api.post(`/posts/${postId}/like`);
  return data;
};

export const toggleBookmark = async (postId) => {
  const { data } = await api.post(`/posts/${postId}/bookmark`);
  return data;
};
