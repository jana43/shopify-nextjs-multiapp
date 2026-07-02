// components/dummy-app-one/Settings.tsx — Server Component
// Example nested page, reached at /dummy-app-one/settings via the catch-all router.
export function Settings() {
  return (
    <s-section heading="Settings">
      <s-stack gap="base">
        <s-text>Configure Dummy App One here.</s-text>
      </s-stack>
    </s-section>
  );
}
