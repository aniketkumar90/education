import { openCounsellingModal } from './CounsellingModal';

const STATS = [
  { icon: '📚', value: '300+', label: 'Course & University Guides' },
  { icon: '🏛️', value: 'UGC-DEB', label: 'Approval Checklist Focus' },
  { icon: '🎓', value: '100% Free', label: '1-on-1 Career Counselling' },
  { icon: '🆔', value: 'ABC & DEB-ID', label: 'Step-by-Step Admission Help' },
];

export default function TrustStatsSection() {
  return (
    <section style={styles.section}>
      <div className="container">
        <div style={styles.box}>
          <div style={styles.topRow}>
            <div>
              <span style={styles.eyebrow}>WHY STUDENTS TRUST DL EDUCATION CONNECT</span>
              <h2 style={styles.title}>Compare Fees, Check Eligibility &amp; Get Unbiased Advice</h2>
            </div>
            <button
              type="button"
              onClick={() => openCounsellingModal({ source: 'Trust Section CTA' })}
              style={styles.ctaBtn}
            >
              Book Free Counselling Call →
            </button>
          </div>

          <div style={styles.grid}>
            {STATS.map((item) => (
              <div key={item.label} style={styles.statCard}>
                <div style={styles.icon}>{item.icon}</div>
                <div style={styles.val}>{item.value}</div>
                <div style={styles.lbl}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    padding: '8px 0 56px',
    background: '#ffffff',
  },
  box: {
    background: 'linear-gradient(180deg, #f8fafc 0%, #eff6ff 100%)',
    border: '1px solid #dbeafe',
    borderRadius: 18,
    padding: '28px 26px',
  },
  topRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 22,
  },
  eyebrow: {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 800,
    color: '#2563eb',
    letterSpacing: '0.6px',
    marginBottom: 4,
  },
  title: {
    fontSize: 'clamp(19px, 2.6vw, 24px)',
    fontWeight: 800,
    color: '#0e233d',
  },
  ctaBtn: {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: 10,
    padding: '11px 20px',
    fontSize: 13.5,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.25)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
    gap: 14,
  },
  statCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: '18px 16px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
  },
  icon: {
    fontSize: 24,
    marginBottom: 6,
  },
  val: {
    fontSize: 19,
    fontWeight: 800,
    color: '#0e233d',
    marginBottom: 3,
  },
  lbl: {
    fontSize: 13,
    color: '#475569',
    fontWeight: 500,
  },
};
