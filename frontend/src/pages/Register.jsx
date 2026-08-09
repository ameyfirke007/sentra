import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

function Register() {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Create your Sentra account"
    >

      <form className="auth-form">

        <div className="form-group">
          <label htmlFor="name">
            Full Name
          </label>

          <div className="input-wrapper">
            <span className="input-icon">♙</span>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="username">
            Username
          </label>

          <div className="input-wrapper">
            <span className="input-icon">@</span>

            <input
              id="username"
              type="text"
              placeholder="Choose a username"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">
            Email
          </label>

          <div className="input-wrapper">
            <span className="input-icon">✉</span>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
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
              placeholder="Create a password"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">
            Confirm Password
          </label>

          <div className="input-wrapper">
            <span className="input-icon">♙</span>

            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
            />
          </div>
        </div>

        <button type="submit" className="auth-button">
          Create Account
        </button>

      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login">
          Login here
        </Link>
      </p>

    </AuthLayout>
  );
}

export default Register;