import ky from "ky";

import { env } from "@/env";

export const apiClient = ky.create({
  prefix: env.VITE_API_URL,
});
