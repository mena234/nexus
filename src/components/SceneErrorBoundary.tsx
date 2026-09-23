import { Component } from "react";
import type { ReactNode, ErrorInfo } from "react";
export class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("NEXUS renderer:", error, info.componentStack);
    this.props.onError();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
