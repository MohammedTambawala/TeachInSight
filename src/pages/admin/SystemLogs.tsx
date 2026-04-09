import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Activity, Clock, Info, UserPlus, MessageSquare, AlertTriangle } from 'lucide-react';

const SystemLogs: React.FC = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/admin/logs');
        setLogs(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'user_registered': return <UserPlus className="w-5 h-5 text-blue-500" />;
      case 'review_posted': return <MessageSquare className="w-5 h-5 text-green-500" />;
      case 'review_flagged': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  if (loading) return <div className="p-8 text-center">Loading logs...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">System Logs</h1>
        <p className="text-gray-500 mt-1">A detailed audit trail of all major activities on the platform.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {logs.map((log: any) => (
            <div key={log._id} className="p-4 hover:bg-gray-50 transition-colors flex items-start space-x-4">
              <div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
                {getIcon(log.type)}
              </div>
              <div className="flex-1">
                <p className="text-gray-900 font-medium">{log.message}</p>
                <div className="flex items-center mt-1 space-x-4">
                  <span className="text-xs text-gray-400 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                  <span className="text-xs font-mono text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                    {log.type}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {logs.length === 0 && (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No system activity recorded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;
