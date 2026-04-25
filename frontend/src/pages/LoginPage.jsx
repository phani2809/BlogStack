import { useEffect } from "react";
import { SignIn } from "@clerk/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import useAuth from "../hooks/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, syncError } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(location.state?.from || "/", { replace: true });
    }
  }, [isAuthenticated, loading, location.state, navigate]);

  return (
    <PageTransition>
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="card border-0 shadow-lg auth-card">
              <div className="card-body p-4 p-lg-5">
                <h1 className="h3 fw-bold mb-3">Login to Blogstack</h1>
                <p className="text-body-secondary mb-4">Continue your reading and publishing journey.</p>

                {syncError && <div className="alert alert-warning">{syncError}</div>}

                <div className="clerk-auth-shell">
                  <SignIn
                    routing="path"
                    path="/login"
                    signUpUrl="/register"
                    forceRedirectUrl={location.state?.from || "/"}
                  />
                </div>

                <p className="mb-0 mt-3 text-body-secondary">
                  New here? <Link to="/register">Create an account</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default LoginPage;
