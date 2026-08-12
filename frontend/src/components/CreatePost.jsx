import React, { useState } from "react";
import { createPost, uploadMedia } from "../api/api.js";

export default function CreatePost({ onPostCreated }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [visibility, setVisibility] = useState("public");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  const uploadsBase = import.meta.env.VITE_UPLOADS_URL || "http://localhost:5001";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) {
      setError("Write something or attach a photo/video.");
      return;
    }
    setPosting(true);
    setError("");
    try {
      let mediaUrl = "";
      if (file) {
        const formData = new FormData();
        formData.append("media", file);
        const uploadRes = await uploadMedia(formData);
        mediaUrl = `${uploadsBase}${uploadRes.data.data.url}`;
      }
      const res = await createPost({ text: text.trim(), media: mediaUrl, visibility });
      onPostCreated(res.data.data);
      setText("");
      setFile(null);
      setVisibility("public");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <form className="create-post" onSubmit={handleSubmit}>
      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
      />
      {error && <p className="error-text">{error}</p>}
      <div className="create-post-actions">
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="public">🌍 Public</option>
          <option value="friends">👥 Friends</option>
          <option value="private">🔒 Only me</option>
        </select>
        <button type="submit" disabled={posting}>
          {posting ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
