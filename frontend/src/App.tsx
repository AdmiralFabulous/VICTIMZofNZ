import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { useAuthStore } from './store/authStore';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmailAnalysis from './pages/EmailAnalysis';
import CreateStory from './pages/CreateStory';
import Stories from './pages/Stories';
import StoryDetail from './pages/StoryDetail';
import Directory from './pages/Directory';
import DepartmentDetail from './pages/DepartmentDetail';
import AgentDetail from './pages/AgentDetail';
import Profile from './pages/Profile';
import About from './pages/About';

function App() {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/about" element={<About />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/stories/:storyId" element={<StoryDetail />} />
            <Route path="/directory" element={<Directory />} />
            <Route path="/directory/departments/:departmentName" element={<DepartmentDetail />} />
            <Route path="/directory/agents/:agentId" element={<AgentDetail />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/email-analysis" element={
              <ProtectedRoute>
                <EmailAnalysis />
              </ProtectedRoute>
            } />
            <Route path="/create-story" element={
              <ProtectedRoute>
                <CreateStory />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

export default App;
