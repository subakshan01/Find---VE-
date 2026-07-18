import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';

const PostJobRedirect = () => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/register');
    } else {
      navigate('/client/post-job');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-border-color border-t-text-main rounded-full animate-spin" />
        <p className="text-xs text-text-muted">Routing you to post a job...</p>
      </div>
    </div>
  );
};

export default PostJobRedirect;
