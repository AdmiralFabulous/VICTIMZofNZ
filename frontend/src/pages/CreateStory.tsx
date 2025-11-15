import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storyAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function CreateStory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isAnonymous: false,
    departments: [] as string[],
    agents: [] as { name: string; department: string }[],
    tags: [] as string[],
  });

  const [deptInput, setDeptInput] = useState('');
  const [agentInput, setAgentInput] = useState({ name: '', department: '' });
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.content) {
      toast.error('Title and content are required');
      return;
    }

    setLoading(true);
    try {
      const res = await storyAPI.createStory({
        ...formData,
        departments: formData.departments.map(d => ({ name: d })),
        agents: formData.agents,
      });

      toast.success('Story published successfully');
      navigate(`/stories/${res.data.storyId}`);
    } catch (error) {
      console.error('Error creating story:', error);
      toast.error('Failed to publish story');
    } finally {
      setLoading(false);
    }
  };

  const addDepartment = () => {
    if (deptInput && !formData.departments.includes(deptInput)) {
      setFormData({ ...formData, departments: [...formData.departments, deptInput] });
      setDeptInput('');
    }
  };

  const removeDepartment = (dept: string) => {
    setFormData({
      ...formData,
      departments: formData.departments.filter(d => d !== dept),
    });
  };

  const addAgent = () => {
    if (agentInput.name && agentInput.department) {
      setFormData({ ...formData, agents: [...formData.agents, agentInput] });
      setAgentInput({ name: '', department: '' });
    }
  };

  const removeAgent = (index: number) => {
    setFormData({
      ...formData,
      agents: formData.agents.filter((_, i) => i !== index),
    });
  };

  const addTag = () => {
    if (tagInput && !formData.tags.includes(tagInput)) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  return (
    <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Share Your Story</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Brief title for your story"
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700">
              Your Story
            </label>
            <textarea
              id="content"
              rows={12}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Describe your experience of systemic abuse..."
            />
          </div>

          {/* Departments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Government Departments Involved
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={deptInput}
                onChange={(e) => setDeptInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDepartment())}
                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., New Zealand Police"
              />
              <button
                type="button"
                onClick={addDepartment}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {formData.departments.map((dept) => (
                <span
                  key={dept}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                >
                  {dept}
                  <button
                    type="button"
                    onClick={() => removeDepartment(dept)}
                    className="ml-2 text-primary-600 hover:text-primary-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Agents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Individual Agents/Officers
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={agentInput.name}
                onChange={(e) => setAgentInput({ ...agentInput, name: e.target.value })}
                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Agent name"
              />
              <input
                type="text"
                value={agentInput.department}
                onChange={(e) => setAgentInput({ ...agentInput, department: e.target.value })}
                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Department"
              />
              <button
                type="button"
                onClick={addAgent}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                Add
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {formData.agents.map((agent, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-red-50 px-3 py-2 rounded-md"
                >
                  <div>
                    <p className="font-medium text-gray-900">{agent.name}</p>
                    <p className="text-sm text-gray-600">{agent.department}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAgent(idx)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (optional)
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., police brutality, false arrest"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-2 text-gray-600 hover:text-gray-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Anonymous Option */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isAnonymous"
              checked={formData.isAnonymous}
              onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="isAnonymous" className="ml-2 block text-sm text-gray-900">
              Post anonymously (your name will not be shown)
            </label>
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish Story'}
            </button>
          </div>
        </form>

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Legal Notice:</strong> You are responsible for the accuracy of your
                submission. This platform provides a space for victims to share their experiences.
                Ensure your story is truthful and based on your personal experience.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
