import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storyAPI, analysisAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [stories, setStories] = useState<any[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storiesRes, analysesRes] = await Promise.all([
        storyAPI.getMyStories(),
        analysisAPI.getHistory()
      ]);

      setStories(storiesRes.data.stories || []);
      setAnalyses(analysesRes.data.analyses || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
          <Link
            to="/email-analysis"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">Analyze Emails</h3>
              <p className="mt-1 text-sm text-gray-500">
                Connect Gmail and analyze your correspondence
              </p>
            </div>
          </Link>

          <Link
            to="/create-story"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">Share Story</h3>
              <p className="mt-1 text-sm text-gray-500">
                Document your experience publicly
              </p>
            </div>
          </Link>

          <Link
            to="/directory"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">Browse Directory</h3>
              <p className="mt-1 text-sm text-gray-500">
                Search departments and agents
              </p>
            </div>
          </Link>
        </div>

        {/* My Stories */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">My Stories</h2>
            <Link
              to="/create-story"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              Create New Story
            </Link>
          </div>

          {stories.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
              You haven't shared any stories yet.
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {stories.map((story) => (
                  <li key={story.id}>
                    <Link
                      to={`/stories/${story.id}`}
                      className="block hover:bg-gray-50 transition"
                    >
                      <div className="px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <p className="text-lg font-medium text-primary-600 truncate">
                            {story.title}
                          </p>
                          <div className="ml-2 flex-shrink-0 flex">
                            <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              {story.isPublic ? 'Public' : 'Private'}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex">
                            <p className="text-sm text-gray-500">
                              {story.departments?.length || 0} departments • {story.agents?.length || 0} agents
                            </p>
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                            <p>
                              {new Date(story.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Analysis History */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Analysis History</h2>

          {analyses.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
              No email analyses yet. Start by connecting your Gmail.
            </div>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              <ul className="divide-y divide-gray-200">
                {analyses.map((analysis) => (
                  <li key={analysis.id} className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Analyzed {analysis.emailCount} emails
                        </p>
                        <p className="text-sm text-gray-500">
                          Found {analysis.departmentSummary?.length || 0} departments and{' '}
                          {analysis.agentSummary?.length || 0} agents
                        </p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(analysis.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
