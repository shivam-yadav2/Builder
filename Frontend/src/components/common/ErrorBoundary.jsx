import { Component } from "react";

// Shows a recovery screen instead of a blank page if something crashes.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-gray-600">Please reload the page. If it keeps happening, call us.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-[#004e2e] px-6 py-3 font-semibold text-white"
        >
          Reload page
        </button>
      </main>
    );
  }
}

export default ErrorBoundary;
