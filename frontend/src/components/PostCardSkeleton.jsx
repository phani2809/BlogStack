import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PostCardSkeleton = () => (
  <div className="card border-0 p-3 h-100">
    <Skeleton height={170} borderRadius={12} />
    <div className="mt-3">
      <Skeleton width="35%" />
      <Skeleton height={22} className="mt-2" />
      <Skeleton count={3} className="mt-2" />
      <Skeleton width="45%" className="mt-2" />
    </div>
  </div>
);

export default PostCardSkeleton;
