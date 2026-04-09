import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Sparkles, RefreshCw, CheckCircle2, Target, Lightbulb, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

const AIGrowthPlan: React.FC = () => {
  const [growthPlan, setGrowthPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchGrowthPlan = async (refresh = false) => {
    setLoading(true);
    try {
      const res = await api.get('/ai/growth-plan');
      setGrowthPlan(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchGrowthPlan();
  }, []);

  if (initialLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Sparkles className="w-8 h-8 mr-3 text-indigo-600" /> AI Growth Plan
          </h1>
          <p className="text-gray-500 mt-1">Personalized actionable insights generated from your student feedback.</p>
        </div>
        <button
          onClick={() => fetchGrowthPlan(true)}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-all"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Regenerate Plan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="prose prose-indigo max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {growthPlan?.plan || "No growth plan generated yet. Click the button above to generate one based on your reviews."}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 p-6 rounded-xl border border-green-100">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h3 className="font-bold text-green-900">Key Strengths</h3>
              </div>
              <ul className="space-y-2 text-sm text-green-800">
                {growthPlan?.strengths?.map((s: string, i: number) => (
                  <li key={i}>• {s}</li>
                )) || (
                    <>
                      <li>• Clear communication style</li>
                      <li>• Highly approachable for doubts</li>
                      <li>• Practical application of concepts</li>
                    </>
                  )}
              </ul>
            </div>
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
              <div className="flex items-center space-x-3 mb-4">
                <Target className="w-6 h-6 text-blue-600" />
                <h3 className="font-bold text-blue-900">Focus Areas</h3>
              </div>
              <ul className="space-y-2 text-sm text-blue-800">
                {growthPlan?.focusAreas?.map((s: string, i: number) => (
                  <li key={i}>• {s}</li>
                )) || (
                    <>
                      <li>• Assignment turnaround time</li>
                      <li>• Interactive session frequency</li>
                      <li>• Resource accessibility</li>
                    </>
                  )}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center">
              <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" /> Quick Tips
            </h3>
            <div className="space-y-4">
              {growthPlan?.tips?.map((tip: any, i: number) => (
                <div key={i} className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-semibold text-gray-900">{tip.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{tip.description}</p>
                </div>
              )) || (
                  <>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-semibold text-gray-900">Interactive Polls</p>
                      <p className="text-xs text-gray-500 mt-1">Try using live polls during lectures to increase engagement.</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-semibold text-gray-900">Weekly Summaries</p>
                      <p className="text-xs text-gray-500 mt-1">Post a 5-minute summary video of the week's key topics.</p>
                    </div>
                  </>
                )}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
            <TrendingUp className="w-10 h-10 mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">Next Milestone</h3>
            <p className="text-indigo-100 text-sm">
              Reach a 4.5 average rating to unlock the "Master Educator" badge and featured profile.
            </p>
            <div className="mt-6 h-2 bg-indigo-400 rounded-full overflow-hidden">
              <div className="h-full bg-white w-3/4" />
            </div>
            <p className="text-xs mt-2 text-right">75% to goal</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIGrowthPlan;
