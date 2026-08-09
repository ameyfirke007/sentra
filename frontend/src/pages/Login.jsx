import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

function Login() {
  return (
    <AuthLayout
      title="Login"
      subtitle="Access your Sentra dashboard"
    >

      <form className="auth-form">

        <div className="form-group">
          <label htmlFor="identifier">
            Email / Username
          </label>

          <div className="input-wrapper">
            <span className="input-icon">♙</span>

            <input
              id="identifier"
              type="text"
              placeholder="Enter your email or username"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">
            Password
          </label>

          <div className="input-wrapper">
            <span className="input-icon">♙</span>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
            />

            <button
              type="button"
              className="password-toggle"
            >
              ◉
            </button>
          </div>
        </div>

        <button type="submit" className="auth-button">
          Login
        </button>

        <Link to="/forgot-password" className="forgot-link">
          Forgot Password?
        </Link>

      </form>

      <div className="auth-divider">
        <span>OR</span>
      </div>

      {/* <button
        type="button"
        className="google-button"
        disabled
      >
        <span className="google-icon">G</span>
        Login with Google
      </button> */}

      <p className="auth-switch">
        Don't have an account?{" "}
        <Link to="/register">
          Register here
        </Link>
      </p>

    </AuthLayout>
  );
}

export default Login;