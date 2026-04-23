
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { LoadingPage } from '@/components/loading/LoadingPage';
import RecruitmentSidebar from '@/components/recruitment/layout/RecruitmentSidebar';
import RecruitmentHeader from '@/components/recruitment/layout/RecruitmentHeader';

const RecruitmentLayout = () => {
  const { user, loading: authLoading } = useAuth();
  const { currentUserRole, loading: roleLoading, isAdmin } = useUnifiedRoleAccess();
  const location = useLocation();
  
  const loading = authLoading || roleLoading;

  if (loading) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Only allow internal users (admin, manager, super_admin) to access recruitment management
  if (!isAdmin() && currentUserRole !== 'manager' && currentUserRole !== 'super_admin') {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RecruitmentSidebar />
      <div className="lg:pl-64">
        <RecruitmentHeader />
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecruitmentLayout;
