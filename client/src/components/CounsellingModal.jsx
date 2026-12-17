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
    studyMode: 'Online / Distance',
    course: '',
    subCourse: '',
    admissionPlanning: '2026 Session',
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
    <div style={styles.backdrop} onClick={() => setIsOpen(false)} role="dialog" aria-modal="true" aria-label="Free Counselling Form">
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setIsOpen(false)} style={styles.closeBtn} aria-label="Close counselling modal">
          ✕
        </button>

        {/* Top Education Header */}
        <div style={styles.header}>
          <span style={styles.pill}>🎓 100% Free Career Support</span>
          <h2 style={styles.title}>Book Your Free 1-on-1 Counselling</h2>
          <p style={styles.subtitle}>
            Get unbiased guidance on UGC-DEB approved universities, fee comparisons, eligibility &amp; ABC/DEB-ID steps.
          </p>
          <div style={styles.trustRow}>
            <span>✓ Zero Counselling Fee</span>
            <span>✓ 100+ Universities</span>
            <span>✓ No Spam Calls</span>
          </div>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {submitted ? (
            <div style={styles.successBox}>
              <div style={styles.successIcon}>✓</div>
              <h3 style={styles.successTitle}>Counselling Request Received!</h3>
              <p style={styles.successText}>
                Thank you, <strong>{form.name}</strong>! Our education counsellor will reach out to you shortly on <strong>{form.phone}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={styles.submitBtn}
              >
                Continue Exploring Courses
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              {errorMsg && <div style={styles.errorBox}>{errorMsg}</div>}

              <div style={styles.row2}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    required
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.row2}>
                <div style={styles.field}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Preferred Study Mode</label>
                  <select name="studyMode" value={form.studyMode} onChange={handleChange} style={styles.input}>
                    <option value="Online / Distance">Online / Distance (ODL)</option>
                    <option value="Online Degree">100% Online Degree</option>
                    <option value="Distance Learning">Distance Learning (ODL)</option>
                    <option value="Not Sure">Not Sure — Need Advice</option>
                  </select>
                </div>
              </div>

              <div style={styles.row2}>
                <div style={styles.field}>
                  <label style={styles.label}>Course Stream</label>
                  <select name="course" value={form.course} onChange={handleChange} style={styles.input}>
                    <option value="">Select Course Stream</option>
                    {Object.keys(SPECIALIZATIONS).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Specialization</label>
                  <select
                    name="subCourse"
                    value={form.subCourse}
                    onChange={handleChange}
                    disabled={!form.course}
                    style={styles.input}
                  >
                    <option value="">{form.course ? 'Select Specialization' : 'Select Stream First'}</option>
                    {(SPECIALIZATIONS[form.course] || []).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting} style={styles.submitBtn}>
                {submitting ? 'Submitting Request...' : 'Get Free Expert Callback →'}
              </button>
              <p style={styles.note}>
                By submitting, you request free educational guidance. Always verify official dates &amp; fees on the university website.
              </p>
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
    maxWidth: 540,
    maxHeight: '92vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 18,
    boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.35)',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.2)',
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 2,
  },
  header: {
    background: 'linear-gradient(135deg, #0e233d 0%, #1d4ed8 100%)',
    color: '#ffffff',
    padding: '24px 24px 20px',
  },
  pill: {
    display: 'inline-block',
    background: 'rgba(255, 255, 255, 0.16)',
    border: '1px solid rgba(255, 255, 255, 0.28)',
    borderRadius: 9999,
    padding: '4px 12px',
    fontSize: 11.5,
    fontWeight: 700,
    marginBottom: 10,
  },
  title: {
    fontSize: 21,
    fontWeight: 800,
    lineHeight: 1.25,
    marginBottom: 6,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 13.5,
    color: '#dbeafe',
    lineHeight: 1.5,
    marginBottom: 12,
  },
  trustRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    fontSize: 12,
    fontWeight: 600,
    color: '#93c5fd',
  },
  body: {
    padding: '20px 24px 24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  row2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 12,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },
  label: {
    fontSize: 12.5,
    fontWeight: 600,
    color: '#334155',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1.5px solid #e2e8f0',
    fontSize: 13.5,
    color: '#0f172a',
    background: '#f8fafc',
    outline: 'none',
  },
  submitBtn: {
    marginTop: 6,
    width: '100%',
    padding: '12px 18px',
    borderRadius: 10,
    border: 'none',
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    color: '#ffffff',
    fontSize: 14.5,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 6px 16px rgba(37, 99, 235, 0.28)',
  },
  note: {
    fontSize: 11.5,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 1.45,
  },
  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 13,
    fontWeight: 600,
  },
  successBox: {
    textAlign: 'center',
    padding: '16px 8px',
  },
  successIcon: {
    width: 48,
    height: 48,
    borderRadius: '50%',
    background: '#dcfce7',
    color: '#15803d',
    fontSize: 24,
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
    fontSize: 14,
    color: '#475569',
    lineHeight: 1.6,
    marginBottom: 18,
  },
};
