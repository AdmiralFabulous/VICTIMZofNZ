import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storyAPI } from '../services/api';

export default function Stories() {
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    loadStories();
  }, [page]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await storyAPI.getPublicStories({ page, limit: 20 });
      setStories(res.data.stories || []);
      setHasMore(res.data.hasMore || false);
    } catch (error) {
      console.error('Error loading stories:', error);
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Victim Stories</h1>
          <Link
            to="/create-story"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            Share Your Story
          </Link>
        </div>

        {stories.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
            No stories have been shared yet. Be the first to speak out.
          </div>
        ) : (
          <div className="space-y-6">
            {stories.map((story) => (
              <div key={story.id} className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4">
                  <Link
                    to={`/stories/${story.id}`}
                    className="text-xl font-semibold text-primary-600 hover:text-primary-700"
                  >
                    {story.title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-500">
                    By {story.authorName} • {new Date(story.createdAt).toLocaleDateString()}
                  </p>
                  <p className="mt-4 text-gray-700 line-clamp-3">{story.content}</p>

                  {/* Departments and Agents */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {story.departments?.slice(0, 3).map((dept: any) => (
                      <span
                        key={dept.name}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-primary-100 text-primary-800"
                      >
                        {dept.name}
                      </span>
                    ))}
                    {story.agents?.length > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800">
                        {story.agents.length} agent{story.agents.length !== 1 ? 's' : ''} identified
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
                    <span>{story.viewCount || 0} views</span>
                    <span>•</span>
                    <span>{story.supportCount || 0} supporters</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {(page > 1 || hasMore) && (
          <div className="mt-8 flex justify-center space-x-4">
            {page > 1 && (
              <button
                onClick={() => setPage(page - 1)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Previous
              </button>
            )}
            {hasMore && (
              <button
                onClick={() => setPage(page + 1)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Next
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
