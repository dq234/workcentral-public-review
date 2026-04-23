
// Export all recruitment module components and services
export { default as BulkResumeUpload } from './components/BulkResumeUpload';
export { default as CandidateKanbanBoard } from './components/CandidateKanbanBoard';
export { default as InterviewScheduler } from './components/InterviewScheduler';
export { default as JobDescriptionGenerator } from './components/JobDescriptionGenerator';
export { default as EnhancedRecruitmentDashboard } from './components/EnhancedRecruitmentDashboard';
export { default as PublicCareerPage } from './pages/PublicCareerPage';

export { ResumeParser } from './services/resumeParser';
export { CandidateMatchingService } from './services/candidateMatching';

export * from './types/enhanced';
