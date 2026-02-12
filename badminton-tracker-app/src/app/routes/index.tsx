import { createBrowserRouter } from 'react-router-dom';
import { ConnectionPage } from './ConnectionPage.tsx';
import { DashboardPage } from './DashboardPage.tsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <ConnectionPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
]);
