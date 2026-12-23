import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Wifi,
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Clock,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginEmployee } from '../services/authService';
import Loading from '../components/Loading';
import '../styles/Login.css';

// Enterprise captive portal and administrator authentication page.
function Login() {
  const navigate = useNavigate();
  const { isAuthenticated, user, loginAsAdmin } = useAuth();

  const [loginMode, setLoginMode] = useState('employee');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  function handleModeSwitch(mode) {
    setLoginMode(mode);
    setFieldErrors({});
    setStatusFeedback(null);
    setPassword('');
  }

  function validateForm() {
    const errors = {};
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      errors.identifier =
        loginMode === 'admin'
          ? 'Administrator email or username is required.'
          : 'Employee ID or username is required.';
    } else if (trimmedId.length < 3) {
      errors.identifier = 'Identifier must be at least 3 characters.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusFeedback(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (loginMode === 'admin') {
        await loginAsAdmin({
          identifier: identifier.trim(),
          password,
          rememberMe,
        });
        setStatusFeedback({
          type: 'success',
          title: 'Administrator Authenticated',
          message: 'Redirecting to the ArshithWifi Admin Dashboard...',
        });
        navigate('/admin', { replace: true });
      } else {
        const result = await loginEmployee({
          identifier: identifier.trim(),
          password,
        });

        if (result.status === 'approved') {
          setStatusFeedback({
            type: 'success',
            title: 'Wi-Fi Portal Authentication Successful',
            message: result.message,
          });
        } else if (result.status === 'pending') {
          setStatusFeedback({
            type: 'warning',
            title: 'Device Approval Pending',
            message: result.message,
          });
        } else {
          setStatusFeedback({
            type: 'error',
            title: 'Network Access Denied',
            message: result.message,
          });
        }
      }
    } catch (error) {
      setStatusFeedback({
        type: 'error',
        title: 'Authentication Failed',
        message: error.message || 'Unable to verify credentials.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderStatusIcon(type) {
    if (type === 'success') {
      return <CheckCircle2 size={18} className="alert-icon" />;
    }
    if (type === 'warning') {
      return <Clock size={18} className="alert-icon" />;
    }
    return <AlertCircle size={18} className="alert-icon" />;
  }

  return (
    <main className="login-page">
      <div className="login-wrapper">
        <section className="login-card" aria-label="ArshithWifi Login">
          <div className="login-brand">
            <img
              src="/arshith-logo.png"
              alt="ARSHITH Official Logo"
              className="login-logo"
            />
            
            <p className="login-subtitle">
              Enterprise Wi-Fi Authentication &amp; Network Management
            </p>
          </div>

          <div
            className="login-role-tabs"
            role="tablist"
            aria-label="Login type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={loginMode === 'employee'}
              className={`login-role-tab ${
                loginMode === 'employee' ? 'active' : ''
              }`}
              onClick={() => handleModeSwitch('employee')}
            >
              <Wifi size={16} />
              <span>Employee Wi-Fi</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={loginMode === 'admin'}
              className={`login-role-tab ${
                loginMode === 'admin' ? 'active' : ''
              }`}
              onClick={() => handleModeSwitch('admin')}
            >
              <ShieldCheck size={16} />
              <span>Admin Portal</span>
            </button>
          </div>

          {statusFeedback && (
            <div
              className={`login-status-box alert alert-${statusFeedback.type}`}
              role="alert"
            >
              {renderStatusIcon(statusFeedback.type)}
              <div>
                <strong>{statusFeedback.title}</strong>
                <div>{statusFeedback.message}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-identifier" className="form-label">
                {loginMode === 'admin'
                  ? 'Admin Email or Username'
                  : 'Employee ID or Username'}
              </label>
              <div className="input-with-icon">
                <User size={16} className="input-leading-icon" />
                <input
                  id="login-identifier"
                  type="text"
                  className={`form-input ${
                    fieldErrors.identifier ? 'is-invalid' : ''
                  }`}
                  placeholder={
                    loginMode === 'admin'
                      ? 'admin@arshith.com'
                      : 'e.g. EMP-1001 or rahul.sharma'
                  }
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  disabled={isSubmitting}
                />
              </div>
              {fieldErrors.identifier && (
                <span className="form-error">{fieldErrors.identifier}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon input-with-toggle">
                <Lock size={16} className="input-leading-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${
                    fieldErrors.password ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error">{fieldErrors.password}</span>
              )}
            </div>

            <div className="login-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="forgot-link-btn"
                onClick={() => setShowForgotModal(true)}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loading inline message="Signing in..." />
                  <span>Verifying...</span>
                </>
              ) : loginMode === 'admin' ? (
                'Sign In to Admin Portal'
              ) : (
                'Authenticate for Wi-Fi Access'
              )}
            </button>
          </form>

          <div className="login-demo-hint">
            <strong>Development Credentials (Offline Mode):</strong>{' '}
            {loginMode === 'admin' ? (
              <span>admin@arshith.com / Admin@123</span>
            ) : (
              <span>
                EMP-1001 (Approved), EMP-1002 (Pending), EMP-1003 (Inactive),
                EMP-1004 (Rejected) — Password: <code>Wifi@123</code>
              </span>
            )}
          </div>

          <p className="login-notice">
            {loginMode === 'admin'
              ? 'Authorized IT Administrators only. Public registration is disabled.'
              : 'Employee credentials are provisioned by IT Administration. Actual network access requires router & FreeRADIUS authorization.'}
          </p>
        </section>

        <footer className="login-footer">
          Enterprise Network Access Control
        </footer>
      </div>

      {showForgotModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="forgot-password-title" className="modal-title">
                Password Recovery
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--color-text-secondary)',
                }}
              >
                For security compliance, self-service password resets are
                disabled on the enterprise captive portal.
              </p>
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--color-text-secondary)',
                  marginTop: '10px',
                }}
              >
                {loginMode === 'admin'
                  ? 'Administrators must contact the Infrastructure Lead or reset credentials directly on the Flask/MariaDB authentication server.'
                  : 'Employees must contact IT Administration with their Employee ID to reset their Wi-Fi credentials.'}
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowForgotModal(false)}
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Login;
