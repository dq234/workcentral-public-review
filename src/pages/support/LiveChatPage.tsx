import React from 'react';
import { LiveChatSessions } from '@/components/support/LiveChatSessions';

const LiveChatPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Live Chat</h1>
        <p className="text-muted-foreground">
          Monitor and manage real-time customer chat conversations
        </p>
      </div>
      
      <LiveChatSessions />
    </div>
  );
};

export default LiveChatPage;