import type { Metadata } from 'next';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { SignInView } from '@/src/components/SignInView';
import { AuthProvider } from '@/src/contexts/AuthContext';

export const metadata: Metadata = {
  title: 'Sign In · Job Assistant',
  description: 'Sign in to Job Assistant with your approved Gmail account and password or Google.',
};

export default function LoginPage() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SignInView />
      </AuthProvider>
    </ErrorBoundary>
  );
}
