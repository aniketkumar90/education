import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { openCounsellingModal } from './CounsellingModal';

const POPULAR_STREAMS = [
  { label: 'MBA', icon: '💼', query: 'MBA' },
  { label: 'MCA', icon: '💻', query: 'MCA' },
  { label: 'BBA', icon: '📊', query: 'BBA' },
  { label: 'BCA', icon: '🖥️', query: 'BCA' },
  { label: 'BA', icon: '📖', query: 'BA' },
  { label: 'MA', icon: '🎓', query: 'MA' },
  { label: 'B.Sc', icon: '🔬', query: 'BSc' },
  { label: 'M.Sc', icon: '⚗️', query: 'MSc' },
  { label: 'B.Com / M.Com', icon: '🧾', query: 'Com' },
];

const RECOMMENDATIONS = {
  '12th Pass': {
    'Management & Business': { title: 'BBA / B.Com (Distance or Online)', stream: 'Management', sub: 'BBA - Business Administration' },
    'IT & Software': { title: 'BCA / B.Sc IT (Online or ODL)', stream: 'IT & Computer Applications', sub: 'BCA - Computer Applications' },
    'Govt Exams & Arts': { title: 'BA General / BA Political Science (ODL)', stream: 'Arts & Humanities', sub: 'BA - Arts' },
    'Science & Healthcare': { title: 'B.Sc Non-Medical / B.Sc Botany / Allied Science', stream: 'Science', sub: 'BSc - General Science' },
  },
  'Graduate': {
    'Management & Business': { title: 'MBA (Finance / Marketing / HR / Operations)', stream: 'Management', sub: 'MBA - General Management' },
    'IT & Software': { title: 'MCA / M.Sc Information Technology', stream: 'IT & Computer Applications', sub: 'MCA - Computer Applications' },
    'Govt Exams & Arts': { title: 'MA Public Administration / MA Political Science / MA History', stream: 'Arts & Humanities', sub: 'MA - History' },
    'Science & Healthcare': { title: 'M.Sc Mathematics / M.Sc Chemistry / M.Sc Food & Nutrition', stream: 'Science', sub: 'MSc - Agriculture' },
  },
  'Working Professional': {
    'Management & Business': { title: 'Online MBA with Weekend Classes & EMI', stream: 'Management', sub: 'MBA - Finance' },
    'IT & Software': { title: 'Online MCA / M.Sc IT (Flexible Proctored Exams)', stream: 'IT & Computer Applications', sub: 'MSc - IT' },
    'Govt Exams & Arts': { title: 'MA Economics / MA Sociology (Flexible ODL)', stream: 'Arts & Humanities', sub: 'MA - Sociology' },
    'Science & Healthcare': { title: 'M.Com / PG Diploma / M.Sc Environmental & Quality Tracks', stream: 'Commerce', sub: 'M.Com - Accounting & Finance' },
  },
};

