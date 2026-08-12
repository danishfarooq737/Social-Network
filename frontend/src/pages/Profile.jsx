import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getUserProfile,
  getUserPosts,
  updateProfile,
  sendFriendRequest,
  removeFriend,
} from "../api/api.js";
import PostCard from "../components/PostCard.jsx";

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [bioInput, setBioInput] = useState("");
  const [visibilityInput, setVisibilityInput] = useState("public");
  const [requestSent, setRequestSent] = useState(false);

  const isSelf = currentUser && currentUser._id === id;

  const loadProfile = useCallback(async () => {
    try {
      const res = await getUserProfile(id);
      setProfile(res.data.data);
      setBioInput(res.data.data.bio || "");
      setVisibilityInput(res.data.data.privacy?.profileVisibility || "public");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this profile.");
    }
  }, [id]);

  const loadPosts = useCallback(async () => {
    try {
      const res = await getUserPosts(id);
      setPosts(res.data.data);
    } catch (err) {
      // Posts may be restricted; fail silently for the post list
      setPosts([]);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
    loadPosts();
  }, [loadProfile, loadPosts]);

  const isFriend =
    profile && currentUser && profile.friends.some((f) => f._id === currentUser._id);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile({
        bio: bioInput,
        privacy: { profileVisibility: visibilityInput },
      });
      setProfile((prev) => ({ ...prev, ...res.data.data }));
      setUser((prev) => ({ ...prev, ...res.data.data }));
      setEditing(false);
    } catch (err) {
      setError("Failed to update profile.");
    }
  };

  const handleAddFriend = async () => {
    try {
      await sendFriendRequest(id);
      setRequestSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send friend request.");
    }
  };

  const handleRemoveFriend = async () => {
    try {
      await removeFriend(id);
      loadProfile();
    } catch (err) {
      setError("Failed to remove friend.");
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  if (error && !profile) {
    return <p className="error-text profile-error">{error}</p>;
  }

  if (!profile) {
    return <p className="status-text">Loading profile...</p>;
  }

  return (
    <div className="profile-page">
      <div className="profile-cover" style={{ backgroundImage: `url(${profile.coverPhoto})` }} />
      <div className="profile-header">
        <img src={profile.avatar} alt={profile.name} className="profile-avatar" />
        <div className="profile-header-info">
          <h2>{profile.name}</h2>
          <p>{profile.bio || "No bio yet."}</p>
          <p className="profile-friend-count">{profile.friends.length} friends</p>
        </div>
        {isSelf ? (
          <button onClick={() => setEditing((prev) => !prev)}>
            {editing ? "Cancel" : "Edit Profile"}
          </button>
        ) : isFriend ? (
          <button onClick={handleRemoveFriend}>Remove Friend</button>
        ) : requestSent ? (
          <button disabled>Request Sent</button>
        ) : (
          <button onClick={handleAddFriend}>Add Friend</button>
        )}
      </div>

      {editing && (
        <form className="profile-edit-form" onSubmit={handleSaveProfile}>
          <textarea
            placeholder="Write something about yourself..."
            value={bioInput}
            onChange={(e) => setBioInput(e.target.value)}
            rows={3}
          />
          <label>
            Profile visibility:
            <select value={visibilityInput} onChange={(e) => setVisibilityInput(e.target.value)}>
              <option value="public">🌍 Public</option>
              <option value="friends">👥 Friends only</option>
              <option value="private">🔒 Private</option>
            </select>
          </label>
          <button type="submit">Save Changes</button>
        </form>
      )}

      <div className="profile-posts">
        <h3>Posts</h3>
        {posts.length === 0 && <p className="status-text">No posts to show.</p>}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onUpdated={handlePostUpdated}
            onDeleted={handlePostDeleted}
          />
        ))}
      </div>
    </div>
  );
}
