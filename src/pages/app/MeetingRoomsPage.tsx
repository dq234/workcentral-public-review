import React from 'react';
import { Navigate } from 'react-router-dom';
import { Helmet } from "react-helmet-async";

/**
 * MeetingRoomsPage — redirects to canonical booking flow.
 * The meeting room booking is handled by /book?service=meeting-room.
 */
const MeetingRoomsPage = () => {
  return <Navigate to="/book?service=meeting-room" replace />;
};

export default MeetingRoomsPage;
