import React from 'react';

/**
 * Speed Auto Care Production ErrorBoundary
 * Catches JavaScript errors anywhere in child component tree,
 * logs error info, and displays a luxury recovery UI instead of a blank screen.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('Speed Auto Care Uncaught Component Error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  handleResetSession = () => {
    localStorage.removeItem('carcarex_token');
    localStorage.removeItem('carcarex_user');
    window.location.hash = '#/auth';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            className="glass-card"
            style={{
              maxWidth: '560px',
              width: '100%',
              padding: '36px 30px',
              textAlign: 'center',
              border: '1px solid rgba(217, 164, 65, 0.45)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(217, 164, 65, 0.15)',
                border: '1.5px solid var(--color-gold)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
                color: 'var(--color-gold)',
                fontSize: '1.75rem',
              }}
            >
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>

            <h2
              style={{
                fontSize: '1.4rem',
                fontWeight: 700,
                color: 'var(--color-charcoal)',
                marginBottom: '8px',
              }}
            >
              Speed Auto Care Portal Recovery
            </h2>

            <p
              style={{
                fontSize: '0.9rem',
                color: 'var(--color-muted)',
                marginBottom: '20px',
                lineHeight: 1.5,
              }}
            >
              An unexpected issue occurred while rendering this view. Your account and vehicle data are safely stored on the server.
            </p>

            {this.state.error && (
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.35)',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  color: '#EF4444',
                  textAlign: 'left',
                  marginBottom: '20px',
                  overflowX: 'auto',
                  fontFamily: 'monospace',
                }}
              >
                {this.state.error.toString()}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                className="btn btn-primary"
                onClick={this.handleReload}
                style={{ padding: '10px 22px' }}
              >
                <i className="fa-solid fa-rotate-right" style={{ marginRight: '6px' }}></i>
                Reload Dashboard
              </button>
              <button
                className="btn btn-secondary"
                onClick={this.handleResetSession}
                style={{ padding: '10px 22px' }}
              >
                <i className="fa-solid fa-arrow-right-from-bracket" style={{ marginRight: '6px' }}></i>
                Sign In Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
