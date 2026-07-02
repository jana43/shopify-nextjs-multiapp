// app/[app]/api/[...route]/route.ts
// → /dummy-app-one/api/auth, /dummy-app-one/api/auth/callback, /dummy-app-two/api/…
//
// A single dynamic API router for every app cell. `[app]` is the app name and
// `[...route]` is the API path within that app. It resolves the cell from the
// registry, then dispatches on the joined route — adding a new endpoint is a new
// `case` here, and adding a new app needs no route files at all.
import { getAppCell } from "@/lib/shared/appRegistry";
import { beginAuth } from "@/lib/shared/beginAuth";
import { handleAuthCallback } from "@/lib/shared/handleAuthCallback";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ app: string; route: string[] }> },
) {
  const { app, route } = await params;

  const cell = await getAppCell(app);
  if (!cell) {
    return new Response(`Unknown app: ${app}`, { status: 404 });
  }

  const path = route.join("/");
  switch (path) {
    case "auth":
      return beginAuth(cell, request);
    case "auth/callback":
      return handleAuthCallback(cell, request);
    default:
      return new Response(`Unknown API route: /${path}`, { status: 404 });
  }
}
