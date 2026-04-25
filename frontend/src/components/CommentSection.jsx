import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import useAuth from "../hooks/useAuth";
import { addComment, deleteComment, toggleCommentLike, updateComment } from "../services/commentService";
import { formatDate } from "../utils/format";

const flattenComments = (comments) => {
  const list = [];

  const walk = (nodes, level = 0) => {
    nodes.forEach((node) => {
      list.push({ ...node, level });
      if (node.replies?.length) walk(node.replies, level + 1);
    });
  };

  walk(comments);
  return list;
};

const CommentSection = ({ postId, comments, onRefresh }) => {
  const { isAuthenticated, user } = useAuth();
  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState("");
  const [editingText, setEditingText] = useState("");
  const [replyTo, setReplyTo] = useState("");

  const flattened = useMemo(() => flattenComments(comments || []), [comments]);

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to comment");
      return;
    }

    if (!content.trim()) return;

    try {
      await addComment(postId, {
        content,
        parent: replyTo || undefined,
      });
      setContent("");
      setReplyTo("");
      onRefresh();
      toast.success("Comment posted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post comment");
    }
  };

  const startEdit = (comment) => {
    setEditingCommentId(comment._id);
    setEditingText(comment.content);
  };

  const saveEdit = async () => {
    if (!editingText.trim() || !editingCommentId) return;

    try {
      await updateComment(editingCommentId, { content: editingText });
      setEditingCommentId("");
      setEditingText("");
      onRefresh();
      toast.success("Comment updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update comment");
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await deleteComment(commentId);
      onRefresh();
      toast.success("Comment deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete comment");
    }
  };

  const handleLike = async (commentId) => {
    if (!isAuthenticated) {
      toast.info("Please login to like comments");
      return;
    }

    try {
      await toggleCommentLike(commentId);
      onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to like comment");
    }
  };

  return (
    <section className="mt-5">
      <h4 className="fw-bold mb-3">Comments ({flattened.length})</h4>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <textarea
            className="form-control mb-2"
            rows={3}
            placeholder={replyTo ? "Write a reply..." : "Write a comment..."}
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleAddComment}>
              {replyTo ? "Reply" : "Post Comment"}
            </button>
            {replyTo && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setReplyTo("")}
              >
                Cancel Reply
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-3">
        {flattened.map((comment) => {
          const isOwner = user?._id === comment.user?._id;

          return (
            <article
              key={comment._id}
              className="card border-0 shadow-sm"
              style={{ marginLeft: `${comment.level * 18}px` }}
            >
              <div className="card-body">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <strong>{comment.user?.name || "User"}</strong>
                    <small className="text-body-secondary ms-2">{formatDate(comment.createdAt)}</small>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => handleLike(comment._id)}
                    >
                      Like ({comment.likes?.length || 0})
                    </button>
                    {isAuthenticated && (
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setReplyTo(comment._id)}
                      >
                        Reply
                      </button>
                    )}
                    {(isOwner || user?.role === "Admin") && (
                      <>
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm"
                          onClick={() => startEdit(comment)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(comment._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {editingCommentId === comment._id ? (
                  <div className="mt-3">
                    <textarea
                      className="form-control mb-2"
                      rows={2}
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                    />
                    <div className="d-flex gap-2">
                      <button type="button" className="btn btn-primary btn-sm" onClick={saveEdit}>
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => {
                          setEditingCommentId("");
                          setEditingText("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mb-0 mt-2">{comment.content}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default CommentSection;
