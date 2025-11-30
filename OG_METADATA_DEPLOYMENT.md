# Open Graph Metadata Deployment Guide

## Overview
Your LinkedIn URL shortener now supports Open Graph metadata passthrough for rich previews on social media platforms.

## Architecture Changes

### New Components
1. **Express Backend Server** (`redirect-server.js`) - Handles redirects with OG metadata
2. **Updated Nginx Config** - Proxies short codes to Express backend
3. **Enhanced Frontend** - Fetches and stores OG metadata when creating URLs
4. **Database Schema** - Added OG metadata columns to `urls` table

## Deployment Steps

### 1. Start the Express Backend Server

```bash
# Set environment variables and start the server
SUPABASE_URL=https://wqfceczkmsirtxpcerml.supabase.co \
SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxZmNlY3prbXNpcnR4cGNlcm1sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzMzkwMjEsImV4cCI6MjA3NjkxNTAyMX0.bby9dZeiGXBBqoHo6PWdn_pkZHgBJl19jQ4dgOCuZnQ \
npm run redirect-server
```

### 2. Reload Nginx Configuration

```bash
# Test the configuration
sudo nginx -t

# Reload nginx
sudo nginx -s reload
```

### 3. Test the Setup

#### Test URL Creation
1. Visit your app at `http://localhost:8081`
2. Enter a LinkedIn URL (e.g., `https://www.linkedin.com/in/username/`)
3. The app will fetch OG metadata and create a short URL

#### Test Redirect with OG Metadata
1. Visit a short URL like `http://localhost:8081/ABC123`
2. Check the page source - you should see OG meta tags
3. The page should redirect to the original LinkedIn URL

### 4. Production Deployment

#### Using PM2 (Recommended for Production)
```bash
# Install PM2 globally
npm install -g pm2

# Start the redirect server with PM2
pm2 start redirect-server.js --name lnkd-redirect --env SUPABASE_URL=https://wqfceczkmsirtxpcerml.supabase.co --env SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxZmNlY3prbXNpcnR4cGNlcm1sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzMzkwMjEsImV4cCI6MjA3NjkxNTAyMX0.bby9dZeiGXBBqoHo6PWdn_pkZHgBJl19jQ4dgOCuZnQ

# Save PM2 configuration
pm2 save

# Set PM2 to start on system boot
pm2 startup
```

#### Update Your Deployment Script
Add the redirect server startup to your `deploy.sh`:

```bash
#!/bin/bash
echo "Building React app..."
npm run build

echo "Restarting nginx..."
sudo nginx -s reload

echo "Restarting redirect server..."
pm2 restart lnkd-redirect

echo "Deployment complete!"
```

## Testing OG Metadata

### Manual Testing
1. Create a short URL for a LinkedIn post
2. Use LinkedIn's Post Inspector: https://www.linkedin.com/post-inspector/
3. Enter your short URL to see the preview

### Automated Testing
Check the database for OG metadata:
```sql
SELECT short_code, og_title, og_description, og_image 
FROM urls 
WHERE og_title IS NOT NULL;
```

## Troubleshooting

### Redirect Server Not Starting
- Check environment variables are set correctly
- Verify Supabase credentials in `.env` file
- Check if port 3001 is available

### OG Metadata Not Showing
- LinkedIn may block requests - check browser console for CORS errors
- Verify the URL is accessible and returns HTML
- Check if OG tags exist in the source LinkedIn page

### Nginx Proxy Issues
- Test the redirect server directly: `curl http://localhost:3001/ABC123`
- Check nginx error logs: `tail -f /opt/homebrew/var/log/nginx/error.log`

## Files Created/Modified

- `redirect-server.js` - Express backend for redirects with OG metadata
- `nginx.conf` - Updated to proxy short codes to Express
- `src/pages/Index.tsx` - Added OG metadata fetching
- `src/integrations/supabase/types.ts` - Updated TypeScript types
- `package.json` - Added redirect-server script and dependencies

## Next Steps

1. **Test with LinkedIn URLs** - Verify OG metadata appears in previews
2. **Monitor Performance** - Ensure redirects work quickly
3. **Add Error Handling** - Handle cases where OG metadata can't be fetched
4. **Consider Caching** - Cache OG metadata to improve performance