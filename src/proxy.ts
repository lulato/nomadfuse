import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 renamed Middleware to "Proxy" (same functionality, new file
// convention). next-intl's request handler runs here to redirect `/` to the
// default locale and rewrite locale-prefixed paths.
export default createMiddleware(routing);

export const config = {
  // Skip Next internals, API routes, and anything with a file extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
