import api from "./api";

export const getAuthorAnalytics = async () => {
  const { data } = await api.get("/analytics/author");
  return data;
};

export const getAdminAnalytics = async () => {
  const { data } = await api.get("/analytics/admin");
  return data;
};
