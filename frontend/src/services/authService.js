import api from "./api";

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const syncClerkSession = async ({ clerkToken, role, name, email }) => {
  const { data } = await api.post(
    "/auth/clerk/sync",
    {
      role,
      name,
      email,
    },
    {
      headers: {
        Authorization: `Bearer ${clerkToken}`,
      },
    }
  );

  return data;
};
