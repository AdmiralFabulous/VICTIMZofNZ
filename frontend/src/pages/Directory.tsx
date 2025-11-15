import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { directoryAPI } from '../services/api';

export default function Directory() {
  const [tab, setTab] = useState<'departments' | 'agents'>('departments');
  const [departments, setDepartments] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'departments') {
        const res = await directoryAPI.searchDepartments(search, 'storyCount');
        setDepartments(res.data.departments || []);
      } else {
        const res = await directoryAPI.searchAgents(search, undefined, 'storyCount');
        setAgents(res.data.agents || []);
      }
    } catch (error) {
      console.error('Error loading directory data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Perpetrator Directory
        </h1>

        {/* Search */}
        <div className="mb-6">
          <div className="flex space-x-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search..."
              className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleSearch}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
            >
              Search
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setTab('departments')}
              className={`${
                tab === 'departments'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Departments
            </button>
            <button
              onClick={() => setTab('agents')}
              className={`${
                tab === 'agents'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Individual Agents
            </button>
          </nav>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            {tab === 'departments' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {departments.map((dept) => (
                  <Link
                    key={dept.id}
                    to={`/directory/departments/${encodeURIComponent(dept.name)}`}
                    className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {dept.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {dept.storyCount} {dept.storyCount === 1 ? 'story' : 'stories'} documented
                      </p>
                    </div>
                  </Link>
                ))}
                {departments.length === 0 && (
                  <div className="col-span-full text-center py-12 text-gray-500">
                    No departments found
                  </div>
                )}
              </div>
            )}

            {tab === 'agents' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                  {agents.map((agent) => (
                    <li key={agent.id}>
                      <Link
                        to={`/directory/agents/${agent.id}`}
                        className="block hover:bg-gray-50 transition"
                      >
                        <div className="px-4 py-4 sm:px-6">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="text-lg font-medium text-gray-900">
                                {agent.name}
                              </p>
                              <p className="text-sm text-gray-500">{agent.department}</p>
                            </div>
                            <div className="ml-2 flex-shrink-0">
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                {agent.storyCount} {agent.storyCount === 1 ? 'story' : 'stories'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {agents.length === 0 && (
                    <li className="text-center py-12 text-gray-500">No agents found</li>
                  )}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
