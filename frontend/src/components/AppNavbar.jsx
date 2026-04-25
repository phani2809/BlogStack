import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";
import { Link, NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import useAuth from "../hooks/useAuth";

const AppNavbar = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg sticky-top app-navbar">
      <div className="container py-2">
        <Link className="navbar-brand brand-mark" to="/">
          Blogstack
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#blogstackNav"
          aria-controls="blogstackNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="blogstackNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-2">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">
                Home
              </NavLink>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/profile">
                  Profile
                </NavLink>
              </li>
            )}
            {(user?.role === "Author" || user?.role === "Admin") && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/author/dashboard">
                  Author Dashboard
                </NavLink>
              </li>
            )}
            {user?.role === "Admin" && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin/dashboard">
                  Admin Dashboard
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            <ThemeToggle />

            <Show when="signed-out">
              <SignInButton>
                <button type="button" className="btn btn-outline-primary btn-sm">
                  Login
                </button>
              </SignInButton>
              <SignUpButton>
                <button type="button" className="btn btn-primary btn-sm">
                  Register
                </button>
              </SignUpButton>
            </Show>

            <Show when="signed-in">
              <span className="small fw-semibold px-2 text-body-secondary">{user?.name}</span>
              <UserButton afterSignOutUrl="/" />
            </Show>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AppNavbar;
