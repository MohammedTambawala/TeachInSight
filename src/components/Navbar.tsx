import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, Search, MessageSquare, ShieldCheck, RefreshCcw } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 fixed w-full z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-indigo-600">TeachInsight</span>
            </Link>
            {user && (
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {user.role === 'student' && (
                  <>
                    <Link to="/explore" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900">
                      <Search className="w-4 h-4 mr-1" /> Explore
                    </Link>
                    <Link to="/compare" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900">
                      <RefreshCcw className="w-4 h-4 mr-1" /> Compare
                    </Link>
                    <Link to="/ai-advisor" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900">
                      <MessageSquare className="w-4 h-4 mr-1" /> AI Advisor
                    </Link>
                  </>
                )}
                {user.role === 'teacher' && (
                  <Link to="/teacher/dashboard" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900">
                    <LayoutDashboard className="w-4 h-4 mr-1" /> Dashboard
                  </Link>
                )}
                {user.role === 'admin' && (
                  <>
                    <Link to="/admin/overview" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900">
                      <ShieldCheck className="w-4 h-4 mr-1" /> Admin
                    </Link>
                    <Link to="/admin/reviews" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900">
                      <MessageSquare className="w-4 h-4 mr-1" /> Reviews
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-gray-200" />
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="space-x-4">
                <Link to="/login" className="text-sm font-medium text-gray-500 hover:text-gray-900">Login</Link>
                <Link to="/register" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
