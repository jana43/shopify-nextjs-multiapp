// app/[app]/layout.tsx — Server Component
// Shared shell for every app cell. App Bridge initializes from the CDN script
// (rendered here) and the `shopify-api-key` meta tag (rendered per-app by the
// catch-all page's `generateMetadata`) — both must be server-rendered so App
// Bridge is ready before the app hydrates inside the Shopify admin iframe.
export default function AppCellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js" />
      {children}
    </>
  );
}
