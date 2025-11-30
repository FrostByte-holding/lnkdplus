import express from 'express';
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';

const app = express();
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);

// Metadata fetching endpoint
app.post('/api/fetch-metadata', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    console.log('Fetching metadata for:', url);

    // Fetch the LinkedIn page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      }
    });

    const html = await response.text();

    // Parse OG metadata from HTML
    const ogTitle = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']*)["']/i)?.[1] || null;
    const ogDescription = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']*)["']/i)?.[1] || null;
    const ogImage = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']*)["']/i)?.[1] || null;
    const ogType = html.match(/<meta\s+property=["']og:type["']\s+content=["']([^"']*)["']/i)?.[1] || 'website';

    // Clean up HTML entities
    const cleanText = (text) => {
      if (!text) return text;
      return text
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'");
    };

    const metadata = {
      og_title: cleanText(ogTitle),
      og_description: cleanText(ogDescription),
      og_image: ogImage,
      og_type: ogType
    };

    console.log('Fetched metadata:', metadata);
    res.json(metadata);

  } catch (error) {
    console.error('Error fetching metadata:', error);
    res.status(500).json({
      error: 'Failed to fetch metadata',
      og_title: null,
      og_description: null,
      og_image: null,
      og_type: 'website'
    });
  }
});

app.get('/:code', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('urls')
      .select('*')
      .eq('short_code', req.params.code)
      .single();
    
    if (error || !data) {
      return res.status(404).send('URL not found');
    }
    
    // Generate better fallback OG data based on URL
    let ogTitle = data.og_title;
    let ogDescription = data.og_description;
    let ogImage = data.og_image;

    // LinkedIn often puts hashtags in title - swap if title is mostly hashtags
    if (ogTitle && ogDescription) {
      const hashtagCount = (ogTitle.match(/#/g) || []).length;
      const wordCount = ogTitle.split(/\s+/).length;

      // If more than 30% of words are hashtags, use description as title
      if (hashtagCount / wordCount > 0.3) {
        // Use first sentence of description as title
        const firstSentence = ogDescription.split(/[.!?]/)[0].trim();
        if (firstSentence.length > 10 && firstSentence.length < 150) {
          ogTitle = firstSentence;
        }
      }
    }
    
    if (!ogTitle || !ogDescription) {
      const urlObj = new URL(data.original_url);
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      
      if (!ogTitle) {
        if (pathParts.includes('in')) {
          ogTitle = 'LinkedIn Profile';
        } else if (pathParts.includes('posts')) {
          ogTitle = 'LinkedIn Post';
        } else if (pathParts.includes('articles')) {
          ogTitle = 'LinkedIn Article';
        } else {
          ogTitle = 'LinkedIn Content';
        }
      }
      
      if (!ogDescription) {
        ogDescription = 'Professional content on LinkedIn';
      }
    }
    
    // Add default image if none exists
    if (!ogImage) {
      ogImage = 'https://lnkd.plus/favicon.svg';
    }

    const html = `<!DOCTYPE html>
<html>
<head>
    <meta property="og:title" content="${ogTitle}">
    <meta property="og:description" content="${ogDescription}">
    <meta property="og:image" content="${ogImage}">
    <meta property="og:type" content="${data.og_type || 'website'}">
    <meta property="og:url" content="${data.original_url}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${ogTitle}">
    <meta name="twitter:description" content="${ogDescription}">
    <meta name="twitter:image" content="${ogImage}">
    <meta http-equiv="refresh" content="0;url=${data.original_url}">
    <title>${ogTitle}</title>
</head>
<body>
    <p>Redirecting to LinkedIn...</p>
</body>
</html>`;
    
    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Redirect server running on port ${PORT}`);
});