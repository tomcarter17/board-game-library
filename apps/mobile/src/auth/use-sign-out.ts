import { useState } from "react";

import { authClient } from "./client";

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Better Auth's Expo plugin forgets the session on this device before it calls the API, so this
  // works offline too. The root layout then shows sign-in and clears the user's data
  const signOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Already signed out here. The session on the API's side expires by itself
    }
  };

  return { signOut, isSigningOut };
}
