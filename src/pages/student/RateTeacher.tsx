import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import { Star, Send, AlertTriangle } from 'lucide-react';

const RateTeacher: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [wouldTakeAgain, setWouldTakeAgain] = useState<boolean | null>(null);
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const res = await api.get(`/teachers/${id}`);
        setTeacher(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTeacher();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return setError('Please select a rating');
    if (wouldTakeAgain === null) return setError('Please answer "Would you take this teacher again?"');
    if (comment.length < 10) return setError('Comment must be at least 10 characters');

    setLoading(true);
    setError('');
    try {
      await api.post('/reviews', { teacherId: id, rating, comment, wouldTakeAgain });
      navigate(`/teacher/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  if (!teacher) return <div>Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center space-x-4 mb-8">
          <img src={teacher.userId.avatar} className="w-16 h-16 rounded-full" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rate {teacher.userId.name}</h1>
            <p className="text-gray-500">{teacher.department}</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center border border-red-100">
            <AlertTriangle className="w-5 h-5 mr-2" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wider">How was your experience?</p>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-12 h-12 ${(hover || rating) >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'
                      }`}
                  />
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm font-semibold text-indigo-600">
              {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Average' : rating === 2 ? 'Poor' : rating === 1 ? 'Terrible' : 'Select a rating'}
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-4 text-center uppercase tracking-wider">Would you take this teacher again?</p>
            <div className="flex justify-center space-x-4">
              <button
                type="button"
                onClick={() => setWouldTakeAgain(true)}
                className={`px-8 py-3 rounded-xl font-bold transition-all ${wouldTakeAgain === true
                    ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'
                  }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setWouldTakeAgain(false)}
                className={`px-8 py-3 rounded-xl font-bold transition-all ${wouldTakeAgain === false
                    ? 'bg-red-600 text-white shadow-lg shadow-red-100'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-red-300'
                  }`}
              >
                No
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Detailed Review</label>
            <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-40 resize-none"
              placeholder="What did you like or dislike about their teaching style? Be specific and constructive..."
            />
            <p className="mt-2 text-xs text-gray-400">Your review will be analyzed by our AI for sentiment and moderation.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center justify-center disabled:opacity-50 shadow-lg shadow-indigo-100"
          >
            {loading ? 'Submitting...' : (
              <>
                <Send className="w-5 h-5 mr-2" /> Submit Review
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RateTeacher;
