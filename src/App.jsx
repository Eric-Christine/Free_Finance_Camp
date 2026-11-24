import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { useAuth } from './context/AuthContext';

const Login = lazy(() => import('./components/auth/Login'));
const Map = lazy(() => import('./components/Map'));
const Lesson = lazy(() => import('./components/Lesson'));
const VocabReview = lazy(() => import('./components/VocabReview'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const PrivacyPage = lazy(() => import('./components/PrivacyPage'));
const CurriculumPage = lazy(() => import('./components/CurriculumPage'));
const ModuleDetailPage = lazy(() => import('./components/ModuleDetailPage'));
const LessonsHubPage = lazy(() => import('./components/LessonsHubPage'));
const LessonPreviewPage = lazy(() => import('./components/LessonPreviewPage'));
const ResourcesPage = lazy(() => import('./components/ResourcesPage'));
const InteractiveToolsPage = lazy(() => import('./components/InteractiveToolsPage'));
const InteractiveToolPlayer = lazy(() => import('./components/InteractiveToolPlayer'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div role="status">Checking sign-in…</div>;
  return user ? children : <Navigate to="/login" />;
}

function LessonRoute() {
  const { lessonId } = useParams();
  return <Lesson key={lessonId} />;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/curriculum" element={<CurriculumPage />} />
          <Route path="/curriculum/:moduleId" element={<ModuleDetailPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/lessons" element={<LessonsHubPage />} />
          <Route path="/lesson/:lessonId" element={<LessonPreviewPage />} />
          <Route path="/map" element={
            <PrivateRoute>
              <Map />
            </PrivateRoute>
          } />
          <Route path="/learn/:lessonId" element={
            <PrivateRoute>
              <LessonRoute />
            </PrivateRoute>
          } />
          <Route path="/vocab" element={
            <PrivateRoute>
              <VocabReview />
            </PrivateRoute>
          } />
          <Route path="/tools" element={<InteractiveToolsPage />} />
          <Route path="/tools/:widgetId" element={<InteractiveToolPlayer />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
