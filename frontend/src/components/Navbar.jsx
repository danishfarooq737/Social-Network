import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { getNotifications } from "../api/api.js";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    getNotifications()
      .then((res) => {
        const unread = res.data.data.filter((n) => !n.read).length;
        setUnreadCount(unread);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const handleNew = () => setUnreadCount((prev) => prev + 1);
    socket.on("notification:new", handleNew);
    return () => socket.off("notification:new", handleNew);
  }, [socket]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🌐 DF Social PlatForm
      </Link>
      <div className="navbar-links">
        <Link to="/">Feed</Link>
        <Link to={`/profile/${user._id}`}>Profile</Link>
        <Link to="/notifications" className="notif-link">
          Notifications
          {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
        </Link>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}
