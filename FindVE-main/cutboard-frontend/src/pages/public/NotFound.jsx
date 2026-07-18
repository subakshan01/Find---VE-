import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-text-main">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
        <p className="text-text-muted mb-8 max-w-md mx-auto">
          We couldn't find the page you were looking for. It might have been moved or deleted.
        </p>
        <Link to="/" className="btn-primary">
          Return Home
        </Link>
      </div>
      <Footer />
    </div>
  );
};

export default NotFound;
