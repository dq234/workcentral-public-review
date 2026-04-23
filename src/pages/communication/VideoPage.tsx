import React from 'react';
import { Helmet } from 'react-helmet-async';
import VideoConferencing from '@/components/communication/VideoConferencing';

const VideoPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Video Conferencing | WorkCentral</title>
        <meta name="description" content="Host and join video meetings with your team" />
      </Helmet>
      
      <VideoConferencing />
    </div>
  );
};

export default VideoPage;