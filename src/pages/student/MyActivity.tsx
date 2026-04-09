import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Trash2, Edit2, Star, Clock, AlertCircle } from 'lucide-react';

const MyActivity: React.FC = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get('/reviews/me');
        setReviews(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(reviews.filter((r: any) => r._id !== id));
    } catch (err) {
      alert('Failed to delete review');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Activity</h1>
        <p className="text-gray-500 mt-1">Manage your ratings and reviews.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {reviews.map((review: any) => (
          <div key={review._id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <img src={review.teacherId.userId?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.teacherId._id}`} className="w-12 h-12 rounded-full" />
                <div>
                  <h3 className="font-bold text-gray-900">{review.teacherId.userId?.name || 'Teacher'}</h3>
                  <p className="text-sm text-gray-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" /> {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg mr-4">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                  <span className="text-sm font-bold text-yellow-700">{review.rating}</span>
                </div>
                <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDelete(review._id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <p className="mt-4 text-gray-700">{review.comment}</p>

            {review.isFlagged && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 mr-2" />
                This review is currently flagged for moderation: {review.moderationReason}
              </div>
            )}
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">You haven't posted any reviews yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyActivity;
