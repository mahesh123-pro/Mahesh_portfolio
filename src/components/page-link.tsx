import type { AnchorHTMLAttributes } from "react";

// Native same-origin navigation enables progressive cross-document view transitions.
export function PageLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} />;
}
