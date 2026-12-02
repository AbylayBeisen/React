import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { loadUserSpaceThunk } from "./store/userSpaceSlice";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Loader } from "./components/Loader";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { MentorsListPage } from "./pages/MentorsListPage";
import { MentorDetailsPage } from "./pages/MentorDetailsPage";
import { RequestsPage } from "./pages/RequestsPage";
import { OfflinePage } from "./pages/OfflinePage";
import { NotFoundPage } from "./pages/NotFoundPage";

const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((module) => ({ default: module.AboutPage }))
);
const LeadershipConsolePage = lazy(() =>
  import("./pages/LeadershipConsolePage").then((module) => ({
    default: module.LeadershipConsolePage
  }))
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage }))
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((module) => ({ default: module.ProfilePage }))
);

function AppContent() {
  const dispatch = useDispatch();
  const { user } = useAuth();

  useEffect(() => {
    dispatch(loadUserSpaceThunk(user?.uid || null));
  }, [dispatch, user?.uid]);

  return (
    <Suspense fallback={<Loader label="Loading page..." />}>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="mentors" element={<MentorsListPage />} />
          <Route path="mentors/:id" element={<MentorDetailsPage />} />
          <Route
            path="requests"
            element={
              <ProtectedRoute>
                <RequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="leadership"
            element={
              <ProtectedRoute>
                <LeadershipConsolePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="offline" element={<OfflinePage />} />
          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;