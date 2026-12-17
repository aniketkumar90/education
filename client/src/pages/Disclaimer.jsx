import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { openCounsellingModal } from '../components/CounsellingModal';

export default function Disclaimer() {
  useEffect(() => {
    document.title = 'Educational Disclaimer & Verification Notice | DL Education Connect';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div className="container" style={styles.headerInner}>
          <div style={styles.badge}>DISCLAIMER &amp; VERIFICATION NOTICE</div>
          <h1 style={styles.title}>Educational Disclaimer</h1>
          <p style={styles.subtitle}>
            Important information regarding university guides, admission dates, fees, and official verification.
          </p>
        </div>
      </div>

      <div className="container" style={styles.contentWrap}>
        <div style={styles.card}>
          <div style={styles.callout}>
            <p style={styles.leadText}>
              <strong>Disclaimer:</strong> We run an educational blog for informational guidance and do not claim 100% official accuracy. For verified and official details, please check the respective university&apos;s official website.
            </p>
          </div>

          <section style={styles.section}>
            <h2 style={styles.heading}>1. Independent Multi-University Information Portal</h2>
            <p style={styles.para}>
              At <strong>DL Education Connect</strong>, we publish informational blogs, admission overviews, eligibility summaries, fee estimates, and course guides covering multiple universities across India and abroad. Our goal is to help students and working professionals easily discover and compare distance and online education options in one place.
            </p>
          </section>

          <section style={styles.section}>
            <h2 style={styles.heading}>2. Information Compiled from External Sources — No 100% Accuracy Claim</h2>
            <p style={styles.para}>
              All admission dates, last dates, fee structures, syllabus details, and UGC-DEB updates published on our website are gathered from publicly available university notices, prospectuses, and educational reference sources. Because universities frequently revise admission deadlines, fee schedules, and eligibility rules without prior notice, <strong>we do not claim or guarantee 100% accuracy</strong> of the dates, fees, or details listed in any article.
            </p>
          </section>

          <section style={styles.section}>
            <h2 style={styles.heading}>3. Always Visit the Official University Website Before Admission or Payment</h2>
            <p style={styles.para}>
              Before submitting an admission form, uploading personal documents, or making any fee payment, every applicant is strongly advised to:
            </p>
            <ul style={styles.list}>
              <li>Visit the <strong>respective university&apos;s official website</strong> directly to verify the latest admission dates, fee structure, and eligibility criteria.</li>
              <li>Check the current session&apos;s <strong>UGC-DEB entitlement status</strong> for the specific course and university on the official UGC-DEB portal.</li>
              <li>Make fee payments <strong>only through the university&apos;s official admission portal</strong> or authorized payment channels.</li>
            </ul>
          </section>

          <section style={styles.section}>
            <h2 style={styles.heading}>4. Free Career &amp; Course Guidance</h2>
            <p style={styles.para}>
              Our free counselling support is intended purely to help students understand course options, eligibility, and general admission procedures. We are an independent educational guidance platform and not an official representative of any government or private university unless explicitly stated.
            </p>
          </section>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => openCounsellingModal({ source: 'Disclaimer Page CTA' })}
              style={styles.ctaBtn}
            >
              Get Free Counselling Guidance →
            </button>
            <Link to="/privacy-policy" style={styles.secondaryLink}>
              Read Privacy Policy
            </Link>
            <Link to="/" style={styles.secondaryLink}>
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    background: '#f8fafc',
    minHeight: '75vh',
    paddingBottom: 64,
  },
  header: {
    background: 'linear-gradient(135deg, #0e233d 0%, #1e3a8a 100%)',
    color: '#ffffff',
    padding: '44px 0 40px',
  },
  headerInner: {
    maxWidth: 860,
  },
  badge: {
    display: 'inline-block',
    background: 'rgba(255, 255, 255, 0.14)',
    border: '1px solid rgba(255, 255, 255, 0.25)',
    borderRadius: 9999,
    padding: '4px 12px',
    fontSize: 11.5,
    fontWeight: 700,
    letterSpacing: '0.6px',
    marginBottom: 12,
  },
  title: {
    fontSize: 'clamp(26px, 4vw, 36px)',
    fontWeight: 800,
    marginBottom: 8,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 15,
    color: '#dbeafe',
    lineHeight: 1.55,
  },
  contentWrap: {
    maxWidth: 860,
    marginTop: -20,
  },
  card: {
    background: '#ffffff',
    borderRadius: 16,
    border: '1px solid #e2e8f0',
    padding: '28px 28px 32px',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
  },
  callout: {
    background: '#eff6ff',
    borderLeft: '4px solid #2563eb',
    borderRadius: 10,
    padding: '16px 18px',
    marginBottom: 24,
  },
  leadText: {
    fontSize: 15,
    lineHeight: 1.65,
    color: '#1e293b',
  },
  section: {
    marginBottom: 22,
  },
  heading: {
    fontSize: 18,
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: 8,
  },
  para: {
    fontSize: 14.5,
    lineHeight: 1.7,
    color: '#475569',
  },
  list: {
    marginTop: 10,
    paddingLeft: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    fontSize: 14.5,
    lineHeight: 1.65,
    color: '#475569',
  },
  actions: {
    marginTop: 28,
    paddingTop: 20,
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
  },
  ctaBtn: {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: 10,
    padding: '11px 20px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  secondaryLink: {
    fontSize: 14,
    fontWeight: 600,
    color: '#2563eb',
    textDecoration: 'underline',
  },
};
