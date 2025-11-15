import { useState } from 'react';
import { emailAPI, analysisAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function EmailAnalysis() {
  const [step, setStep] = useState<'connect' | 'fetch' | 'analyze' | 'results'>('connect');
  const [emails, setEmails] = useState<any[]>([]);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleConnectGmail = async () => {
    try {
      const res = await emailAPI.getAuthUrl();
      window.location.href = res.data.authUrl;
    } catch (error) {
      console.error('Error getting auth URL:', error);
      toast.error('Failed to connect Gmail');
    }
  };

  const handleFetchEmails = async () => {
    setLoading(true);
    try {
      const res = await emailAPI.fetchEmails(100);
      setEmails(res.data.emails || []);
      setStep('analyze');
      toast.success(`Fetched ${res.data.count} emails`);
    } catch (error: any) {
      console.error('Error fetching emails:', error);
      if (error.response?.status === 401) {
        toast.error('Please authorize Gmail access first');
        setStep('connect');
      } else {
        toast.error('Failed to fetch emails');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeEmails = async () => {
    setLoading(true);
    try {
      const res = await analysisAPI.analyzeEmails();
      setAnalysisResult(res.data.result);
      setStep('results');
      toast.success('Email analysis complete');
    } catch (error) {
      console.error('Error analyzing emails:', error);
      toast.error('Failed to analyze emails');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Email Analysis</h1>

        {/* Progress Steps */}
        <div className="mb-8">
          <nav aria-label="Progress">
            <ol className="flex items-center">
              {['Connect Gmail', 'Fetch Emails', 'Analyze', 'Results'].map((stepName, idx) => (
                <li key={stepName} className={`${idx !== 0 ? 'flex-1' : ''} relative`}>
                  {idx !== 0 && (
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="h-0.5 w-full bg-gray-200" />
                    </div>
                  )}
                  <div className="relative flex items-center justify-center">
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        ['connect', 'fetch', 'analyze', 'results'][idx] === step
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-300 text-gray-600'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </div>
                  <p className="text-xs text-center mt-2">{stepName}</p>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Step Content */}
        <div className="bg-white shadow rounded-lg p-6">
          {step === 'connect' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Your Gmail</h2>
              <p className="text-gray-600 mb-6">
                We need access to your Gmail to analyze correspondence with government agencies.
                Your emails are processed securely and never stored permanently.
              </p>
              <button
                onClick={handleConnectGmail}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
              >
                Authorize Gmail Access
              </button>
            </div>
          )}

          {step === 'fetch' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Fetch Your Emails</h2>
              <p className="text-gray-600 mb-6">
                We'll search for emails from New Zealand government departments and agencies.
              </p>
              <button
                onClick={handleFetchEmails}
                disabled={loading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Fetching...' : 'Fetch Emails'}
              </button>
            </div>
          )}

          {step === 'analyze' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Ready to Analyze {emails.length} Emails
              </h2>
              <p className="text-gray-600 mb-6">
                Our AI will identify government departments, agents, and patterns of abuse in your
                correspondence.
              </p>
              <div className="mb-6 max-h-64 overflow-y-auto">
                <ul className="divide-y divide-gray-200">
                  {emails.slice(0, 10).map((email) => (
                    <li key={email.id} className="py-2">
                      <p className="text-sm font-medium text-gray-900">{email.subject}</p>
                      <p className="text-xs text-gray-500">{email.from}</p>
                    </li>
                  ))}
                </ul>
                {emails.length > 10 && (
                  <p className="text-sm text-gray-500 mt-2">
                    ...and {emails.length - 10} more emails
                  </p>
                )}
              </div>
              <button
                onClick={handleAnalyzeEmails}
                disabled={loading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : 'Start Analysis'}
              </button>
            </div>
          )}

          {step === 'results' && analysisResult && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Analysis Results</h2>

              {/* Departments Found */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Departments Found ({analysisResult.departmentSummary?.length || 0})
                </h3>
                <div className="space-y-2">
                  {analysisResult.departmentSummary?.map((dept: any, idx: number) => (
                    <div key={idx} className="border-l-4 border-primary-500 pl-4 py-2">
                      <p className="font-medium text-gray-900">{dept.name}</p>
                      <p className="text-sm text-gray-600">
                        Mentioned {dept.mentionCount} time{dept.mentionCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agents Found */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Agents Identified ({analysisResult.agentSummary?.length || 0})
                </h3>
                <div className="space-y-2">
                  {analysisResult.agentSummary?.map((agent: any, idx: number) => (
                    <div key={idx} className="border-l-4 border-red-500 pl-4 py-2">
                      <p className="font-medium text-gray-900">{agent.name}</p>
                      <p className="text-sm text-gray-600">{agent.department}</p>
                      <p className="text-xs text-gray-500">
                        Mentioned {agent.mentionCount} time{agent.mentionCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4">
                <a
                  href="/create-story"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                >
                  Create Story from Analysis
                </a>
                <button
                  onClick={() => {
                    setStep('connect');
                    setEmails([]);
                    setAnalysisResult(null);
                  }}
                  className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Start New Analysis
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
