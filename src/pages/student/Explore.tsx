import React, { useState, useEffect } from 'react';
import api from '../../api';
import TeacherCard from '../../components/TeacherCard';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

const Explore: React.FC = () => {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await api.get('/teachers');
        setTeachers(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter((t: any) =>
    t.userId.name.toLowerCase().includes(search.toLowerCase()) ||
    t.department.toLowerCase().includes(search.toLowerCase()) ||
    t.subjects.some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Explore Teachers</h1>
          <p className="text-gray-500 mt-1">Find and rate your instructors based on real student feedback.</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, subject, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full md:w-80 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <button className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-gray-50">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeachers.map((teacher: any) => (
            <TeacherCard key={teacher._id} teacher={teacher} />
          ))}
          {filteredTeachers.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500 text-lg">No teachers found matching your search.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Explore;
