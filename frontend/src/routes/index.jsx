import { lazy } from 'react';
import { Link, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const Login = lazy(() => import('../pages/Auth/Login'));
const Signup = lazy(() => import('../pages/Auth/Signup'));
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'));
const Planner = lazy(() => import('../pages/IrrigationPlanner/Planner'));
const Profile = lazy(() => import('../pages/Profile/Profile'));
const WorkspacePage = lazy(() => import('../pages/WorkspacePage'));

const protectedPage = element => <ProtectedRoute>{element}</ProtectedRoute>;

function NotFound() {
  return (
    <main className="not-found-page">
      <span className="eyebrow">404 / PAGE NOT FOUND</span>
      <h1>This page isn’t part of your workspace.</h1>
      <p>The address may be incorrect, or the page may have moved.</p>
      <Link className="submit-btn" to="/dashboard">Return to dashboard</Link>
    </main>
  );
}

export const routes = [
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  { path: '/dashboard', element: protectedPage(<Dashboard />) },
  { path: '/irrigation', element: protectedPage(<Planner />) },
  { path: '/history', element: protectedPage(<WorkspacePage type="history" />) },
  { path: '/settings', element: protectedPage(<WorkspacePage type="settings" />) },
  { path: '/support', element: protectedPage(<WorkspacePage type="support" />) },
  { path: '/automation', element: protectedPage(<WorkspacePage type="automation" />) },
  { path: '/analysis', element: protectedPage(<WorkspacePage type="analysis" />) },
  { path: '/notifications', element: protectedPage(<WorkspacePage type="notifications" />) },
  { path: '/profile', element: protectedPage(<Profile />) },
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '*', element: <NotFound /> },
];
