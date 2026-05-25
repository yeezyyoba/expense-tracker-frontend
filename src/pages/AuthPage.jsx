import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

const initialLogin = {
  email: "",
  password: ""
};

const initialRegister = {
  name: "",
  email: "",
  password: "",
  confirmPassword: ""
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AuthPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login, register } = useAuth();

  const [mode, setMode] = useState("login");
  const [loginValues, setLoginValues] = useState(initialLogin);
  const [registerValues, setRegisterValues] = useState(initialRegister);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const title = useMemo(
    () => (mode === "login" ? "Welcome back to SpendWise" : "Create your SpendWise account"),
    [mode]
  );

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateLogin = () => {
    const nextErrors = {};
    if (!loginValues.email.trim()) nextErrors.email = "Email is required.";
    if (loginValues.email && !emailRegex.test(loginValues.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!loginValues.password) nextErrors.password = "Password is required.";
    if (loginValues.password && loginValues.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateRegister = () => {
    const nextErrors = {};
    if (!registerValues.name.trim()) nextErrors.name = "Name is required.";
    if (!registerValues.email.trim()) nextErrors.email = "Email is required.";
    if (registerValues.email && !emailRegex.test(registerValues.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!registerValues.password) nextErrors.password = "Password is required.";
    if (registerValues.password && registerValues.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    if (!registerValues.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    }
    if (
      registerValues.password &&
      registerValues.confirmPassword &&
      registerValues.password !== registerValues.confirmPassword
    ) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    if (!validateLogin()) return;

    try {
      setLoading(true);
      await login({
        email: loginValues.email.trim(),
        password: loginValues.password
      });
      navigate("/dashboard");
    } catch (error) {
      setSubmitError(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    if (!validateRegister()) return;

    try {
      setLoading(true);
      await register({
        name: registerValues.name.trim(),
        email: registerValues.email.trim(),
        password: registerValues.password
      });
      navigate("/dashboard");
    } catch (error) {
      setSubmitError(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <h1>{title}</h1>
        <p className="muted">
          Track your spending, grow your income habits, and stay ahead of bills with a calm dashboard.
        </p>

        <div className="auth-toggle">
          <button
            type="button"
            className={mode === "login" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => {
              setMode("login");
              setErrors({});
              setSubmitError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "toggle-btn active" : "toggle-btn"}
            onClick={() => {
              setMode("register");
              setErrors({});
              setSubmitError("");
            }}
          >
            Register
          </button>
        </div>

        <ErrorMessage message={submitError} />

        {mode === "login" ? (
          <form className="form-grid" onSubmit={handleLoginSubmit}>
            <label>
              Email
              <input
                type="email"
                value={loginValues.email}
                onChange={(event) =>
                  setLoginValues((prev) => ({ ...prev, email: event.target.value }))
                }
              />
              {errors.email ? <small className="field-error">{errors.email}</small> : null}
            </label>

            <label>
              Password
              <input
                type="password"
                value={loginValues.password}
                onChange={(event) =>
                  setLoginValues((prev) => ({ ...prev, password: event.target.value }))
                }
              />
              {errors.password ? <small className="field-error">{errors.password}</small> : null}
            </label>

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        ) : (
          <form className="form-grid" onSubmit={handleRegisterSubmit}>
            <label>
              Name
              <input
                value={registerValues.name}
                onChange={(event) =>
                  setRegisterValues((prev) => ({ ...prev, name: event.target.value }))
                }
              />
              {errors.name ? <small className="field-error">{errors.name}</small> : null}
            </label>

            <label>
              Email
              <input
                type="email"
                value={registerValues.email}
                onChange={(event) =>
                  setRegisterValues((prev) => ({ ...prev, email: event.target.value }))
                }
              />
              {errors.email ? <small className="field-error">{errors.email}</small> : null}
            </label>

            <label>
              Password
              <input
                type="password"
                value={registerValues.password}
                onChange={(event) =>
                  setRegisterValues((prev) => ({ ...prev, password: event.target.value }))
                }
              />
              {errors.password ? <small className="field-error">{errors.password}</small> : null}
            </label>

            <label>
              Confirm password
              <input
                type="password"
                value={registerValues.confirmPassword}
                onChange={(event) =>
                  setRegisterValues((prev) => ({
                    ...prev,
                    confirmPassword: event.target.value
                  }))
                }
              />
              {errors.confirmPassword ? (
                <small className="field-error">{errors.confirmPassword}</small>
              ) : null}
            </label>

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default AuthPage;
