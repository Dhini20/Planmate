import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// Ensure a safe global reference for userData so components that refer to it directly
// don't throw a ReferenceError when they render before profile state is loaded.
try {
  if (typeof window !== 'undefined' && typeof window.userData === 'undefined') {
    const raw = localStorage.getItem('userData');
    window.userData = raw ? JSON.parse(raw) : null;
  }
  // Also declare a global variable binding so bare references like `userData` do not throw
  if (typeof window !== 'undefined') {
    // use var to create a global variable in non-module scopes
    // eslint-disable-next-line no-var
    var userData = window.userData;
  }

  // Theme initialization: avoid a white flash by setting the 'dark' class early.
  try {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('darkMode') : null;
    const prefersDark = stored !== null ? (stored === 'true') : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (typeof document !== 'undefined') {
      if (prefersDark) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }
  } catch (themeErr) {
    // ignore theme init errors
  }
} catch (e) {
  // fail silently - this is a best-effort defensive assignment
  console.warn('Failed to initialize global userData', e);
}

// Root-level Error Boundary to catch top-level render errors and show a helpful overlay
class RootErrorBoundary extends React.Component {
  constructor(props){
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error){
    return { error };
  }
  componentDidCatch(error, info){
    console.error('RootErrorBoundary caught:', error, info);
    try {
      if (typeof window !== 'undefined' && window.__pm_showErrorOverlay) {
        window.__pm_showErrorOverlay(String(error && (error.message || error)), error && (error.stack || String(error)));
      }
    } catch (e) { /* ignore */ }
  }
  render(){
    if (this.state.error) {
      return (
        React.createElement('div', { style: { padding: 24, background: '#111', color: '#fff', minHeight: '100vh' } },
          React.createElement('h2', null, 'Application error'),
          React.createElement('pre', { style: { whiteSpace: 'pre-wrap', marginTop: 12 } }, String(this.state.error && (this.state.error.message || this.state.error))),
          React.createElement('div', { style: { marginTop: 12 } }, React.createElement('button', { onClick: () => this.setState({ error: null }), style: { padding: '8px 12px', borderRadius: 6 } }, 'Dismiss'))
        )
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </React.StrictMode>
);
