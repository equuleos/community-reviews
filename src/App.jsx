import { HelmetProvider } from "react-helmet-async"
import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';

// Layout
import AppLayout from '@/components/layout/AppLayout';

// Auth Pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// Main Pages
import Home from '@/pages/Home';
import Forum from '@/pages/Forum';
import PostDetail from '@/pages/PostDetail';
import CreatePost from '@/pages/CreatePost';
import Reviews from '@/pages/Reviews';
import ReviewDetail from '@/pages/ReviewDetail';
import CreateReview from '@/pages/CreateReview';
import Surveys from '@/pages/Surveys';
import SurveyDetail from '@/pages/SurveyDetail';
import CreateSurvey from '@/pages/CreateSurvey';
import Profile from '@/pages/Profile';
import Messages from '@/pages/Messages';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';
import SearchResults from '@/pages/SearchResults';
import Bookmarks from '@/pages/Bookmarks';
import Feed from '@/pages/Feed';
import Communities from '@/pages/Communities';
import CommunityDetail from '@/pages/CommunityDetail';
import CreateCommunity from '@/pages/CreateCommunity';
import About from '@/pages/About';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import Contact from '@/pages/Contact';
import Admin from '@/pages/Admin';
import AdminRoute from '@/components/AdminRoute';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">C</span>
          </div>
          <div className="w-8 h-8 border-3 border-muted border-t-primary rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* App shell (Navbar + Footer) wraps both public and protected pages */}
      <Route element={<AppLayout />}>
        {/* Public routes — visitors can browse without logging in */}
        <Route path="/" element={<Home />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/review/:idOrSlug" element={<ReviewDetail />} />
        <Route path="/surveys" element={<Surveys />} />
        <Route path="/survey/:id" element={<SurveyDetail />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/communities" element={<Communities />} />
        <Route path="/community/:slug" element={<CommunityDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/contact" element={<Contact />} />

        {/* Protected routes — require login */}
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          <Route path="/create-post" element={<CreatePost />} />
          <Route path="/create-review" element={<CreateReview />} />
          <Route path="/create-survey" element={<CreateSurvey />} />
          <Route path="/create-community" element={<CreateCommunity />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <SonnerToaster position="bottom-right" />
        </QueryClientProvider>
      </AuthProvider>
    </HelmetProvider>
  )
}

export default App