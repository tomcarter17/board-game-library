import { z } from "zod";

// Expo inlines EXPO_PUBLIC_* variables at build time, and only when they're read by their full
// name (`process.env.EXPO_PUBLIC_API_URL`), so don't destructure or index process.env here
const configSchema = z.object({
  // Base URL of the API, including its /api prefix
  apiUrl: z.url(),
});

export const config = configSchema.parse({
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
});
