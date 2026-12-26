// Features the app doesn't use, so a script that got in couldn't use them either
const DISABLED_FEATURES = [
  "accelerometer",
  "browsing-topics",
  "camera",
  "display-capture",
  "geolocation",
  "gyroscope",
  "magnetometer",
  "microphone",
  "midi",
  "payment",
  "usb",
];

// The security headers that are the same for every response. vite.config.ts gives them to Nitro, so
// they're also on static files, which Vercel serves without running the app. The Content Security
// Policy is different for each request: see content-security-policy.ts
export const SECURITY_HEADERS = {
  // Two years. Browsers ignore it over plain HTTP, so it doesn't affect local development
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  // For browsers that don't support the policy's frame-ancestors
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  // Invite pages set a stricter one in a <meta> tag (routes/_authed/join.$token.tsx)
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": DISABLED_FEATURES.map((feature) => `${feature}=()`).join(", "),
};
