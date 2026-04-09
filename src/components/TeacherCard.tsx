import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Book, MapPin } from 'lucide-react';

interface TeacherCardProps {
  teacher: any;
}

const TeacherCard: React.FC<TeacherCardProps> = ({ teacher }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <img
              src={teacher.userId.avatar}
              alt={teacher.userId.name}
              className="w-16 h-16 rounded-full border-2 border-indigo-50"
            />
            <div>
              <h3 className="text-lg font-bold text-gray-900">{teacher.userId.name}</h3>
              <p className="text-sm text-gray-500 flex items-center">
                <MapPin className="w-3 h-3 mr-1" /> {teacher.department}
              </p>
            </div>
          </div>
          <div className="flex items-center bg-indigo-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-indigo-600 fill-indigo-600 mr-1" />
            <span className="text-sm font-bold text-indigo-600">{teacher.averageRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm text-gray-600 line-clamp-2">{teacher.bio}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {teacher.subjects.slice(0, 3).map((subject: string, idx: number) => (
            <span
              key={idx}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md flex items-center"
            >
              <Book className="w-3 h-3 mr-1" /> {subject}
            </span>
          ))}
        </div>

        <div className="mt-6 flex space-x-3">
          <Link
            to={`/teacher/${teacher._id}`}
            className="flex-1 text-center py-2 px-4 border border-indigo-600 text-indigo-600 text-sm font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
          >
            View Profile
          </Link>
          <Link
            to={`/rate/${teacher._id}`}
            className="flex-1 text-center py-2 px-4 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Rate Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TeacherCard;
