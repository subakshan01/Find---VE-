import { useState } from 'react';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import api from '../lib/api';
import toast from 'react-hot-toast';

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
