import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Search, Plus, X, Star, RefreshCcw, MessageSquare, Users } from 'lucide-react';

const CompareTeachers: React.FC = () => {
    const [teachers, setTeachers] = useState<any[]>([]);
    const [selectedTeachers, setSelectedTeachers] = useState<any[]>([]);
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

    const addTeacher = (teacher: any) => {
        if (selectedTeachers.length >= 3) return;
        if (selectedTeachers.find(t => t._id === teacher._id)) return;
        setSelectedTeachers([...selectedTeachers, teacher]);
        setSearch('');
    };

    const removeTeacher = (id: string) => {
        setSelectedTeachers(selectedTeachers.filter(t => t._id !== id));
    };

    const filteredTeachers = teachers.filter(t =>
        t.userId.name.toLowerCase().includes(search.toLowerCase()) ||
        t.department.toLowerCase().includes(search.toLowerCase())
    ).filter(t => !selectedTeachers.find(st => st._id === t._id));

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl">
                <h1 className="text-3xl font-bold mb-2">Compare Teachers</h1>
                <p className="text-indigo-100">Select up to 3 teachers to compare their ratings and feedback side-by-side.</p>

                <div className="mt-8 relative max-w-xl">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-indigo-300" />
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or department..."
                        className="block w-full pl-11 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm transition-all"
                    />

                    {search && (
                        <div className="absolute z-10 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                            {filteredTeachers.length > 0 ? (
                                filteredTeachers.slice(0, 5).map(t => (
                                    <button
                                        key={t._id}
                                        onClick={() => addTeacher(t)}
                                        className="w-full flex items-center p-4 hover:bg-gray-50 text-left transition-colors border-b border-gray-50 last:border-0"
                                    >
                                        <img src={t.userId.avatar} className="w-10 h-10 rounded-full mr-3" />
                                        <div>
                                            <p className="font-bold text-gray-900">{t.userId.name}</p>
                                            <p className="text-xs text-gray-500">{t.department}</p>
                                        </div>
                                        <Plus className="ml-auto w-5 h-5 text-indigo-600" />
                                    </button>
                                ))
                            ) : (
                                <div className="p-4 text-center text-gray-500">No teachers found</div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {selectedTeachers.map(teacher => (
                    <div key={teacher._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative group">
                        <button
                            onClick={() => removeTeacher(teacher._id)}
                            className="absolute top-4 right-4 p-2 bg-red-50 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="p-6 text-center border-b border-gray-50">
                            <img src={teacher.userId.avatar} className="w-20 h-20 rounded-full mx-auto mb-4 border-4 border-indigo-50" />
                            <h3 className="text-xl font-bold text-gray-900">{teacher.userId.name}</h3>
                            <p className="text-indigo-600 text-sm font-medium">{teacher.department}</p>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-gray-500 text-sm">
                                    <Star className="w-4 h-4 mr-2 text-yellow-400 fill-yellow-400" />
                                    Average Rating
                                </div>
                                <span className="font-bold text-gray-900">{teacher.averageRating.toFixed(1)}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-gray-500 text-sm">
                                    <RefreshCcw className="w-4 h-4 mr-2 text-green-500" />
                                    Would Take Again
                                </div>
                                <span className="font-bold text-green-600">
                                    {teacher.totalTakeAgainResponses > 0
                                        ? Math.round((teacher.wouldTakeAgainCount / teacher.totalTakeAgainResponses) * 100)
                                        : 0}%
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-gray-500 text-sm">
                                    <MessageSquare className="w-4 h-4 mr-2 text-blue-500" />
                                    Total Reviews
                                </div>
                                <span className="font-bold text-gray-900">{teacher.reviewCount}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-gray-500 text-sm">
                                    <Users className="w-4 h-4 mr-2 text-orange-500" />
                                    Profile Views
                                </div>
                                <span className="font-bold text-gray-900">{teacher.views || 0}</span>
                            </div>

                            <div className="pt-4">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Top Subjects</p>
                                <div className="flex flex-wrap gap-2">
                                    {teacher.subjects.slice(0, 3).map((s: string, i: number) => (
                                        <span key={i} className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {selectedTeachers.length < 3 && (
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-12 text-center bg-gray-50/50">
                        <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                            <Plus className="w-8 h-8 text-gray-300" />
                        </div>
                        <p className="text-gray-500 font-medium">Add another teacher to compare</p>
                        <p className="text-xs text-gray-400 mt-1">Use the search bar above</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompareTeachers;
