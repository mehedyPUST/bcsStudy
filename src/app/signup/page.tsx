import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { SignUpView } from '@/src/components/SignUpView';
import { AuthProvider } from '@/src/contexts/AuthContext';

export default function SignUpPage() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SignUpView />
      </AuthProvider>
    </ErrorBoundary>
  );
}
