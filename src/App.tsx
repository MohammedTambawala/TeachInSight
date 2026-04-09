import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/student/Explore';
import TeacherProfile from './pages/student/TeacherProfile';
import RateTeacher from './pages/student/RateTeacher';
import CompareTeachers from './pages/student/CompareTeachers';
import AIAdvisor from './pages/student/AIAdvisor';
import MyActivity from './pages/student/MyActivity';
import TeacherDashboard from './pages/teacher/Dashboard';
import ReviewList from './pages/teacher/ReviewList';
import AIGrowthPlan from './pages/teacher/AIGrowthPlan';
import ProfileSettings from './pages/teacher/ProfileSettings';
import AdminOverview from './pages/admin/SystemOverview';
import ModerationDesk from './pages/admin/ModerationDesk';
import ManageUsers from './pages/admin/ManageUsers';
import AllReviews from './pages/admin/AllReviews';
import SystemLogs from './pages/admin/SystemLogs';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="pt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Student Routes */}
              <Route element={<ProtectedRoute roles={['student']} />}>
                <Route path="/explore" element={<Explore />} />
                <Route path="/teacher/:id" element={<TeacherProfile />} />
                <Route path="/rate/:id" element={<RateTeacher />} />
                <Route path="/compare" element={<CompareTeachers />} />
                <Route path="/ai-advisor" element={<AIAdvisor />} />
                <Route path="/my-activity" element={<MyActivity />} />
                <Route path="/" element={<Navigate to="/explore" replace />} />
              </Route>

              {/* Teacher Routes */}
              <Route element={<ProtectedRoute roles={['teacher']} />}>
                <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
                <Route path="/teacher/reviews" element={<ReviewList />} />
                <Route path="/teacher/growth-plan" element={<AIGrowthPlan />} />
                <Route path="/teacher/settings" element={<ProfileSettings />} />
                <Route path="/" element={<Navigate to="/teacher/dashboard" replace />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/admin/overview" element={<AdminOverview />} />
                <Route path="/admin/moderation" element={<ModerationDesk />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/reviews" element={<AllReviews />} />
                <Route path="/admin/logs" element={<SystemLogs />} />
                <Route path="/" element={<Navigate to="/admin/overview" replace />} />
              </Route>

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
