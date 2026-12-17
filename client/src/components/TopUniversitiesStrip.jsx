import { useNavigate } from 'react-router-dom';

const UNIVERSITIES = [
  { label: 'IGNOU Distance', query: 'IGNOU' },
  { label: 'Madras University IDE', query: 'Madras University' },
  { label: 'Amity Online', query: 'Amity' },
  { label: 'Manipal Online', query: 'Manipal' },
  { label: 'Jain Online', query: 'Jain' },
  { label: 'LPU Distance', query: 'LPU' },
  { label: 'DU SOL', query: 'Delhi University' },
  { label: 'Mumbai University IDOL', query: 'Mumbai University' },
];

export default function TopUniversitiesStrip() {
  const navigate = useNavigate();

  return (
    <section style={styles.section} aria-label="Popular UGC-DEB Recognized Universities">
      <div className="container" style={styles.inner}>
        <div style={styles.labelWrap}>
          <span style={styles.badge}>UGC-DEB GUIDES</span>
          <span style={styles.heading}>Popular Universities Covered:</span>
        </div>
        <div style={styles.pills}>
          {UNIVERSITIES.map((u) => (
            <button
              key={u.label}
              type="button"
              onClick={() => navigate(`/blogs?search=${encodeURIComponent(u.query)}`)}
              className="uni-strip-pill"
              style={styles.pill}
            >
              🎓 {u.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    padding: '16px 0',
  },
  inner: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  labelWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    background: '#dbeafe',
    color: '#1d4ed8',
    fontSize: 11,
    fontWeight: 800,
    padding: '4px 9px',
    borderRadius: 6,
    letterSpacing: '0.4px',
  },
  heading: {
    fontSize: 13.5,
    fontWeight: 700,
    color: '#1e293b',
  },
  pills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    background: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: 9999,
    padding: '6px 13px',
    fontSize: 12.5,
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
  },
};
