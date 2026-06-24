import ky from "ky";

export const apiClient = ky.create({
  prefix: import.meta.env.VITE_API_URL,
});
