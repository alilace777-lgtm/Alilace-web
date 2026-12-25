import React, { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected UI error.',
    };
  }

  componentDidCatch(error) {
    console.error('Ali Lace UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-marble flex items-center justify-center p-6">
          <div className="bg-white border border-porcelain rounded-2xl max-w-md w-full p-8 text-center shadow-xl space-y-4">
            <h1 className="font-marble text-3xl font-bold text-cobalt">
              Something went wrong
            </h1>
            <p className="text-xs text-slate-ink">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-cobalt text-white text-xs font-semibold hover:bg-cobalt-royal transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}