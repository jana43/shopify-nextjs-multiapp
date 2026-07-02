// Shared JSX typing for the Shopify Polaris web components.
// These are custom elements loaded at runtime (via the App Bridge / Polaris
// CDN script), so we declare them loosely to keep TypeScript/JSX happy without
// pulling in a full component type package. Shared across all app cells.
import type React from "react";

type PolarisElement = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLElement>,
  HTMLElement
> & { [attribute: string]: unknown };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "s-page": PolarisElement;
      "s-section": PolarisElement;
      "s-text": PolarisElement;
      "s-text-field": PolarisElement;
      "s-button": PolarisElement;
      "s-banner": PolarisElement;
      "s-stack": PolarisElement;
      "s-app-nav": PolarisElement;
      "s-link": PolarisElement;
    }
  }
}
