import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storyAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function StoryDetail() {
  const { storyId } = useParams();
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStory();
  }, [storyId]);

  const loadStory = async () => {
    if (!storyId) return;

    try {
      const res = await storyAPI.getStory(storyId);
      setStory(res.data.story);
    } catch (error) {
      console.error('Error loading story:', error);
      toast.error('Failed to load story');
    } finally {
      setLoading(false);
    }
  };

  const handleSupport = async () => {
    try {
      await storyAPI.supportStory(storyId!);
      setStory({ ...story, supportCount: (story.supportCount || 0) + 1 });
      toast.success('Support recorded');
    } catch (error) {
      console.error('Error supporting story:', error);
      toast.error('Failed to record support');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-gray-500">Story not found</p>
          <Link to="/stories" className="mt-4 text-primary-600 hover:text-primary-700">
            Back to stories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <article className="bg-white shadow rounded-lg overflow-hidden">
          {/* Header */}
          <div className="px-6 py-6 border-b border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{story.title}</h1>
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div>
                <span>By {story.authorName}</span>
                <span className="mx-2">•</span>
                <span>{new Date(story.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-4">
                <span>{story.viewCount || 0} views</span>
                <span>{story.supportCount || 0} supporters</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="prose max-w-none">
              <p className="whitespace-pre-wrap text-gray-700">{story.content}</p>
            </div>
          </div>

          {/* Departments */}
          {story.departments && story.departments.length > 0 && (
            <div className="px-6 py-4 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Departments Involved
              </h3>
              <div className="flex flex-wrap gap-2">
                {story.departments.map((dept: any) => (
                  <Link
                    key={dept.name}
                    to={`/directory/departments/${encodeURIComponent(dept.name)}`}
                    className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-primary-100 text-primary-800 hover:bg-primary-200"
                  >
                    {dept.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Agents */}
          {story.agents && story.agents.length > 0 && (
            <div className="px-6 py-4 bg-red-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Agents Identified
              </h3>
              <div className="space-y-2">
                {story.agents.map((agent: any, idx: number) => (
                  <div
                    key={idx}
                    className="border-l-4 border-red-500 pl-4 py-2 bg-white rounded"
                  >
                    <p className="font-medium text-gray-900">{agent.name}</p>
                    <p className="text-sm text-gray-600">{agent.department}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {story.tags && story.tags.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {story.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Support Button */}
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={handleSupport}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
            >
              Show Support
            </button>
          </div>
        </article>

        {/* Back Button */}
        <div className="mt-6">
          <Link
            to="/stories"
            className="inline-flex items-center text-primary-600 hover:text-primary-700"
          >
            <svg
              className="mr-2 h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to all stories
          </Link>
        </div>
      </div>
    </div>
  );
}
