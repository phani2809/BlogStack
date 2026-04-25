import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const SkeletonCard = () => (
  <div className="card border-0 shadow-sm h-100">
    <Skeleton height={210} />
    <div className="card-body d-flex flex-column gap-2">
      <Skeleton width={100} />
      <Skeleton count={2} />
      <Skeleton width="75%" />
    </div>
  </div>
);

export default SkeletonCard;
