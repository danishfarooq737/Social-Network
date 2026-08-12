import React, { useEffect, useState, useCallback } from "react";
import { getFeed } from "../api/api.js";
import CreatePost from "../components/CreatePost.jsx";
import PostCard from "../components/PostCard.jsx";
import FriendRequests from "../components/FriendRequests.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { socket } = useSocket();

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getFeed();
      setPosts(res.data.data);
      setError("");
    } catch (err) {
      setError("Could not load the feed. Is the backend server running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  // Real-time updates via WebSockets
  useEffect(() => {
    if (!socket) return;

    const handleNewPost = (post) => {
      setPosts((prev) => {
        if (prev.some((p) => p._id === post._id)) return prev;
        return [post, ...prev];
      });
    };

    const handleUpdatedPost = (post) => {
      setPosts((prev) => prev.map((p) => (p._id === post._id ? post : p)));
    };

    const handleDeletedPost = ({ postId }) => {
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    };

    socket.on("post:new", handleNewPost);
    socket.on("post:updated", handleUpdatedPost);
    socket.on("post:deleted", handleDeletedPost);

    return () => {
      socket.off("post:new", handleNewPost);
      socket.off("post:updated", handleUpdatedPost);
      socket.off("post:deleted", handleDeletedPost);
    };
  }, [socket]);

  const handlePostCreated = (post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <div className="feed-layout">
      <div className="feed-main">
        <CreatePost onPostCreated={handlePostCreated} />
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <p className="status-text">Loading feed...</p>
        ) : posts.length === 0 ? (
          <p className="status-text">No posts yet. Be the first to share something!</p>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onUpdated={handlePostUpdated}
              onDeleted={handlePostDeleted}
            />
          ))
        )}
      </div>
      <aside className="feed-sidebar">
        <FriendRequests />
      </aside>
    </div>
  );
}
