// app/[app]/[[...rest]]/page.tsx — Server Component (the app-cell router)
//
// A single dynamic entry point for every app cell. `[app]` is the app name
// (`/dummy-app-one`, `/dummy-app-two`, …) and `[[...rest]]` is the app's own
// nested route (`/dummy-app-one/settings`). Adding a new app is a one-line
// change here plus its cell folders — no new route files.
//
// `generateMetadata` renders the correct App Bridge `shopify-api-key` for the
// requested app (resolved via the shared registry); the component body switches
// to the matching app cell.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAppCell } from "@/lib/shared/appRegistry";
import { DummyAppOne } from "@/components/dummy-app-one/DummyAppOne";
import { DummyAppTwo } from "@/components/dummy-app-two/DummyAppTwo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ app: string; rest?: string[] }>;
}): Promise<Metadata> {
  const { app } = await params;
  const clientId = (await getAppCell(app))?.clientId;
  return clientId ? { other: { "shopify-api-key": clientId } } : {};
}

export default async function AppCellRouter({
  params,
  searchParams,
}: {
  params: Promise<{ app: string; rest?: string[] }>;
  searchParams: Promise<{ id_token?: string; shop?: string }>;
}) {
  const { app, rest } = await params;
  const { id_token, shop } = await searchParams;
  const subpath = rest ?? [];

  switch (app) {
    case "dummy-app-one":
      return <DummyAppOne subpath={subpath} idToken={id_token} shop={shop} />;
    case "dummy-app-two":
      return <DummyAppTwo subpath={subpath} idToken={id_token} shop={shop} />;
    default:
      notFound();
  }
}
