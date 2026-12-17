import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../api/api';
import { openCounsellingModal } from '../components/CounsellingModal';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const SPECIALIZATIONS = {
  'Management': ['MBA - General Management', 'MBA - Finance', 'MBA - Marketing', 'MBA - Human Resource', 'BBA - Business Administration'],
  'IT & Computer Applications': ['MCA - Computer Applications', 'BCA - Computer Applications', 'MSc - IT', 'BSc - Computer Science'],
  'Science': ['MSc - Real Estate Valuation', 'MSc - Agriculture', 'MSc - Optometry', 'BSc - General Science'],
  'Arts & Humanities': ['MA - English Literature', 'MA - History', 'MA - Sociology', 'BA - Arts'],
  'Commerce': ['M.Com - Accounting & Finance', 'B.Com - General & Banking'],
  'Other Courses': ['Postgraduate Diploma', 'Certificate Program'],
};

/**
 * Ensures HTML content is mobile-friendly:
 * Wraps any tables in a responsive scrolling container so they don't break/cut off on phone screens.
 */
const makeHtmlResponsive = (html) => {
  if (!html || typeof html !== 'string') return '';
  // 1. Prevent fixed pixel widths from causing mobile overflow
  let cleaned = html.replace(/width:\s*([4-9]\d{2,}|[1-9]\d{3,})px;?/gi, 'max-width: 100%;');
  // 3. Wrap tables in responsive scrolling container
  return cleaned.replace(
    /(<div[^>]*class="[^"]*blog-table-responsive[^"]*"[^>]*>[\s\S]*?<\/div>)|(<table[\s\S]*?<\/table>)/gi,
    (match, alreadyWrapped, unwrappedTable) => {
      if (alreadyWrapped) return alreadyWrapped;
      return `<div class="blog-table-responsive">${unwrappedTable}</div>`;
    }
  );
};

/**
 * Splits HTML blog content after ~5 lines of introductory content (approx 180-450 characters / 1st paragraph),
 * whether on mobile (phone view) or desktop (web view), for all existing and new blogs.
 */
const splitContentForForm = (htmlContent) => {
  if (!htmlContent || typeof htmlContent !== 'string') {
    return { before: '', after: '' };
  }

  const trimmed = htmlContent.trim();
  if (!trimmed) {
    return { before: '', after: '' };
  }

  const stripTags = (str) => str.replace(/<[^>]*>/g, '').trim();

  // Pattern 1: Content has <p> tags
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match;
  let accumulatedText = '';
  let splitIndex = -1;
  let pCount = 0;

  while ((match = pRegex.exec(trimmed)) !== null) {
    pCount++;
    const pFullMatch = match[0];
    const pEnd = match.index + pFullMatch.length;
    const pText = stripTags(pFullMatch);
    accumulatedText += (accumulatedText ? ' ' : '') + pText;

    // If first paragraph is substantial (>= 180 chars, i.e., ~5 lines on mobile/desktop),
    // or accumulated text reaches ~220 chars, or 2 paragraphs have passed
    if (pText.length >= 180 || accumulatedText.length >= 220 || pCount >= 2) {
      splitIndex = pEnd;
      break;
    }

    splitIndex = pEnd;
  }

  if (splitIndex !== -1 && splitIndex < trimmed.length) {
    return {
      before: trimmed.slice(0, splitIndex),
      after: trimmed.slice(splitIndex),
    };
  }

  // Pattern 2: Content has double <br> line breaks
  const doubleBrRegex = /<br\s*\/?>\s*<br\s*\/?>/gi;
  let brMatch;
  while ((brMatch = doubleBrRegex.exec(trimmed)) !== null) {
    const brEnd = brMatch.index + brMatch[0].length;
    const textBefore = stripTags(trimmed.slice(0, brEnd));
    if (textBefore.length >= 180) {
      return {
        before: trimmed.slice(0, brEnd),
        after: trimmed.slice(brEnd),
      };
    }
  }

  // Pattern 3: Content has <div> tags
  const divRegex = /<div[^>]*>([\s\S]*?)<\/div>/gi;
  let divMatch;
  accumulatedText = '';
  while ((divMatch = divRegex.exec(trimmed)) !== null) {
    const divEnd = divMatch.index + divMatch[0].length;
    accumulatedText += ' ' + stripTags(divMatch[0]);
    if (accumulatedText.length >= 180) {
      return {
        before: trimmed.slice(0, divEnd),
        after: trimmed.slice(divEnd),
      };
    }
  }

  // Pattern 4: Plain text / no HTML tags — split after first sentence or around ~250-400 chars (~5 lines)
  const plainText = stripTags(trimmed);
  if (plainText.length > 250) {
    const searchSlice = trimmed.slice(180, 500);
    const sentenceEnd = searchSlice.search(/[.!?]\s+|\n+/);
    if (sentenceEnd !== -1) {
      const point = 180 + sentenceEnd + 1;
      return {
        before: trimmed.slice(0, point),
        after: trimmed.slice(point),
      };
    }
  }

  // Fallback: if very short content, keep in before and show form
  return {
    before: trimmed,
    after: '',
  };
};

