import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { directoryAPI } from '../services/api';

export default function Home() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    directoryAPI.getStats()
      .then(res => setStats(res.data.stats))
      .catch(err => console.error('Error fetching stats:', err));
  }, []);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-primary-700">
        <div className="max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Accountability for Systemic Abuse
          </h1>
          <p className="mt-6 text-xl text-primary-100 max-w-3xl">
            A platform for victims of systemic abuse in New Zealand to share their stories,
            identify perpetrators from government agencies, and create transparency through
            collective voice.
          </p>
          <div className="mt-10 flex space-x-4">
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-primary-50"
            >
              Share Your Story
            </Link>
            <Link
              to="/stories"
              className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-800 hover:bg-primary-900"
            >
              Read Stories
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="bg-gray-50 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Stories Shared
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {stats.totalStories}
                  </dd>
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Departments Documented
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {stats.totalDepartments}
                  </dd>
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Agents Identified
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {stats.totalAgents}
                  </dd>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-gray-500">
              Empower yourself through transparency and collective accountability
            </p>
          </div>

          <div className="mt-12">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-600 text-white">
                  <span className="text-xl font-bold">1</span>
                </div>
                <div className="mt-5">
                  <h3 className="text-lg font-medium text-gray-900">Sign In Securely</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Use Firebase OAuth to create a secure account
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-600 text-white">
                  <span className="text-xl font-bold">2</span>
                </div>
                <div className="mt-5">
                  <h3 className="text-lg font-medium text-gray-900">Analyze Your Emails</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Connect your Gmail to identify government correspondence using AI
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-600 text-white">
                  <span className="text-xl font-bold">3</span>
                </div>
                <div className="mt-5">
                  <h3 className="text-lg font-medium text-gray-900">Share Your Story</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Document your experience and identify perpetrators publicly
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-600 text-white">
                  <span className="text-xl font-bold">4</span>
                </div>
                <div className="mt-5">
                  <h3 className="text-lg font-medium text-gray-900">Create Accountability</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Build a searchable directory of systemic abuse by department and agent
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-700">
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Your voice matters.</span>
            <span className="block">Your story creates change.</span>
          </h2>
          <p className="mt-4 text-lg leading-6 text-primary-100">
            Join victims across New Zealand in documenting systemic abuse and demanding accountability
            from government institutions.
          </p>
          <Link
            to="/login"
            className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-600 bg-white hover:bg-primary-50 sm:w-auto"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
}
