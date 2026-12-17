import { Link } from 'react-router-dom';
import { openCounsellingModal } from './CounsellingModal';

export default function MobileStickyBar() {
  return (
    <div className="mobile-sticky-cta-bar" role="region" aria-label="Quick Counselling Actions">
      <Link to="/blogs?category=Courses" className="mobile-sticky-secondary">
        <span>📚 Explore Courses</span>
      </Link>
      <button
        type="button"
        onClick={() => openCounsellingModal({ source: 'Mobile Sticky Bar' })}
        className="mobile-sticky-primary"
      >
        <span>🎓 Free Counselling</span>
      </button>
    </div>
  );
}
