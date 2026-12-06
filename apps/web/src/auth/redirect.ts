import * as z from "zod";

// Search params of the sign-in and sign-up pages
export const authSearchSchema = z.object({
  // Page to return to after signing in; validated by getSafeRedirect before use
  redirect: z.string().optional(),
});

// Where to send the user after signing in. Only same-origin paths are allowed, so a crafted
// `?redirect=` can't send them to another site (`//evil.com` and `/\evil.com` are protocol-relative)
export function getSafeRedirect(redirect: string | undefined): string {
  if (!redirect?.startsWith("/") || redirect.startsWith("//") || redirect.startsWith("/\\")) {
    return "/";
  }

  return redirect;
}
