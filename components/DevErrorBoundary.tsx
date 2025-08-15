"use client";
import React, { type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = {
  error: Error | null;
  info: ErrorInfo | null;
};

export class DevErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null, info: null };

  override componentDidCatch(error: Error, info: ErrorInfo) {
    this.setState({ error, info });
    // Visible in the browser console with full component stack:
    // eslint-disable-next-line no-console
    console.error("[ErrorBoundary]", error, "\nComponent stack:\n", info.componentStack);
  }

  override render() {
    const { error, info } = this.state;
    if (error) {
      return (
        <pre className="p-3 text-red-500 whitespace-pre-wrap text-xs">
          {String(error)}
          {"\n\n"}Stack:{info?.componentStack ?? " (no stack available)"}
        </pre>
      );
    }
    return this.props.children;
  }
}