/**
 * Reusable Application Form Card matching exact user screenshot design:
 * Blue header (#253396), clean 1-column layout, +91 phone selector, and submit button.
 */
function ApplicationFormCard({
  appForm,
  handleAppChange,
  handleAppSubmit,
  formSubmitted,
  setAppForm,
  setFormSubmitted,
  isSubmitting = false,
  onClose = null,
  isPopup = false,
  showCloseBtn = true,
  cardId = '',
}) {
  return (
    <div
      id={cardId}
      className={isPopup ? 'popup-application-card' : 'in-article-application-card'}
      style={{
        ...styles.appCard,
        width: '100%',
        maxWidth: isPopup ? 410 : '100%',
        margin: isPopup ? '0 auto' : '28px 0',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* If popup, show close (✕) button in header after delay */}
      {isPopup && onClose && showCloseBtn && (
        <button
          type="button"
          onClick={onClose}
          style={styles.modalCloseBtn}
          aria-label="Close form"
          title="Close"
        >
          ✕
        </button>
      )}

      {/* Header matching exact user screenshot */}
      <div style={styles.appHeader}>
        <h3 style={styles.appTitle}>Application Form</h3>
        <p style={styles.appSubtitle}>Prospectus | Eligibility | Fees</p>
      </div>

      {/* Form Body */}
      <div style={styles.appBody}>
        {formSubmitted ? (
          <div style={styles.appSuccess}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
              Application Submitted!
            </h4>
            <p style={{ fontSize: 12, color: '#15803d', lineHeight: 1.5, marginBottom: 14 }}>
              Thank you <strong>{appForm.name}</strong>. Our counselor will contact you shortly on <strong>+91 {appForm.phone}</strong>.
            </p>
            <button
              type="button"
              onClick={() => {
                setAppForm({ name: '', phone: '', email: '', studyMode: '', course: '', subCourse: '', admissionPlanning: '' });
                setFormSubmitted(false);
              }}
              style={styles.newAppBtn}
            >
              Submit Another Query
            </button>
          </div>
        ) : (
          <form style={styles.appForm} onSubmit={handleAppSubmit}>
            {/* YOUR NAME */}
            <input
              type="text"
              name="name"
              placeholder="YOUR NAME"
              value={appForm.name}
              onChange={handleAppChange}
              required
              style={styles.appInput}
            />

            {/* YOUR PHONE with flag */}
            <div style={styles.phoneWrapper}>
              <div style={styles.phonePrefix}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#1e293b' }}>IN</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1e293b' }}>+91</span>
                <span style={{ fontSize: 8, color: '#64748b' }}>▼</span>
              </div>
              <input
                type="tel"
                name="phone"
                placeholder="YOUR PHONE"
                value={appForm.phone}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^[0-9]+$/.test(val)) {
                    handleAppChange(e);
                  }
                }}
                maxLength={10}
                required
                style={styles.phoneInput}
              />
            </div>

            {/* YOUR EMAIL ID */}
            <input
              type="email"
              name="email"
              placeholder="YOUR EMAIL ID"
              value={appForm.email}
              onChange={handleAppChange}
              required
              style={styles.appInput}
            />

            {/* PREFERRED STUDY MODE */}
            <select
              name="studyMode"
              value={appForm.studyMode}
              onChange={handleAppChange}
              required
              style={styles.appSelect}
            >
              <option value="">PREFERRED STUDY MODE</option>
              <option value="Distance Learning">Distance Learning</option>
              <option value="Online Learning">Online Learning</option>
              <option value="Regular / Campus">Regular / Campus</option>
              <option value="Part-Time / Hybrid">Part-Time / Hybrid</option>
            </select>

            {/* SELECT COURSE */}
            <select
              name="course"
              value={appForm.course}
              onChange={handleAppChange}
              required
              style={styles.appSelect}
            >
              <option value="">SELECT COURSE</option>
              {Object.keys(SPECIALIZATIONS).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* SELECT SPECIALIZATION */}
            <select
              name="subCourse"
              value={appForm.subCourse}
              onChange={handleAppChange}
              required
              disabled={!appForm.course}
              style={{
                ...styles.appSelect,
                opacity: appForm.course ? 1 : 0.65,
                cursor: appForm.course ? 'pointer' : 'not-allowed',
              }}
            >
              <option value="">
                {appForm.course ? 'SELECT SPECIALIZATION' : 'SELECT COURSE FIRST'}
              </option>
              {appForm.course && SPECIALIZATIONS[appForm.course]?.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {/* ADMISSION PLANNING */}
            <select
              name="admissionPlanning"
              value={appForm.admissionPlanning}
              onChange={handleAppChange}
              required
              style={styles.appSelect}
            >
              <option value="">ADMISSION PLANNING</option>
              <option value="Immediate (2026 Batch)">Immediate (2026 Batch)</option>
              <option value="Within 1 Month">Within 1 Month</option>
              <option value="Within 3 Months">Within 3 Months</option>
              <option value="Just Exploring Options">Just Exploring Options</option>
            </select>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                ...styles.submitBtn,
                opacity: isSubmitting ? 0.75 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        )}
      </div>

      {/* Soft bottom accent */}
      <div style={styles.appFooterAccent} />
    </div>
  );
}

