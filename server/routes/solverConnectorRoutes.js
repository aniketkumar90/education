const express = require('express');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Blog = require('../models/blogModel');

const router = express.Router();

function verifyConnectorToken(req, res, next) {
  const configured = String(process.env.SOLVER_CONNECTOR_TOKEN || '').trim();
  const authHeader = String(req.headers.authorization || '');
  const provided = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!configured || !provided) {
    return res.status(401).json({ error: 'Unauthorized SOLVER connector request' });
  }

  const a = Buffer.from(configured, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Invalid SOLVER connector token' });
  }

  return next();
}

function normalizeStatus(status) {
  if (!status) return undefined;
  const s = String(status).trim().toLowerCase();
  if (s === 'published' || s === 'publish') return 'Published';
  if (s === 'draft') return 'Draft';
  return undefined;
}

function sanitizeIncomingContent(rawHtml) {
  if (!rawHtml || typeof rawHtml !== 'string') return rawHtml;
  let html = rawHtml
    // Strip accidental /api/ prefix from internal blog URLs
    .replace(/https?:\/\/(www\.)?dleducationconnect\.in\/api\/blog\//gi, 'https://dleducationconnect.in/blog/')
    .replace(/(href=["'])\/api\/blog\//gi, '$1/blog/');

  // Never keep internal dleducationconnect.in links inside Latest Update(s) sections
  html = html.replace(
    /(<h[23][^>]*>[\s\S]*?Latest Update[s]?[\s\S]*?)(?=<h[23]\b)/gi,
    (sec) => sec.replace(/<a\b[^>]*href=["'][^"']*dleducationconnect\.in[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi, '$1')
  );

  return html;
}

function serializeBlog(b) {
  const rawDate = b.updatedDate || b.updatedAt || b.publishDate || new Date();
  const parsed = new Date(rawDate);
  const rev = (isNaN(parsed.getTime()) ? new Date() : parsed).toISOString();
  return {
    id: String(b._id),
    title: b.title || '',
    slug: b.slug || '',
    url: b.slug ? `https://dleducationconnect.in/blog/${b.slug}` : '',
    status: b.status === 'Published' ? 'published' : 'draft',
    metaTitle: b.metaTitle || '',
    metaDescription: b.metaDescription || '',
    focusKeyword: b.focusKeyword || '',
    excerpt: b.excerpt || '',
    content: b.content || '',
    category: b.category || 'University',
    tags: Array.isArray(b.tags) ? b.tags : [],
    authorName: b.authorName || 'Aniket Kumar',
    imageAlt: b.imageAlt || '',
    publishDate: b.publishDate || null,
    updatedDate: b.updatedDate || b.updatedAt || null,
    updatedAt: rev,
    revision: rev
  };
}

async function findBlogByIdentifier(identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;
  if (mongoose.Types.ObjectId.isValid(raw)) {
    const byId = await Blog.findById(raw);
    if (byId) return byId;
  }
  return Blog.findOne({ slug: raw.toLowerCase() });
}

router.use(verifyConnectorToken);

router.get('/identity', (req, res) => {
  res.json({
    siteName: 'DL Education Connect',
    siteId: 'dleducationconnect',
    version: '1.0'
  });
});

router.get('/pages', async (req, res, next) => {
  try {
    const blogs = await Blog.find({})
      .select('title slug status metaTitle metaDescription focusKeyword category publishDate updatedDate updatedAt views')
      .sort({ updatedDate: -1, updatedAt: -1 })
      .limit(500)
      .allowDiskUse(true)
      .lean();
    res.json({ items: blogs.map(serializeBlog) });
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:id', async (req, res, next) => {
  try {
    const blog = await findBlogByIdentifier(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found' });
    res.json({ item: serializeBlog(blog) });
  } catch (err) {
    next(err);
  }
});

router.post('/pages', async (req, res, next) => {
  try {
    const body = req.body || {};
    const now = new Date();
    const status = normalizeStatus(body.status) || 'Draft';
    const cleanContent = sanitizeIncomingContent(body.content || '<p>Draft content</p>');
    const blog = await Blog.create({
      title: body.title || 'Untitled Post',
      slug: body.slug || undefined,
      metaTitle: body.metaTitle || body.title || '',
      metaDescription: body.metaDescription || '',
      focusKeyword: body.focusKeyword || '',
      category: body.category || 'University',
      tags: Array.isArray(body.tags) ? body.tags : [],
      authorName: body.authorName || 'Aniket Kumar',
      excerpt: body.excerpt || String(body.metaDescription || body.title || 'Summary').slice(0, 990),
      content: cleanContent,
      imageAlt: body.imageAlt || '',
      status,
      published: status === 'Published',
      publishDate: body.publishDate ? new Date(body.publishDate) : now,
      updatedDate: now
    });
    res.status(201).json({ item: serializeBlog(blog) });
  } catch (err) {
    next(err);
  }
});

router.patch('/pages/:id', async (req, res, next) => {
  try {
    const blog = await findBlogByIdentifier(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found' });

    const body = req.body || {};
    const prevContent = blog.content || '';
    const prevTitle = blog.title || '';
    const prevStatus = blog.status;

    const updatable = ['title', 'slug', 'metaTitle', 'metaDescription', 'focusKeyword', 'category', 'tags', 'authorName', 'excerpt', 'content', 'imageAlt'];
    for (const field of updatable) {
      if (body[field] !== undefined) {
        blog[field] = field === 'content' ? sanitizeIncomingContent(body[field]) : body[field];
      }
    }

    const nextStatus = normalizeStatus(body.status);
    if (nextStatus) {
      blog.status = nextStatus;
      blog.published = nextStatus === 'Published';
    }

    const hasMeaningfulChange =
      (blog.content || '') !== prevContent ||
      (blog.title || '') !== prevTitle ||
      (nextStatus && nextStatus !== prevStatus);

    const now = new Date();
    // Only bump updatedDate when real content/title/status changed (avoids spammy date-bumping in Google)
    if (hasMeaningfulChange) {
      blog.updatedDate = now;
    }

    if (body.publishDate) {
      blog.publishDate = new Date(body.publishDate);
    } else if (body.refreshPublishDate === true || (nextStatus === 'Published' && prevStatus !== 'Published')) {
      blog.publishDate = now;
    }

    await blog.save();
    res.json({ item: serializeBlog(blog) });
  } catch (err) {
    next(err);
  }
});

router.delete('/pages/:id', async (req, res, next) => {
  try {
    const blog = await findBlogByIdentifier(req.params.id);
    if (!blog) return res.status(404).json({ error: 'Blog post not found' });
    await blog.deleteOne();
    res.json({ deleted: true, id: String(blog._id) });
  } catch (err) {
    next(err);
  }
});

router.get('/seo', async (req, res, next) => {
  try {
    const total = await Blog.countDocuments({});
    const publishedCount = await Blog.countDocuments({ status: 'Published' });
    res.json({ ok: true, total, publishedCount });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
