import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import InstructorLayout from '@/components/instructor/InstructorLayout';
import RequireAuth from '@/components/auth/RequireAuth';

// Instructor Pages
import InstructorDashboard from '@/pages/instructor/InstructorDashboard';
import CreateCourse from '@/pages/instructor/CreateCourse';

const InstructorPortal: React.FC = () => {
  return (
    <RequireAuth>
      <InstructorLayout>
        <Routes>
          <Route index element={<InstructorDashboard />} />
          <Route path="dashboard" element={<InstructorDashboard />} />
          <Route path="courses/create" element={<CreateCourse />} />
          <Route path="*" element={<Navigate to="/instructor/dashboard" replace />} />
        </Routes>
      </InstructorLayout>
    </RequireAuth>
  );
};

export default InstructorPortal;