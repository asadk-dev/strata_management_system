import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // Don't do anything while loading

    if (!user) {
      // If not logged in and not already on the home page, redirect to home
      if (router.pathname !== '/') {
        router.push('/');
      }
      return;
    }

    // If allowedRoles are specified, check if the user has one of the roles
    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      // If user's role is not allowed, redirect to dashboard or an unauthorized page
      console.warn(`Unauthorized access attempt to ${router.pathname} by user ${user.username} with role ${user.role}. Allowed roles: ${allowedRoles.join(', ')}`);
      router.push('/dashboard?error=unauthorized'); // Or a dedicated unauthorized page
    }

  }, [user, loading, router, allowedRoles]);

  if (loading || !user) {
    // Show loading indicator or nothing while checking auth/redirecting
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // If roles are specified, double-check authorization after loading
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // This check handles the case where the user object is loaded but the redirect hasn't happened yet
    return <div className="min-h-screen flex items-center justify-center">Unauthorized Access</div>; // Or a dedicated unauthorized page
  }

  // If logged in and authorized (or no specific roles required), render the children
  return children;
}
