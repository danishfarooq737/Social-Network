import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { toggleLike, addComment, deletePost } from "../api/api.js";

function timeAgo(dateString) {
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
  const intervals = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [label, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isLiked = post.likes.some((id) => id === user._id || id._id === user._id);
  const isOwner = post.user._id === user._id;

  const handleLike = async () => {
    try {
      const res = await toggleLike(post._id);
      onUpdated(res.data.data);
    } catch (err) {
      console.error("Failed to toggle like", err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await addComment(post._id, commentText.trim());
      onUpdated(res.data.data);
      setCommentText("");
    } catch (err) {
      console.error("Failed to add comment", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(post._id);
      onDeleted(post._id);
    } catch (err) {
      console.error("Failed to delete post", err);
    }
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <img src={post.user.avatar} alt={post.user.name} className="post-avatar" />
        <div className="post-header-info">
          <Link to={`/profile/${post.user._id}`} className="post-author">
            {post.user.name}
          </Link>
          <p className="post-meta">
            {timeAgo(post.createdAt)} · {post.visibility === "public" ? "🌍" : post.visibility === "friends" ? "👥" : "🔒"}
          </p>
        </div>
        {isOwner && (
          <button className="delete-btn" onClick={handleDelete} title="Delete post">
            ✕
          </button>
        )}
      </div>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.media && (
        <div className="post-media">
          {/\.(mp4|webm|mov)$/i.test(post.media) ? (
            <video src={post.media} controls />
          ) : (
            <img src={post.media} alt="Post attachment" />
          )}
        </div>
      )}

      <div className="post-actions">
        <button onClick={handleLike} className={isLiked ? "liked" : ""}>
          👍 {isLiked ? "Liked" : "Like"} ({post.likes.length})
        </button>
        <button onClick={() => setShowComments((prev) => !prev)}>
          💬 Comments ({post.comments.length})
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {post.comments.map((c) => (
            <div key={c._id} className="comment-row">
              <img src={c.user.avatar} alt={c.user.name} className="comment-avatar" />
              <div>
                <span className="comment-author">{c.user.name}</span>
                <p className="comment-text">{c.text}</p>
              </div>
            </div>
          ))}
          <form onSubmit={handleComment} className="comment-form">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" disabled={submitting}>
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
