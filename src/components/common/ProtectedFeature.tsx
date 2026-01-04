// src/components/common/ProtectedFeature.jsx
import { Navigate } from 'react-router-dom';

const ProtectedFeature = ({ 
  children, 
  requireVerified = false, 
  require2FA = false,
  user,
  redirectTo = '/dashboard',
  showMessage = true 
}) => {
  // Check email verification
  if (requireVerified && !user?.isEmailVerified) {
    if (showMessage) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-md text-center">
            <div className="mb-4">
              <svg 
                className="mx-auto h-12 w-12 text-yellow-400" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Email Verification Required
            </h2>
            <p className="text-gray-600 mb-6">
              You must verify your email address before accessing this feature.
            </p>
            <a
              href="/dashboard"
              className="inline-block bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      );
    }
    return <Navigate to={redirectTo} replace />;
  }

  // Check 2FA requirement
  if (require2FA && !user?.twoFactorEnabled) {
    if (showMessage) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-md text-center">
            <div className="mb-4">
              <svg 
                className="mx-auto h-12 w-12 text-red-400" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Two-Factor Authentication Required
            </h2>
            <p className="text-gray-600 mb-6">
              This feature requires two-factor authentication to be enabled for enhanced security.
            </p>
            <a
              href="/dashboard"
              className="inline-block bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      );
    }
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default ProtectedFeature;