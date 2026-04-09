import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Users, BookOpen, MessageSquare, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';

const SystemOverview: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, logsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/logs')
        ]);
        setStats(statsRes.data);
        setLogs(logsRes.data.slice(0, 5)); // Only show top 5
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <ShieldCheck className="w-8 h-8 mr-3 text-indigo-600" /> Admin Overview
          </h1>
          <p className="text-gray-500 mt-1">System-wide statistics and management console.</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/admin/reviews" className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            All Reviews
          </Link>
          <Link to="/admin/moderation" className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            Moderation Desk
          </Link>
          <Link to="/admin/users" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
            Manage Users
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="p-2 bg-blue-50 rounded-lg w-fit mb-4">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-sm text-gray-500 font-medium">Total Students</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.studentCount || 0}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="p-2 bg-indigo-50 rounded-lg w-fit mb-4">
            <BookOpen className="w-6 h-6 text-indigo-600" />
          </div>
          <p className="text-sm text-gray-500 font-medium">Total Teachers</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.teacherCount || 0}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="p-2 bg-green-50 rounded-lg w-fit mb-4">
            <MessageSquare className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-sm text-gray-500 font-medium">Total Reviews</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.reviewCount || 0}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="p-2 bg-red-50 rounded-lg w-fit mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <p className="text-sm text-gray-500 font-medium">Flagged Reviews</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.flaggedCount || 0}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-indigo-600" /> Recent System Activity
            </h3>
            <Link to="/admin/logs" className="text-indigo-600 text-sm font-semibold hover:underline">View All</Link>
          </div>
          <div className="p-6">
            <div className="space-y-6">
              {logs.map((log: any) => (
                <div key={log._id} className="flex items-start space-x-4">
                  <div className="w-2 h-2 mt-2 rounded-full bg-indigo-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      <span className="font-bold">{log.type.replace(/_/g, ' ').toUpperCase()}:</span> {log.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
              {logs.length === 0 && (
                <p className="text-center text-gray-500 py-4">No recent activity.</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-indigo-900 rounded-2xl p-8 text-white">
          <h3 className="text-xl font-bold mb-6">System Health</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Database Load</span>
                <span>24%</span>
              </div>
              <div className="h-2 bg-indigo-800 rounded-full overflow-hidden">
                <div className="h-full bg-green-400 w-[24%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>AI API Usage</span>
                <span>68%</span>
              </div>
              <div className="h-2 bg-indigo-800 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 w-[68%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Storage Capacity</span>
                <span>12%</span>
              </div>
              <div className="h-2 bg-indigo-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-400 w-[12%]" />
              </div>
            </div>
          </div>
          <div className="mt-8 p-4 bg-indigo-800/50 rounded-xl border border-indigo-700">
            <p className="text-xs text-indigo-200 uppercase font-bold tracking-wider mb-1">Status</p>
            <p className="text-sm font-semibold flex items-center">
              <div className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
              All Systems Operational
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemOverview;
