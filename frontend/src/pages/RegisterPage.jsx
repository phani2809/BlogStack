import { useEffect, useState } from "react";
import { SignUp } from "@clerk/react";
import { Link, useNavigate } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import useAuth from "../hooks/useAuth";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading, syncError } = useAuth();

  const [preferredRole, setPreferredRole] = useState(
    () => localStorage.getItem("blogstack_signup_role") || "Reader"
  );

  useEffect(() => {
    localStorage.setItem("blogstack_signup_role", preferredRole);
  }, [preferredRole]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  return (
    <PageTransition>
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card border-0 shadow-lg auth-card">
              <div className="card-body p-4 p-lg-5">
                <h1 className="h3 fw-bold mb-3">Create your Blogstack account</h1>
                <p className="text-body-secondary mb-4">Join as a Reader or Author and start publishing.</p>

                {syncError && <div className="alert alert-warning">{syncError}</div>}

                <div className="mb-3">
                  <label className="form-label fw-semibold">Choose account type</label>
                  <select
                    className="form-select"
                    value={preferredRole}
                    onChange={(event) => setPreferredRole(event.target.value)}
                  >
                    <option value="Reader">Reader</option>
                    <option value="Author">Author</option>
                  </select>
                  <small className="text-body-secondary">
                    This role is applied during first account sync after Clerk signup.
                  </small>
                </div>

                <div className="clerk-auth-shell">
                  <SignUp
                    routing="path"
                    path="/register"
                    signInUrl="/login"
                    forceRedirectUrl="/"
                  />
                </div>

                <p className="mb-0 mt-3 text-body-secondary">
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default RegisterPage;
