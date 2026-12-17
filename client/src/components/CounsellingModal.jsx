import { useState, useEffect } from 'react';
import axios from 'axios';

const SPECIALIZATIONS = {
  'Management': ['MBA - General Management', 'MBA - Finance', 'MBA - Marketing', 'MBA - Human Resource', 'BBA - Business Administration'],
  'IT & Computer Applications': ['MCA - Computer Applications', 'BCA - Computer Applications', 'MSc - IT', 'BSc - Computer Science'],
  'Science': ['MSc - Real Estate Valuation', 'MSc - Agriculture', 'MSc - Optometry', 'BSc - General Science'],
  'Arts & Humanities': ['MA - English Literature', 'MA - History', 'MA - Sociology', 'BA - Arts'],
  'Commerce': ['M.Com - Accounting & Finance', 'B.Com - General & Banking'],
  'Other Courses': ['Postgraduate Diploma', 'Certificate Program'],
};

export function openCounsellingModal(detail = {}) {
  window.dispatchEvent(new CustomEvent('open-counselling', { detail }));
}

export default function CounsellingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState('Counselling Popup Modal');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    studyMode: '',
    course: '',
    subCourse: '',
    admissionPlanning: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const handler = (e) => {
      const detail = e?.detail || {};
      if (detail.source) setSource(detail.source);
      if (detail.course) {
        setForm((prev) => ({ ...prev, course: detail.course, subCourse: detail.subCourse || '' }));
      }
      setSubmitted(false);
      setErrorMsg('');
      setIsOpen(true);
    };
    window.addEventListener('open-counselling', handler);
    return () => window.removeEventListener('open-counselling', handler);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'course') {
      setForm((prev) => ({ ...prev, course: value, subCourse: '' }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.name.trim() || !form.phone.trim()) {
      setErrorMsg('Please enter your name and phone number.');
      return;
    }
    setSubmitting(true);
    try {
      await axios.post('/api/inquiries', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        studyMode: form.studyMode,
        course: form.course,
        subCourse: form.subCourse,
        admissionPlanning: form.admissionPlanning,
        source,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.backdrop} onClick={() => setIsOpen(false)} role="dialog" aria-modal="true" aria-label="Free Admission Guidance">
      <div className="counselling-split-modal" style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setIsOpen(false)} style={styles.closeBtn} aria-label="Close modal">
          ✕
        </button>

        {/* Left Blue Info Panel */}
        <div className="counselling-split-left" style={styles.leftPanel}>
          <span style={styles.pill}>Free Guidance 2026</span>
          <h2 style={styles.title}>Get Free Admission Guidance</h2>
          <p style={styles.subtitle}>
            Compare fees, eligibility and last dates. Our counsellor will call you within 24 hours.
          </p>
          <ul style={styles.checkList}>
            <li style={styles.checkItem}>✓ UGC-DEB approved universities only</li>
            <li style={styles.checkItem}>✓ Free, no-obligation guidance</li>
            <li style={styles.checkItem}>✓ Help with documents and admission</li>
          </ul>
        </div>

        {/* Right Clean Form Panel */}
        <div style={styles.rightPanel}>
          {submitted ? (
            <div style={styles.successBox}>
              <div style={styles.successIcon}>✓</div>
              <h3 style={styles.successTitle}>Request Submitted!</h3>
              <p style={styles.successText}>
                Thank you, <strong>{form.name}</strong>. Our counsellor will call you on <strong>{form.phone}</strong> within 24 hours.
              </p>
              <button type="button" onClick={() => setIsOpen(false)} style={styles.submitBtn}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              {errorMsg && <div style={styles.errorBox}>{errorMsg}</div>}

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="YOUR NAME"
                required
                style={styles.input}
                aria-label="Your Name"
              />

              <div style={styles.phoneGroup}>
                <span style={styles.phonePrefix}>IN +91</span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="YOUR PHONE"
                  required
                  style={styles.phoneInput}
                  aria-label="Your Phone"
                />
              </div>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="YOUR EMAIL ID"
                style={styles.input}
                aria-label="Your Email ID"
              />

              <select name="studyMode" value={form.studyMode} onChange={handleChange} style={styles.select} aria-label="Preferred Study Mode">
                <option value="">PREFERRED STUDY MODE</option>
                <option value="Online Degree">Online Degree</option>
                <option value="Distance Learning (ODL)">Distance Learning (ODL)</option>
                <option value="Not Sure">Not Sure — Need Advice</option>
              </select>

              <select name="course" value={form.course} onChange={handleChange} style={styles.select} aria-label="Select Course">
                <option value="">SELECT COURSE</option>
                {Object.keys(SPECIALIZATIONS).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {form.course && (
                <select name="subCourse" value={form.subCourse} onChange={handleChange} style={styles.select} aria-label="Select Specialization">
                  <option value="">SELECT SPECIALIZATION</option>
                  {(SPECIALIZATIONS[form.course] || []).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              )}

              <select name="admissionPlanning" value={form.admissionPlanning} onChange={handleChange} style={styles.select} aria-label="Admission Planning">
                <option value="">ADMISSION PLANNING</option>
                <option value="Immediate (This Month)">Immediate (This Month)</option>
                <option value="2026 Session">2026 Session</option>
                <option value="Just Exploring">Just Exploring</option>
              </select>

              <button type="submit" disabled={submitting} style={styles.submitBtn}>
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.65)',
    backdropFilter: 'blur(4px)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modal: {
    width: '100%',
    maxWidth: 780,
    maxHeight: '92vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 16,
    boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.38)',
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '1fr 1.05fr',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: '1px solid #e2e8f0',
    background: '#ffffff',
    color: '#0f172a',
    fontSize: 14,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
    zIndex: 3,
  },
  leftPanel: {
    background: 'linear-gradient(155deg, #1d4ed8 0%, #1e40af 100%)',
    color: '#ffffff',
    padding: '36px 28px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  pill: {
    display: 'inline-block',
    alignSelf: 'flex-start',
    background: 'rgba(255, 255, 255, 0.18)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: 9999,
    padding: '5px 14px',
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 800,
    lineHeight: 1.22,
    marginBottom: 12,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#dbeafe',
    lineHeight: 1.6,
    marginBottom: 22,
  },
  checkList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 11,
    fontSize: 13.5,
    fontWeight: 500,
    color: '#eff6ff',
  },
  checkItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  rightPanel: {
    padding: '28px 24px 24px',
    background: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 11,
  },
  input: {
    width: '100%',
    padding: '11px 13px',
    borderRadius: 8,
    border: '1.5px solid #e2e8f0',
    fontSize: 13,
    color: '#0f172a',
    background: '#ffffff',
    outline: 'none',
  },
  phoneGroup: {
    display: 'flex',
    alignItems: 'center',
    border: '1.5px solid #e2e8f0',
    borderRadius: 8,
    overflow: 'hidden',
    background: '#ffffff',
  },
  phonePrefix: {
    padding: '11px 12px',
    fontSize: 12.5,
    fontWeight: 700,
    color: '#334155',
    background: '#f8fafc',
    borderRight: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  phoneInput: {
    flex: 1,
    padding: '11px 13px',
    border: 'none',
    fontSize: 13,
    color: '#0f172a',
    background: '#ffffff',
    outline: 'none',
  },
  select: {
    width: '100%',
    padding: '11px 12px',
    borderRadius: 8,
    border: '1.5px solid #e2e8f0',
    fontSize: 13,
    fontWeight: 500,
    color: '#1e293b',
    background: '#ffffff',
    outline: 'none',
  },
  submitBtn: {
    marginTop: 4,
    width: '100%',
    padding: '12px 18px',
    borderRadius: 8,
    border: 'none',
    background: '#c2410c',
    color: '#ffffff',
    fontSize: 14.5,
    fontWeight: 700,
    cursor: 'pointer',
  },
  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 12.5,
    fontWeight: 600,
  },
  successBox: {
    textAlign: 'center',
    padding: '20px 8px',
  },
  successIcon: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    background: '#dcfce7',
    color: '#15803d',
    fontSize: 22,
    fontWeight: 800,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 19,
    fontWeight: 800,
    color: '#0f172a',
    marginBottom: 8,
  },
  successText: {
    fontSize: 13.5,
    color: '#475569',
    lineHeight: 1.55,
    marginBottom: 16,
  },
};
