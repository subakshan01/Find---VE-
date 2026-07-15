import { Helmet } from 'react-helmet-async';
import Navbar from '../../components/Navbar';
import Hero from './Hero';
import Stats from './Stats';
import HowItWorks from './HowItWorks';
import FeaturedEditors from './FeaturedEditors';
import FAQ from './FAQ';
import CTA from './CTA';
import Footer from './Footer';

const Home = () => {
  return (
    <div className="bg-bg min-h-screen text-text-main">
      <Helmet>
        <title>FindVE — Hire Top Video Editors for Your Next Project</title>
        <meta name="description" content="The premier marketplace built specifically for freelance video editors and content creators. Find, hire, and collaborate seamlessly." />
        <meta property="og:title" content="FindVE — Hire Top Video Editors" />
        <meta property="og:description" content="The premier marketplace built specifically for freelance video editors and content creators." />
      </Helmet>
      <Navbar />
      <Hero />
      <Stats />
      <HowItWorks />
      <FeaturedEditors />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
};

export default Home;
