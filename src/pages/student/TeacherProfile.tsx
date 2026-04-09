import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Star, MessageCircle, Calendar, ThumbsUp, ThumbsDown, AlertCircle, RefreshCcw } from 'lucide-react';

const TeacherProfile: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [teacher, setTeacher] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [teacherRes, reviewsRes] = await Promise.all([
        api.get(`/teachers/${id}`),
        api.get(`/reviews/teacher/${id}`)
      ]);
      setTeacher(teacherRes.data);
      setReviews(reviewsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleVote = async (reviewId: string, type: 'upvote' | 'downvote') => {
    try {
      const res = await api.post(`/reviews/${reviewId}/${type}`);
      setReviews(reviews.map(r => r._id === reviewId ? { ...r, upvotes: res.data.upvotes, downvotes: res.data.downvotes } : r));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!teacher) return <div>Teacher not found</div>;

  const wouldTakeAgainPercent = teacher.totalTakeAgainResponses > 0
    ? Math.round((teacher.wouldTakeAgainCount / teacher.totalTakeAgainResponses) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <img
            src={teacher.userId.avatar}
            alt={teacher.userId.name}
            className="w-32 h-32 rounded-full border-4 border-indigo-50"
          />
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{teacher.userId.name}</h1>
                <p className="text-indigo-600 font-medium">{teacher.department}</p>
              </div>
              <Link
                to={`/rate/${teacher._id}`}
                className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <Star className="w-5 h-5 mr-2" /> Rate Teacher
              </Link>
            </div>
            <p className="mt-4 text-gray-600 leading-relaxed max-w-3xl">{teacher.bio}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {teacher.subjects.map((s: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-gray-100">
          <div className="text-center">
            <p className="text-4xl font-bold text-gray-900">{teacher.averageRating.toFixed(1)}</p>
            <p className="text-gray-500 text-sm mt-1">Average Rating</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-gray-900">{wouldTakeAgainPercent}%</p>
            <p className="text-gray-500 text-sm mt-1">Would Take Again</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-gray-900">{teacher.reviewCount}</p>
            <p className="text-gray-500 text-sm mt-1">Total Reviews</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <MessageCircle className="w-6 h-6 mr-2 text-indigo-600" /> Student Reviews
        </h2>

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
                <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                  <span className="text-sm font-bold text-yellow-700">{review.rating}</span>
                </div>
              </div>
              <p className="mt-4 text-gray-700 leading-relaxed">{review.comment}</p>

              <div className="mt-4 flex items-center space-x-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center ${review.wouldTakeAgain ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                  <RefreshCcw className="w-3 h-3 mr-1" />
                  {review.wouldTakeAgain ? 'Would take again' : 'Would not take again'}
                </span>
                {review.sentiment && (
                  <span className={`text-xs font-medium px-2 py-1 rounded-md ${review.sentiment === 'positive' ? 'bg-green-50 text-green-700' :
                      review.sentiment === 'negative' ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'
                    }`}>
                    {review.sentiment.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleVote(review._id, 'upvote')}
                    className={`flex items-center space-x-1 text-sm transition-colors ${review.upvotes?.includes(user?.id) ? 'text-indigo-600' : 'text-gray-400 hover:text-indigo-600'
                      }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>{review.upvotes?.length || 0}</span>
                  </button>
                  <button
                    onClick={() => handleVote(review._id, 'downvote')}
                    className={`flex items-center space-x-1 text-sm transition-colors ${review.downvotes?.includes(user?.id) ? 'text-red-600' : 'text-gray-400 hover:text-red-600'
                      }`}
                  >
                    <ThumbsDown className="w-4 h-4" />
                    <span>{review.downvotes?.length || 0}</span>
                  </button>
                </div>
                <button className="flex items-center text-gray-300 hover:text-red-600 text-xs transition-colors">
                  <AlertCircle className="w-3 h-3 mr-1" /> Report
                </button>
              </div>
            </div>
          ))}
          {reviews.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500">No reviews yet. Be the first to rate!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