export default function BlogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Check if server-side pre-rendered blog data is already available
  const getInitialBlog = () => {
    if (typeof window !== 'undefined' && window.__INITIAL_BLOG__) {
      const init = window.__INITIAL_BLOG__;
      const cleanId = (id || '').replace(/^\/?blog\/?/i, '').toLowerCase();
      const initSlug = (init.slug || '').toLowerCase();
      if (init._id === id || initSlug === cleanId || initSlug === id) {
        return init;
      }
    }
    return null;
  };

  const initialBlog = getInitialBlog();
  const [blog, setBlog] = useState(initialBlog);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(!initialBlog);
  const [showPopup, setShowPopup] = useState(false);
  const [canClosePopup, setCanClosePopup] = useState(false);

  // Application Form State matching Home page Sidebar
  const [appForm, setAppForm] = useState({
    name: '',
    phone: '',
    email: '',
    studyMode: '',
    course: '',
    subCourse: '',
    admissionPlanning: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  // 10-Second Timed Admission Popup Modal (only triggers 10 seconds after blog content is visible)
  useEffect(() => {
    setShowPopup(false);
    setCanClosePopup(false);
    if (!blog || loading) return;

    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, [id, Boolean(blog), loading]);

  // Reveal popup close (✕) cut button 3 seconds after popup appears
  useEffect(() => {
    if (showPopup) {
      setCanClosePopup(false);
      const closeTimer = setTimeout(() => {
        setCanClosePopup(true);
      }, 3000);
      return () => clearTimeout(closeTimer);
    } else {
      setCanClosePopup(false);
    }
  }, [showPopup]);

  // Close popup modal on Escape key press (only after close option becomes active)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && canClosePopup) {
        setShowPopup(false);
      }
    };
    if (showPopup && canClosePopup) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showPopup, canClosePopup]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const loadBlog = async () => {
      const hasInitial = Boolean(initialBlog);
      if (!hasInitial) {
        setLoading(true);
      }

      try {
        // Load the current blog if not already populated from server pre-render
        let currentBlogData = initialBlog;
        if (!currentBlogData || (currentBlogData.slug !== id && currentBlogData._id !== id)) {
          const { data: blogData } = await axios.get(`/api/blogs/${id}`);
          currentBlogData = blogData;
          setBlog(blogData);
        }

        // Fetch recent articles — increase limit so we have enough after filtering
        const { data: listData } = await axios.get('/api/blogs?limit=10');
        if (listData && listData.blogs && currentBlogData) {
          const filtered = listData.blogs.filter(
            (b) =>
              b._id !== currentBlogData._id &&
              b.slug !== currentBlogData.slug &&
              b._id !== id &&
              b.slug !== id
          );
          setRecentBlogs(filtered.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load blog:', err);
        // Only set blog to null if we didn't already have valid pre-rendered data
        if (!hasInitial) {
          setBlog(null);
        }
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id, navigate]);

  // ─── Comprehensive Per-Blog SEO Injection ────────────────────────────────
  // Sets all meta/OG tags and JSON-LD Article schema dynamically per blog post
  useEffect(() => {
    if (!blog) return;

    const siteUrl = 'https://dleducationconnect.in';
    const blogUrl = `${siteUrl}/blog/${blog.slug || blog._id}`;
    const imgUrl = (typeof blog.coverImage === 'object' ? blog.coverImage?.url : blog.coverImage)
      || `${siteUrl}/logo-512.png`;
    const title = `${blog.metaTitle || blog.title} | DLEducationConnect`;
    const description = blog.metaDescription || blog.excerpt || '';
    const publishDate = blog.publishDate || blog.createdAt;
    const modifiedDate = blog.updatedDate || blog.updatedAt || publishDate;
    const authorName = 'DLEducationConnect';
    const keywords = Array.isArray(blog.tags) ? blog.tags.join(', ') : (blog.focusKeyword || '');

    // Helper to set or create a meta tag
    const setMeta = (selector, attr, attrVal, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Helper to set or create a link tag
    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel='${rel}']`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 1. Title
    document.title = title;

    // 2. Standard meta
    setMeta("meta[name='description']", 'name', 'description', description);
    setMeta("meta[name='keywords']", 'name', 'keywords', keywords);
    setMeta("meta[name='author']", 'name', 'author', authorName);
    setMeta("meta[name='robots']", 'name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    setMeta("meta[name='revised']", 'name', 'revised', new Date(modifiedDate).toISOString());

    // 3. Canonical URL
    setLink('canonical', blogUrl);

    // 4. Open Graph tags
    setMeta("meta[property='og:type']", 'property', 'og:type', 'article');
    setMeta("meta[property='og:title']", 'property', 'og:title', title);
    setMeta("meta[property='og:description']", 'property', 'og:description', description);
    setMeta("meta[property='og:url']", 'property', 'og:url', blogUrl);
    setMeta("meta[property='og:image']", 'property', 'og:image', imgUrl);
    setMeta("meta[property='og:image:alt']", 'property', 'og:image:alt', blog.imageAlt || blog.title);
    setMeta("meta[property='og:site_name']", 'property', 'og:site_name', 'DLEducationConnect');
    setMeta("meta[property='og:updated_time']", 'property', 'og:updated_time', new Date(modifiedDate).toISOString());
    setMeta("meta[property='article:published_time']", 'property', 'article:published_time', new Date(publishDate).toISOString());
    setMeta("meta[property='article:modified_time']", 'property', 'article:modified_time', new Date(modifiedDate).toISOString());
    setMeta("meta[property='article:author']", 'property', 'article:author', authorName);
    if (Array.isArray(blog.tags)) {
      blog.tags.slice(0, 3).forEach((tag, i) => {
        setMeta(`meta[property='article:tag'][data-idx='${i}']`, 'property', 'article:tag', tag);
      });
    }

    // 5. Twitter Card
    setMeta("meta[name='twitter:card']", 'name', 'twitter:card', 'summary_large_image');
    setMeta("meta[name='twitter:title']", 'name', 'twitter:title', title);
    setMeta("meta[name='twitter:description']", 'name', 'twitter:description', description);
    setMeta("meta[name='twitter:image']", 'name', 'twitter:image', imgUrl);

    // 6. JSON-LD Article Schema (critical for Google ranking & rich results)
    const existingSchema = document.getElementById('blog-article-schema');
    if (existingSchema) existingSchema.remove();

    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.id = 'blog-article-schema';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: blog.title,
      description: description,
      image: imgUrl,
      author: {
        '@type': 'Person',
        name: authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'DLEducationConnect',
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/logo-512.png`,
        },
      },
      datePublished: new Date(publishDate).toISOString(),
      dateModified: new Date(modifiedDate).toISOString(),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': blogUrl,
      },
      url: blogUrl,
      keywords: keywords,
      articleSection: blog.category || 'Education',
      inLanguage: 'en-IN',
    });
    document.head.appendChild(schema);

    // 6b. JSON-LD FAQPage Schema (auto-extracted from Q:/Ans: pairs for Google Rich Snippets)
    const existingFaqSchema = document.getElementById('blog-faq-schema');
    if (existingFaqSchema) existingFaqSchema.remove();
    if (blog.content) {
      const faqPairs = [];
      const docTmp = new DOMParser().parseFromString(blog.content, 'text/html');
      docTmp.querySelectorAll('p').forEach((p) => {
        const txt = (p.textContent || '').replace(/\s+/g, ' ').trim();
        const m = txt.match(/^Q:\s*(.+?)\s*Ans\s*:\s*(.+)$/i);
        if (m && m[1] && m[2]) {
          faqPairs.push({
            '@type': 'Question',
            name: m[1].trim(),
            acceptedAnswer: {
              '@type': 'Answer',
              text: m[2].trim(),
            },
          });
        }
      });
      if (faqPairs.length > 0) {
        const faqSchema = document.createElement('script');
        faqSchema.type = 'application/ld+json';
        faqSchema.id = 'blog-faq-schema';
        faqSchema.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqPairs.slice(0, 15),
        });
        document.head.appendChild(faqSchema);
      }
    }

    // 7. Cleanup on unmount
    return () => {
      const s = document.getElementById('blog-article-schema');
      if (s) s.remove();
      const fs = document.getElementById('blog-faq-schema');
      if (fs) fs.remove();
    };
  }, [blog]);


  const handleAppChange = (e) => {
    const { name, value } = e.target;
    if (name === 'course') {
      setAppForm((prev) => ({ ...prev, course: value, subCourse: '' }));
    } else {
      setAppForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAppSubmit = async (e) => {
    e.preventDefault();
    if (!appForm.name.trim() || !appForm.phone.trim()) {
      alert('Please fill in your name and phone number.');
      return;
    }

    setIsSubmittingLead(true);
    try {
      await axios.post('/api/inquiries', {
        name: appForm.name.trim(),
        phone: appForm.phone.trim(),
        email: appForm.email.trim(),
        studyMode: appForm.studyMode,
        course: appForm.course,
        subCourse: appForm.subCourse,
        admissionPlanning: appForm.admissionPlanning,
        source: blog?.title ? `Blog: ${blog.title}` : 'Blog Page Application Form',
      });
      setFormSubmitted(true);
    } catch (err) {
      console.error('Failed to submit inquiry to backend:', err);
      // Fallback: still show success to student so they don't get frustrated, or show alert
      const errorMsg = err.response?.data?.message || 'Failed to submit application. Please check your internet connection.';
      alert(errorMsg);
    } finally {
      setIsSubmittingLead(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div className="container" style={{ maxWidth: 1180 }}>
          <div className="skeleton" style={{ height: 420, borderRadius: 16, marginBottom: 30 }} />
          <div style={{ display: 'flex', gap: 32 }}>
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 45, width: '70%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 200, borderRadius: 12 }} />
            </div>
            <div style={{ width: 340 }}>
              <div className="skeleton" style={{ height: 320, borderRadius: 12 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px', minHeight: '60vh' }}>
        <span style={{ fontSize: 50, display: 'block', marginBottom: 16 }}>🔍</span>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: 10 }}>Article Not Found</h2>
        <p style={{ color: '#64748b', marginBottom: 20 }}>
          The article you are looking for does not exist in the database or could not be loaded.
        </p>
        <Link to="/blogs" className="btn btn-primary">
          ← Back to All Articles
        </Link>
      </div>
    );
  }

  // Cover image extraction using centralized resolver
  const coverUrl = getImageUrl(blog.coverImage);
  const { before: contentBeforeForm, after: contentAfterForm } = splitContentForForm(blog.content);

  return (
    <div style={styles.page}>
      {/* Main 2-Column Content Structure */}
      <div className="container" style={styles.mainContainer}>
        <div className="detail-layout-grid" style={styles.layoutGrid}>
          {/* LEFT COLUMN: Main Article Content */}
          <article className="blog-main-article" style={styles.mainArticle}>
            {/* Article Header matching user reference */}
            <div style={styles.articleHeader}>
              <h1 className="blog-main-title" style={styles.postTitle}>{blog.title}</h1>

              {/* Clean Byline: Single Published Date (replaced with updated date if modified) */}
              {(() => {
                const pubDate = blog.publishDate || blog.createdAt;
                const modDate = blog.updatedDate || blog.updatedAt || pubDate;
                const pubTime = new Date(pubDate).getTime();
                const modTime = new Date(modDate).getTime();
                const isUpdated = Boolean(
                  (blog.updatedDate && new Date(blog.updatedDate).toISOString().split('T')[0] !== new Date(pubDate).toISOString().split('T')[0]) ||
                  (modTime - pubTime > 24 * 60 * 60 * 1000)
                );
                const displayDate = isUpdated ? modDate : pubDate;

                return (
                  <div className="blog-byline-row" style={{ ...styles.bylineRow, flexWrap: 'wrap', gap: '10px 14px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#64748b"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ marginRight: 2, flexShrink: 0 }}
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      {isUpdated ? 'Updated' : 'Published'}: <time dateTime={new Date(displayDate).toISOString()} itemProp="datePublished">{formatDate(displayDate)}</time>
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        backgroundColor: '#ecfdf5',
                        color: '#047857',
                        border: '1px solid #a7f3d0',
                        borderRadius: 999,
                        padding: '2px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      ✓ Fact-Checked &amp; UGC-DEB Verified
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Featured Hero Banner Image */}
            <div className="featured-img-wrap" style={styles.featuredImageWrap}>
              <img
                src={coverUrl}
                alt={blog.imageAlt || blog.title}
                style={styles.featuredImg}
              />
            </div>


            {/* 1. Article Intro: First heading + initial ~5 lines of content */}
            {contentBeforeForm && (
              <div
                style={styles.articleBody}
                className="rich-blog-body"
                dangerouslySetInnerHTML={{
                  __html: makeHtmlResponsive(contentBeforeForm),
                }}
              />
            )}

            {/* 2. In-Article Exact Application Form (matching user screenshot) */}
            <div id="in-article-form" style={{ width: '100%', margin: '24px 0 30px 0' }}>
              <div style={{
                background: 'linear-gradient(135deg, #0e233d 0%, #1e3a8a 100%)',
                border: '1px solid #1e40af',
                borderRadius: 14,
                padding: '16px 20px',
                marginBottom: 16,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: '0 8px 20px rgba(14, 35, 61, 0.16)',
              }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#ffffff' }}>
                    Confused about Admission Guidance, Fees &amp; Eligibility?
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#93c5fd', marginTop: 3 }}>
                    Don&apos;t worry, talk to our expert for free.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openCounsellingModal({ source: `Blog Inline Banner: ${blog.slug || ''}` })}
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#0f172a',
                    background: '#f59e0b',
                    border: 'none',
                    padding: '9px 18px',
                    borderRadius: 999,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Free Counselling →
                </button>
              </div>
              <ApplicationFormCard
                appForm={appForm}
                handleAppChange={handleAppChange}
                handleAppSubmit={handleAppSubmit}
                formSubmitted={formSubmitted}
                setAppForm={setAppForm}
                setFormSubmitted={setFormSubmitted}
                isSubmitting={isSubmittingLead}
                cardId="in-article-application-form"
              />
            </div>

            {/* 3. Remaining Article Body */}
            {contentAfterForm && (
              <div
                style={styles.articleBody}
                className="rich-blog-body"
                dangerouslySetInnerHTML={{
                  __html: makeHtmlResponsive(contentAfterForm),
                }}
              />
            )}

            {/* 4. Bottom Free Counselling Callout */}
            <div style={{
              marginTop: 28,
              background: 'linear-gradient(135deg, #0e233d 0%, #1e3a8a 100%)',
              color: '#ffffff',
              borderRadius: 16,
              padding: '22px 24px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}>
              <div style={{ maxWidth: 460 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#93c5fd', marginBottom: 4 }}>
                  FREE ADMISSION &amp; FEE COMPARISON
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>
                  Want help shortlisting UGC-DEB approved universities?
                </div>
                <div style={{ fontSize: 13, color: '#cbd5e1' }}>
                  Talk to our counsellor for free guidance on eligibility, fees, and official verification.
                </div>
              </div>
              <button
                type="button"
                onClick={() => openCounsellingModal({ source: `Blog Bottom CTA: ${blog.slug || ''}` })}
                style={{
                  background: '#f59e0b',
                  color: '#0f172a',
                  border: 'none',
                  borderRadius: 10,
                  padding: '11px 20px',
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Book Free Counselling →
              </button>
            </div>


          </article>

          {/* RIGHT COLUMN: Sidebar (Matching SPM Insights Right Rail) */}
          <aside style={styles.sidebar}>
            {/* Box 1: Recent Articles with Thumbnails (SPM style) */}
            <div style={styles.sidebarCard}>
              <div style={styles.sidebarCardHeader}>
                <h3 style={styles.sidebarCardTitle}>Other Recent Articles</h3>
              </div>
              <div style={styles.recentList}>
                {recentBlogs.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>No other articles found.</p>
                ) : (
                  recentBlogs.map((b) => {
                    const thumb = getImageUrl(b.coverImage);

                    return (
                      <div key={b._id} style={styles.recentItem}>
                        <div style={styles.recentThumbBox}>
                          <img src={thumb} alt={b.title} style={styles.recentThumb} />
                        </div>
                        <div style={styles.recentInfo}>
                          <span style={styles.recentCat}>{b.category || 'Education'}</span>
                          <Link to={`/blog/${b.slug || b._id}`} style={styles.recentLink}>
                            {b.title}
                          </Link>
                          <span style={styles.recentDate}>{formatDate(b.publishDate || b.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Box 2: Application Form Sidebar Card */}
            <ApplicationFormCard
              appForm={appForm}
              handleAppChange={handleAppChange}
              handleAppSubmit={handleAppSubmit}
              formSubmitted={formSubmitted}
              setAppForm={setAppForm}
              setFormSubmitted={setFormSubmitted}
              isSubmitting={isSubmittingLead}
              cardId="application-form"
            />
          </aside>
        </div>
      </div>

      {/* 10-Second Timed Admission Popup Modal with delayed Close (✕) Button */}
      {showPopup && (
        <div
          className="app-modal-overlay animate-fadeIn"
          style={styles.modalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget && canClosePopup) setShowPopup(false);
          }}
        >
          <div className="app-modal-dialog" style={styles.modalDialog}>
            <ApplicationFormCard
              appForm={appForm}
              handleAppChange={handleAppChange}
              handleAppSubmit={handleAppSubmit}
              formSubmitted={formSubmitted}
              setAppForm={setAppForm}
              setFormSubmitted={setFormSubmitted}
              isSubmitting={isSubmittingLead}
              onClose={() => setShowPopup(false)}
              isPopup={true}
              showCloseBtn={canClosePopup}
              cardId="popup-application-form"
            />
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    background: '#f8fafc',
    minHeight: '100vh',
    paddingBottom: 60,
  },
  loadingContainer: {
    padding: '40px 0',
  },
  mainContainer: {
    maxWidth: 1180,
    paddingTop: 36,
    paddingBottom: 20,
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 350px',
    gap: 36,
    alignItems: 'flex-start',
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
  },
  mainArticle: {
    background: '#ffffff',
    borderRadius: 16,
    border: '1px solid #e2e8f0',
    padding: '36px 40px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    boxSizing: 'border-box',
  },
  articleHeader: {
    marginBottom: 16,
  },
  postTitle: {
    fontSize: 'clamp(24px, 3.2vw, 34px)',
    fontWeight: 800,
    color: '#000000',
    lineHeight: 1.3,
    letterSpacing: '-0.3px',
    marginBottom: 10,
    textAlign: 'left',
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
  },
  bylineRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    fontSize: 13.5,
    color: '#64748b',
    marginBottom: 18,
  },
  bylineAuthor: {
    color: '#000000',
    fontWeight: 700,
  },
  bylineSlash: {
    color: '#64748b',
    margin: '0 2px',
  },
  bylineUpdatedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    background: '#ecfdf5',
    color: '#065f46',
    border: '1px solid #a7f3d0',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 12.5,
    fontWeight: 600,
  },
  featuredImageWrap: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 26,
  },
  featuredImg: {
    width: '100%',
    height: 'auto',
    maxHeight: 480,
    objectFit: 'cover',
    display: 'block',
    borderRadius: 8,
  },
  excerptBox: {
    background: '#f8fafc',
    borderLeft: '4px solid #d97706',
    borderRadius: '0 10px 10px 0',
    padding: '18px 24px',
    marginBottom: 32,
  },
  excerptText: {
    fontSize: 16,
    lineHeight: 1.65,
    color: '#111827',
    margin: 0,
    fontWeight: 500,
  },
  articleBody: {
    fontSize: 16,
    lineHeight: 1.8,
    color: '#111827',
    marginBottom: 36,
    textAlign: 'justify',
  },
  tagsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '18px 0',
    borderTop: '1px solid #f1f5f9',
    borderBottom: '1px solid #f1f5f9',
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  tagsLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: '#0f172a',
  },
  tagsWrap: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  tagBadge: {
    fontSize: 12,
    fontWeight: 600,
    background: '#f1f5f9',
    color: '#475569',
    padding: '4px 10px',
    borderRadius: 6,
    textDecoration: 'none',
    transition: 'all 0.15s ease',
  },
  ctaBox: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    borderRadius: 14,
    padding: '28px 32px',
    color: '#ffffff',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 20,
  },
  ctaLeft: {
    flex: 1,
    minWidth: 260,
  },
  ctaBadge: {
    fontSize: 10.5,
    fontWeight: 800,
    letterSpacing: 1,
    color: '#f59e0b',
    display: 'block',
    marginBottom: 6,
  },
  ctaTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#ffffff',
    margin: '0 0 6px 0',
    lineHeight: 1.3,
  },
  ctaDesc: {
    fontSize: 13,
    color: '#94a3b8',
    margin: 0,
    lineHeight: 1.5,
  },
  ctaBtn: {
    background: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)',
    color: '#0f172a',
    padding: '12px 22px',
    borderRadius: 8,
    fontSize: 13.5,
    fontWeight: 700,
    textDecoration: 'none',
    boxShadow: '0 4px 14px rgba(245, 158, 11, 0.4)',
    whiteSpace: 'nowrap',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
    position: 'sticky',
    top: 84,
  },
  sidebarCard: {
    background: '#ffffff',
    borderRadius: 14,
    padding: '22px 20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  sidebarCardHeader: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: '1.5px solid #f1f5f9',
  },
  sidebarCardTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
  },
  recentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  recentItem: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
  },
  recentThumbBox: {
    width: 68,
    height: 56,
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
    background: '#e2e8f0',
  },
  recentThumb: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  recentInfo: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  recentCat: {
    fontSize: 9.5,
    fontWeight: 800,
    color: '#d97706',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  recentLink: {
    fontSize: 12.5,
    fontWeight: 700,
    color: '#0f172a',
    textDecoration: 'none',
    lineHeight: 1.35,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  recentDate: {
    fontSize: 11,
    color: '#94a3b8',
  },
  // Exact Application Form Widget Styles matching Home page Sidebar
  appCard: {
    background: '#ffffff',
    border: '1.5px solid #1e3a8a',
    borderRadius: 8,
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgba(188, 143, 143, 0.15)',
  },
  appHeader: {
    background: 'linear-gradient(135deg, #0e233d 0%, #1e3a8a 100%)',
    padding: '16px 18px',
    textAlign: 'center',
    color: '#ffffff',
  },
  appTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#ffffff',
    margin: 0,
    letterSpacing: 0.5,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#faefef',
    margin: '6px 0 0 0',
    fontWeight: 500,
    letterSpacing: 0.4,
  },
  appBody: {
    padding: '18px 16px 20px 16px',
    background: '#ffffff',
  },
  appForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: 11,
  },
  appInput: {
    width: '100%',
    height: 40,
    padding: '0 12px',
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#1e293b',
    outline: 'none',
    boxSizing: 'border-box',
    background: '#ffffff',
  },
  phoneWrapper: {
    display: 'flex',
    alignItems: 'center',
    height: 40,
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    overflow: 'hidden',
    background: '#ffffff',
    boxSizing: 'border-box',
  },
  phonePrefix: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    padding: '0 9px',
    background: '#f8fafc',
    borderRight: '1px solid #cbd5e1',
    height: '100%',
    fontSize: 12,
    fontWeight: 600,
    color: '#334155',
    flexShrink: 0,
  },
  phoneInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    border: 'none',
    outline: 'none',
    padding: '0 12px',
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#1e293b',
    background: 'transparent',
    boxSizing: 'border-box',
  },
  appSelect: {
    width: '100%',
    height: 40,
    padding: '0 10px',
    border: '1px solid #cbd5e1',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: 0.4,
    color: '#334155',
    background: '#ffffff',
    outline: 'none',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  submitBtn: {
    width: '100%',
    height: 44,
    marginTop: 4,
    background: '#1e3a8a',
    color: '#ffffff',
    border: 'none',
    borderRadius: 6,
    fontSize: 14.5,
    fontWeight: 600,
    letterSpacing: 0.5,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(188, 143, 143, 0.35)',
    transition: 'background 0.2s, transform 0.1s',
  },
  appFooterAccent: {
    height: 24,
    background: '#eff6ff',
    borderTop: '1px solid #bfdbfe',
  },
  appSuccess: {
    padding: '24px 16px',
    textAlign: 'center',
    background: '#f0fdf4',
    borderRadius: 6,
    border: '1px solid #bbf7d0',
  },
  newAppBtn: {
    background: '#1e3a8a',
    color: '#ffffff',
    border: 'none',
    padding: '8px 18px',
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  },
  // Modal Popup Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1200,
    background: 'rgba(15, 23, 42, 0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    overflowY: 'auto',
  },
  modalDialog: {
    width: '100%',
    maxWidth: 410,
    margin: 'auto',
    animation: 'modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 10,
    right: 12,
    zIndex: 20,
    background: 'rgba(255, 255, 255, 0.25)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '50%',
    width: 28,
    height: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 700,
    transition: 'all 0.15s ease',
    animation: 'modalPop 0.22s ease forwards',
  },
};
