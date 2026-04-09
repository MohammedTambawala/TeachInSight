import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Star, Trash2, User, GraduationCap, MessageSquare, AlertTriangle } from 'lucide-react';

const AllReviews: React.FC = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/admin/reviews');
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.post(`/admin/reviews/${id}/resolve`, { action: 'delete' });
      fetchReviews();
    } catch (err) {
      alert('Error deleting review');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">All Reviews</h1>
        <p className="text-gray-500 mt-1">Monitor and manage all student feedback across the platform.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {reviews.map((review: any) => (
          <div key={review._id} className={`bg-white p-6 rounded-2xl border ${review.isFlagged ? 'border-red-100 bg-red-50/30' : 'border-gray-100'} shadow-sm`}>
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <User className="w-4 h-4" />
                    <span className="font-medium text-gray-900">{review.studentId?.name || 'Unknown Student'}</span>
                  </div>
                  <div className="text-gray-300">|</div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <GraduationCap className="w-4 h-4" />
                    <span className="font-medium text-gray-900">{review.teacherId?.name || 'Unknown Teacher'}</span>
                  </div>
                  {review.isFlagged && (
                    <span className="flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                      <AlertTriangle className="w-3 h-3 mr-1" /> FLAGGED
                    </span>
                  )}
                </div>

                <div className="flex items-center mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600 uppercase tracking-wider">
                    {review.sentiment}
                  </span>
                </div>

                <p className="text-gray-700 leading-relaxed italic">"{review.comment}"</p>
                
                {review.moderationReason && (
                  <p className="mt-3 text-xs text-red-600 font-medium flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1" /> {review.moderationReason}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => handleDelete(review._id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Review"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-50 text-xs text-gray-400">
              Posted on {new Date(review.createdAt).toLocaleString()}
            </div>
          </div>
        ))}

        {reviews.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No reviews found in the system.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllReviews;
