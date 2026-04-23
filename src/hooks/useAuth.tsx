
import { useAuthState } from "./auth/useAuthState";
import { useAuthActions } from "./auth/useAuthActions";
import { useBizavestSSO } from "./auth/useBizavestSSO";

export const useAuth = () => {
  const { user, session, loading, authReady } = useAuthState();
  const { signIn, signUp, signInWithGoogle, signOut, resetPassword, updatePassword } = useAuthActions();
  const { signInWithBizavest, handleBizavestCallback, linkBizavestAccount, isLoading: bizavestLoading } = useBizavestSSO();

  return {
    user,
    session,
    loading,
    authReady,
    isLoading: loading,
    signIn,
    signUp,
    signInWithGoogle,
    signInWithBizavest,
    handleBizavestCallback,
    linkBizavestAccount,
    bizavestLoading,
    signOut,
    resetPassword,
    updatePassword,
  };
};
