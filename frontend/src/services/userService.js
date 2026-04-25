import api from "./api";

export const getMyProfile = async () => {
  const { data } = await api.get("/users/me");
  return data;
};

export const updateMyProfile = async (payload) => {
  const { data } = await api.put("/users/me", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const becomeAuthor = async () => {
  const { data } = await api.patch("/users/me/become-author");
  return data;
};

export const getPublicProfile = async (userId) => {
  const { data } = await api.get(`/users/${userId}`);
  return data;
};

export const toggleFollowAuthor = async (userId) => {
  const { data } = await api.post(`/users/${userId}/follow`);
  return data;
};

export const getUsers = async () => {
  const { data } = await api.get("/users");
  return data;
};

export const updateUserRole = async (userId, role) => {
  const { data } = await api.patch(`/users/${userId}/role`, { role });
  return data;
};

export const deleteUser = async (userId) => {
  const { data } = await api.delete(`/users/${userId}`);
  return data;
};
