import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { directoryAPI } from '../services/api';

export default function DepartmentDetail() {
  const { departmentName } = useParams();
  const [department, setDepartment] = useState<any>(null);
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDepartment();
  }, [departmentName]);

  const loadDepartment = async () => {
    if (!departmentName) return;

    try {
      const res = await directoryAPI.getDepartment(departmentName);
      setDepartment(res.data.department);
      setStories(res.data.stories || []);
    } catch (error) {
      console.error('Error loading department:', error);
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

  if (!department) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-gray-500">Department not found</p>
          <Link to="/directory" className="mt-4 text-primary-600 hover:text-primary-700">
            Back to directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Department Info */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{department.name}</h1>
          <p className="text-lg text-gray-600">
            {department.storyCount} {department.storyCount === 1 ? 'story' : 'stories'} of systemic abuse documented
          </p>
        </div>

        {/* Stories */}
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Related Stories</h2>

        {stories.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-6 text-center text-gray-500">
            No stories found for this department
          </div>
        ) : (
          <div className="space-y-4">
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
                  <p className="mt-2 text-gray-700 line-clamp-2">{story.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Back Button */}
        <div className="mt-6">
          <Link
            to="/directory"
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
            Back to directory
          </Link>
        </div>
      </div>
    </div>
  );
}
