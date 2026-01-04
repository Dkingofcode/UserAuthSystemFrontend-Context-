// src/pages/Dashboard.tsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">User Auth System</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-3xl font-bold mb-2">
              Welcome back, {user?.firstName || user?.username || 'User'}! 👋
            </h2>
            <p className="text-gray-600">
              You're successfully logged in to your dashboard.
            </p>
          </div>

          {/* User Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Your Profile</h3>
            <div className="space-y-3">
              <div className="flex border-b pb-2">
                <span className="font-medium text-gray-600 w-32">Email:</span>
                <span className="text-gray-800">{user?.email}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-medium text-gray-600 w-32">Username:</span>
                <span className="text-gray-800">{user?.username}</span>
              </div>
              {user?.firstName && (
                <div className="flex border-b pb-2">
                  <span className="font-medium text-gray-600 w-32">First Name:</span>
                  <span className="text-gray-800">{user.firstName}</span>
                </div>
              )}
              {user?.lastName && (
                <div className="flex border-b pb-2">
                  <span className="font-medium text-gray-600 w-32">Last Name:</span>
                  <span className="text-gray-800">{user.lastName}</span>
                </div>
              )}
              <div className="flex border-b pb-2">
                <span className="font-medium text-gray-600 w-32">Role:</span>
                <span className="text-gray-800 capitalize">{user?.role}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-medium text-gray-600 w-32">Email Verified:</span>
                <span className={user?.isEmailVerified ? 'text-green-600' : 'text-red-600'}>
                  {user?.isEmailVerified ? '✓ Verified' : '✗ Not Verified'}
                </span>
              </div>
              <div className="flex pb-2">
                <span className="font-medium text-gray-600 w-32">2FA Enabled:</span>
                <span className={user?.twoFactorEnabled ? 'text-green-600' : 'text-gray-600'}>
                  {user?.twoFactorEnabled ? '✓ Enabled' : '✗ Disabled'}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-500 text-white rounded-lg shadow-md p-6">
              <h4 className="text-lg font-semibold mb-2">Account Status</h4>
              <p className="text-3xl font-bold">Active</p>
            </div>
            
            <div className="bg-green-500 text-white rounded-lg shadow-md p-6">
              <h4 className="text-lg font-semibold mb-2">Security Level</h4>
              <p className="text-3xl font-bold">
                {user?.twoFactorEnabled ? 'High' : 'Medium'}
              </p>
            </div>
            
            <div className="bg-purple-500 text-white rounded-lg shadow-md p-6">
              <h4 className="text-lg font-semibold mb-2">Member Since</h4>
              <p className="text-xl font-bold">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;