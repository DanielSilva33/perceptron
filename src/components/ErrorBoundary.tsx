// From ultron/web, src/components/ErrorBoundary.tsx; changed: the words, and it also fits inside the page's <main>.
import { Component, type ErrorInfo, type ReactNode } from "react";
import { text } from "@/text";
import { Button } from "@/ui";
import { Page } from "./Page";

interface State {
  error: Error | null;
}

/** A render fault shows a reload panel, not a blank page. Shell has one per page; main.tsx has the last one, for the frame. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("perceptron: render fault", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert">
        <Page title={text.broken.title} lead={text.broken.body}>
          <p><code>{this.state.error.message}</code></p>
          <p><Button onClick={() => location.reload()}>{text.broken.reload}</Button></p>
        </Page>
      </div>
    );
  }
}
