// components/dummy-app-one/AppHome.tsx — Server Component
// The embedded app's home screen. Installation is handled by Shopify (managed
// installation), so merchants land straight here — no install card.
export function AppHome() {
  return (
    <s-section heading="Welcome to Dummy App One">
      <s-stack gap="base">
        <s-text>
          This is the embedded app home. The app is already installed on your
          store, so there is nothing to set up here.
        </s-text>
        <s-button variant="primary">Get started</s-button>
      </s-stack>
    </s-section>
  );
}
