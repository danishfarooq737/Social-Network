import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getNotifications, markAllNotificationsRead } from "../api/api.js";
import { useSocket } from "../context/SocketContext.jsx";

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

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  useEffect(() => {
    getNotifications()
      .then((res) => setNotifications(res.data.data))
      .finally(() => setLoading(false));

    markAllNotificationsRead().catch(() => {});
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleNew = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };
    socket.on("notification:new", handleNew);
    return () => socket.off("notification:new", handleNew);
  }, [socket]);

  if (loading) return <p className="status-text">Loading notifications...</p>;

  return (
    <div className="notifications-page">
      <h2>Notifications</h2>
      {notifications.length === 0 && <p className="status-text">You're all caught up!</p>}
      {notifications.map((n) => (
        <div key={n._id} className={`notification-row ${n.read ? "" : "unread"}`}>
          <img src={n.sender.avatar} alt={n.sender.name} className="notif-avatar" />
          <div className="notif-body">
            <p>{n.message}</p>
            <span className="notif-time">{timeAgo(n.createdAt)}</span>
          </div>
          {n.type === "friend_request" && (
            <Link to="/" className="notif-action">
              View
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
