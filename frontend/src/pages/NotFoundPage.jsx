import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";

const NotFoundPage = () => (
  <PageTransition>
    <div className="container py-5 text-center">
      <h1 className="display-4 fw-bold">404</h1>
      <p className="lead text-body-secondary">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  </PageTransition>
);

export default NotFoundPage;
