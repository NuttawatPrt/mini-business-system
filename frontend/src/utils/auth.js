export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem("user") || "null");
};

export const getCurrentRole = () => {
  const user = getCurrentUser();
  return user?.role || null;
};