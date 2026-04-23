
import { useSignIn } from "./useSignIn";
import { useSignUp } from "./useSignUp";
import { useSignOut } from "./useSignOut";
import { usePasswordReset } from "./usePasswordReset";

export const useAuthActions = () => {
  const { signIn, signInWithGoogle } = useSignIn();
  const { signUp } = useSignUp();
  const { signOut } = useSignOut();
  const { resetPassword, updatePassword } = usePasswordReset();

  return {
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updatePassword,
  };
};
