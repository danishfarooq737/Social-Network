import React, { useEffect, useState } from "react";
import { getPendingRequests, respondToFriendRequest } from "../api/api.js";

export default function FriendRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      const res = await getPendingRequests();
      setRequests(res.data.data);
    } catch (err) {
      console.error("Failed to load friend requests", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleRespond = async (requestId, action) => {
    try {
      await respondToFriendRequest(requestId, action);
      setRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      console.error("Failed to respond to request", err);
    }
  };

  if (loading) return <p className="status-text">Loading friend requests...</p>;

  return (
    <div className="friend-requests">
      <h3>Friend Requests</h3>
      {requests.length === 0 && <p className="status-text">No pending requests.</p>}
      {requests.map((req) => (
        <div key={req._id} className="friend-request-row">
          <img src={req.sender.avatar} alt={req.sender.name} className="fr-avatar" />
          <span>{req.sender.name}</span>
          <div className="fr-actions">
            <button className="accept-btn" onClick={() => handleRespond(req._id, "accept")}>
              Accept
            </button>
            <button className="decline-btn" onClick={() => handleRespond(req._id, "decline")}>
              Decline
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
