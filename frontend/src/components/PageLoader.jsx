const PageLoader = ({ text = "Loading..." }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-2">
    <div className="spinner-border text-primary" role="status" />
    <p className="text-body-secondary mb-0">{text}</p>
  </div>
);

export default PageLoader;
