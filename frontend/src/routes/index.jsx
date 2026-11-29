import { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const Login = lazy(() => import('../pages/Auth/Login'));
const Signup = lazy(() => import('../pages/Auth/Signup'));
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'));
const Planner = lazy(() => import('../pages/IrrigationPlanner/Planner'));
const Profile = lazy(() => import('../pages/Profile/Profile'));
const WorkspacePage = lazy(() => import('../pages/WorkspacePage'));

const protectedPage = element => <ProtectedRoute>{element}</ProtectedRoute>;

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
  { path: '*', element: <Navigate to="/dashboard" replace /> },
];
