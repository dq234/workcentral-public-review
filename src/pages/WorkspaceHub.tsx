import React from 'react';
import { Helmet } from 'react-helmet-async';
import { WorkspaceHub } from '@/components/workspace/WorkspaceHub';

const WorkspaceHubPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Workspace Hub | Enhanced Collaboration Platform</title>
        <meta name="description" content="Complete workspace collaboration with projects, calendar, chat, and community features" />
        <meta name="keywords" content="workspace, collaboration, projects, calendar, chat, community, team management" />
      </Helmet>
      <WorkspaceHub />
    </>
  );
};

export default WorkspaceHubPage;