export default function EducationExplorer() {
  const navigate = useNavigate();
  const [qualification, setQualification] = useState('Graduate');
  const [goal, setGoal] = useState('Management & Business');

  const rec = RECOMMENDATIONS[qualification]?.[goal] || RECOMMENDATIONS.Graduate['Management & Business'];

  return (
    <section style={styles.section}>
      <div className="container">
        {/* ── 1. Quick Degree Stream Explorer ── */}
        <div style={styles.streamHeader}>
          <div>
            <span style={styles.eyebrow}>EXPLORE BY DEGREE</span>
            <h2 style={styles.heading}>Browse Courses &amp; Admission Guides 2026</h2>
          </div>
          <button
            type="button"
            onClick={() => openCounsellingModal({ source: 'Explore Section CTA' })}
            style={styles.outlineCta}
          >
            Need Help Choosing? Talk Free →
          </button>
        </div>

        <div style={styles.streamGrid}>
          {POPULAR_STREAMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(`/blogs?search=${encodeURIComponent(item.query)}`)}
              className="edu-stream-card"
              style={styles.streamCard}
            >
              <span style={styles.streamIcon}>{item.icon}</span>
              <span style={styles.streamLabel}>{item.label}</span>
            </button>
          ))}
        </div>

        {/* ── 2. Interactive Course & Free Counselling Finder ── */}
        <div style={styles.finderCard}>
          <div style={styles.finderLeft}>
            <span style={styles.finderBadge}>✨ 30-SECOND COURSE MATCHER</span>
            <h3 style={styles.finderTitle}>Not sure which university or degree fits you best?</h3>
            <p style={styles.finderDesc}>
              Select your current qualification and career goal to get a recommended distance/online track and a free 1-on-1 counselling callback.
            </p>
          </div>

          <div style={styles.finderRight}>
            <div style={styles.finderControls}>
              <div style={styles.controlGroup}>
                <label style={styles.controlLabel}>1. Your Qualification</label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  style={styles.select}
                >
                  <option value="12th Pass">12th Pass / Equivalent</option>
                  <option value="Graduate">Graduate (BA / BCom / BSc / BBA)</option>
                  <option value="Working Professional">Working Professional</option>
                </select>
              </div>
              <div style={styles.controlGroup}>
                <label style={styles.controlLabel}>2. Career Interest</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  style={styles.select}
                >
                  <option value="Management & Business">Management &amp; Business</option>
                  <option value="IT & Software">IT &amp; Software</option>
                  <option value="Govt Exams & Arts">Govt Exams &amp; Arts</option>
                  <option value="Science & Healthcare">Science &amp; Commerce</option>
                </select>
              </div>
            </div>

            <div style={styles.resultRow}>
              <div>
                <div style={styles.resultTag}>Recommended Track</div>
                <div style={styles.resultTitle}>{rec.title}</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  openCounsellingModal({
                    source: 'Course Matcher Widget',
                    course: rec.stream,
                    subCourse: rec.sub,
                  })
                }
                style={styles.finderBtn}
              >
                Get Free Counselling →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    padding: '36px 0 8px',
    background: '#ffffff',
  },
  streamHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  eyebrow: {
    display: 'inline-block',
    fontSize: 11.5,
    fontWeight: 800,
    color: '#2563eb',
    letterSpacing: '0.7px',
    marginBottom: 4,
  },
  heading: {
    fontSize: 'clamp(20px, 2.8vw, 26px)',
    fontWeight: 800,
    color: '#0e233d',
  },
  outlineCta: {
    background: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    borderRadius: 9999,
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
  streamGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
    gap: 10,
    marginBottom: 26,
  },
  streamCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '12px 10px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  streamIcon: {
    fontSize: 17,
  },
  streamLabel: {
    fontSize: 13.5,
    fontWeight: 700,
    color: '#0f172a',
  },
  finderCard: {
    background: 'linear-gradient(135deg, #0e233d 0%, #1e3a8a 100%)',
    borderRadius: 18,
    padding: '24px 26px',
    color: '#ffffff',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
    gap: 24,
    alignItems: 'center',
    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.14)',
  },
  finderLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  finderBadge: {
    display: 'inline-block',
    alignSelf: 'flex-start',
    background: 'rgba(255, 255, 255, 0.14)',
    border: '1px solid rgba(255, 255, 255, 0.24)',
    borderRadius: 9999,
    padding: '4px 11px',
    fontSize: 11,
    fontWeight: 700,
    color: '#bfdbfe',
  },
  finderTitle: {
    fontSize: 20,
    fontWeight: 800,
    lineHeight: 1.3,
    color: '#ffffff',
  },
  finderDesc: {
    fontSize: 13.5,
    lineHeight: 1.55,
    color: '#cbd5e1',
  },
  finderRight: {
    background: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.16)',
    borderRadius: 14,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  finderControls: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: 10,
  },
  controlGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },
  controlLabel: {
    fontSize: 11.5,
    fontWeight: 700,
    color: '#bfdbfe',
  },
  select: {
    width: '100%',
    padding: '9px 10px',
    borderRadius: 9,
    border: '1px solid rgba(255, 255, 255, 0.25)',
    background: '#ffffff',
    color: '#0f172a',
    fontSize: 13,
    fontWeight: 600,
    outline: 'none',
  },
  resultRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 10,
    borderTop: '1px solid rgba(255, 255, 255, 0.16)',
  },
  resultTag: {
    fontSize: 11,
    fontWeight: 700,
    color: '#93c5fd',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: '#ffffff',
  },
  finderBtn: {
    background: '#f59e0b',
    color: '#0f172a',
    border: 'none',
    borderRadius: 10,
    padding: '10px 18px',
    fontSize: 13.5,
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
  },
};
