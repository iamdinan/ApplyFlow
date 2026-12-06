import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

// Same-origin: baseURL defaults to the current site.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
});
