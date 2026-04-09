import React, { useState, useEffect } from 'react';
import api from '../../api';
import { MessageCircle, Star, Filter, Calendar, Search } from 'lucide-react';

const ReviewList: React.FC = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teacherId, setTeacherId] = useState('');

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const profileRes = await api.get('/teachers/profile/me');
        setTeacherId(profileRes.data._id);
        const reviewsRes = await api.get(`/reviews/teacher/${profileRes.data._id}`);
        setReviews(reviewsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Reviews</h1>
          <p className="text-gray-500 mt-1">Read and analyze feedback from your students.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search reviews..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <button className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-gray-50">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {reviews.map((review: any) => (
          <div key={review._id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-3">
                <img src={review.studentId.avatar} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold text-gray-900">{review.studentId.name}</p>
                  <p className="text-xs text-gray-500 flex items-center">
                    <Calendar className="w-3 h-3 mr-1" /> {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {review.sentiment && (
                  <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                    review.sentiment === 'positive' ? 'bg-green-50 text-green-700' :
                    review.sentiment === 'negative' ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'
                  }`}>
                    {review.sentiment.toUpperCase()}
                  </span>
                )}
                <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                  <span className="text-sm font-bold text-yellow-700">{review.rating}</span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-gray-700 leading-relaxed">{review.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">No reviews found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewList;
