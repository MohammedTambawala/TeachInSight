import React, { useState, useEffect } from 'react';
import api from '../../api';
import { ShieldAlert, CheckCircle, Trash2, AlertTriangle, User, MessageCircle } from 'lucide-react';

const ModerationDesk: React.FC = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFlagged = async () => {
      try {
        const res = await api.get('/admin/flagged-reviews');
        setReviews(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFlagged();
  }, []);

  const handleResolve = async (id: string, action: 'approve' | 'delete') => {
    try {
      await api.post(`/admin/reviews/${id}/resolve`, { action });
      setReviews(reviews.filter((r: any) => r._id !== id));
    } catch (err) {
      alert('Failed to resolve review');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <ShieldAlert className="w-8 h-8 mr-3 text-red-600" /> Moderation Desk
        </h1>
        <p className="text-gray-500 mt-1">Review and resolve flagged content reported by AI or users.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {reviews.map((review: any) => (
          <div key={review._id} className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
            <div className="bg-red-50 px-6 py-3 border-b border-red-100 flex items-center justify-between">
              <div className="flex items-center text-red-700 text-sm font-bold">
                <AlertTriangle className="w-4 h-4 mr-2" /> Flagged by AI Moderation
              </div>
              <span className="text-xs text-red-600 font-medium">Reason: {review.moderationReason}</span>
            </div>
            
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-bold text-gray-900">{review.studentId.name}</span>
                    </div>
                    <div className="text-gray-300">|</div>
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-500">Review for: <span className="font-bold text-gray-900">{review.teacherId.userId?.name || 'Teacher'}</span></span>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <p className="text-gray-700 italic">"{review.comment}"</p>
                  </div>
                </div>

                <div className="flex md:flex-col gap-3">
                  <button
                    onClick={() => handleResolve(review._id, 'approve')}
                    className="flex-1 flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" /> Approve
                  </button>
                  <button
                    onClick={() => handleResolve(review._id, 'delete')}
                    className="flex-1 flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <CheckCircle className="w-12 h-12 text-green-200 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900">All Clear!</h3>
            <p className="text-gray-500">There are no flagged reviews requiring attention.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModerationDesk;
