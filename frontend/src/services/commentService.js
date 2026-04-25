import api from "./api";

export const getCommentsByPost = async (postId) => {
  const { data } = await api.get(`/comments/post/${postId}`);
  return data;
};

export const addComment = async (postId, payload) => {
  const { data } = await api.post(`/comments/post/${postId}`, payload);
  return data;
};

export const updateComment = async (commentId, payload) => {
  const { data } = await api.put(`/comments/${commentId}`, payload);
  return data;
};

export const deleteComment = async (commentId) => {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
};

export const toggleCommentLike = async (commentId) => {
  const { data } = await api.post(`/comments/${commentId}/like`);
  return data;
};
