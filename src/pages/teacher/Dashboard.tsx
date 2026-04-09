import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Star, MessageSquare, TrendingUp, Users, ArrowUpRight, ArrowDownRight, Download } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/teachers/profile/me');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExportReport = async () => {
    try {
      const res = await api.get(`/reviews/teacher/${stats._id}`);
      const reviews = res.data;

      const csvContent = [
        ['Date', 'Student', 'Rating', 'Sentiment', 'Comment'],
        ...reviews.map((r: any) => [
          new Date(r.createdAt).toLocaleDateString(),
          r.studentId.name,
          r.rating,
          r.sentiment || 'N/A',
          `"${r.comment.replace(/"/g, '""')}"`
        ])
      ].map(e => e.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `teachinsight_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Failed to export report');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-500 mt-1">Monitor your performance and student feedback.</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleExportReport}
            className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
          <Link
            to="/teacher/settings"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            Update Profile
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <Star className="w-6 h-6 text-indigo-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" /> 12%
            </span>
          </div>
          <p className="text-sm text-gray-500">Average Rating</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.averageRating.toFixed(1) || '0.0'}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" /> {stats?.reviewCount}
            </span>
          </div>
          <p className="text-sm text-gray-500">Total Reviews</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.reviewCount || '0'}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" /> {stats?.sentimentScore}%
            </span>
          </div>
          <p className="text-sm text-gray-500">Sentiment Score</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.sentimentScore}%</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-1" /> {stats?.views}
            </span>
          </div>
          <p className="text-sm text-gray-500">Profile Views</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.views?.toLocaleString() || '0'}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Rating Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.trend || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Line type="monotone" dataKey="rating" stroke="#4f46e5" strokeWidth={3} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link to="/teacher/reviews" className="flex flex-col items-center justify-center p-6 border border-gray-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-all group">
              <div className="p-3 bg-indigo-50 rounded-full mb-3 group-hover:bg-indigo-100">
                <MessageSquare className="w-6 h-6 text-indigo-600" />
              </div>
              <p className="font-semibold text-gray-900">View Reviews</p>
              <p className="text-xs text-gray-500 mt-1 text-center">See what students are saying</p>
            </Link>
            <Link to="/teacher/growth-plan" className="flex flex-col items-center justify-center p-6 border border-gray-100 rounded-xl hover:bg-purple-50 hover:border-purple-200 transition-all group">
              <div className="p-3 bg-purple-50 rounded-full mb-3 group-hover:bg-purple-100">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <p className="font-semibold text-gray-900">AI Growth Plan</p>
              <p className="text-xs text-gray-500 mt-1 text-center">Get actionable AI insights</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
