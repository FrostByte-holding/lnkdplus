# Open Graph Metadata Implementation Plan

## Overview
Add Express backend to handle LinkedIn URL redirects with proper Open Graph metadata passthrough.

## Implementation Steps

### 1. Create Express Backend Server
File: `redirect-server.js`

```javascript
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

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
    
    const html = `<!DOCTYPE html>
<html>
<head>
    <meta property="og:title" content="${data.og_title || 'LinkedIn Post'}">
    <meta property="og:description" content="${data.og_description || ''}">
    <meta property="og:image" content="${data.og_image || ''}">
    <meta property="og:type" content="${data.og_type || 'website'}">
    <meta property="og:url" content="${data.original_url}">
    <meta http-equiv="refresh" content="0;url=${data.original_url}">
    <title>Redirecting...</title>
</head>
<body>
    <p>Redirecting...</p>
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
```

### 2. Install Dependencies
```bash
npm install express @supabase/supabase-js
```

### 3. Update Nginx Configuration
Add to `nginx.conf` before existing location blocks:

```nginx
# Handle short codes (6 character alphanumeric)
location ~ ^/[a-zA-Z0-9]{6}$ {
    proxy_pass http://localhost:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

### 4. Add OG Metadata Fetcher to Frontend
Update `src/pages/Index.tsx` to include:

```javascript
async function fetchOGData(url) {
  try {
    const response = await fetch(url);
    const html = await response.text();
    
    const ogTitle = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i)?.[1];
    const ogDescription = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i)?.[1];
    const ogImage = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1];
    const ogType = html.match(/<meta\s+property=["']og:type["']\s+content=["']([^"']+)["']/i)?.[1];
    
    return { og_title: ogTitle, og_description: ogDescription, og_image: ogImage, og_type: ogType };
  } catch (e) {
    return { og_title: null, og_description: null, og_image: null, og_type: null };
  }
}
```

### 5. Database Schema Updates
Already completed - Supabase `urls` table has:
- `og_title` (TEXT)
- `og_description` (TEXT)
- `og_image` (TEXT)
- `og_type` (TEXT)

### 6. Start Backend Service
```bash
SUPABASE_URL=your_url SUPABASE_KEY=your_key node redirect-server.js
```

Or use PM2 for production:
```bash
npm install -g pm2
pm2 start redirect-server.js --name lnkd-redirect
pm2 save
```

## Architecture Flow

1. **URL Creation**: React app creates short URL + fetches OG metadata → stores in Supabase
2. **Redirect**: User visits short URL → Nginx proxies to Express backend → Express serves HTML with OG tags + meta refresh
3. **Social Media**: Crawlers see OG metadata in HTML → Users see rich previews

## Testing Checklist
- [ ] Test URL creation with OG metadata fetching
- [ ] Test redirect with valid short code
- [ ] Test redirect with invalid short code
- [ ] Verify OG metadata appears in HTML source
- [ ] Test LinkedIn preview with short URL