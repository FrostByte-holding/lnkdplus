# lnkd.plus Deployment Guide

## Current Status

✅ **Local Development Setup Complete**
- App is built and ready for deployment
- Nginx is configured and running on port 8081
- Supabase database is connected

## Testing Locally

### Test the main app:
```bash
open http://localhost:8081
```

### Test a short URL redirect:
```bash
open http://localhost:8081/2QzCo3
```
(Replace `2QzCo3` with an actual short code from your database)

## Deployment to Production

### 1. Configure Cloudflare DNS

Point your domain `lnkd.plus` to your Mac's IP address:

1. Go to Cloudflare Dashboard → DNS
2. Add an A record:
   - **Type**: A
   - **Name**: @
   - **IPv4 address**: Your Mac's public IP
   - **Proxy status**: Proxied (orange cloud) ✅

3. Add a CNAME for www (optional):
   - **Type**: CNAME
   - **Name**: www
   - **Target**: lnkd.plus
   - **Proxy status**: Proxied (orange cloud) ✅

### 2. Get Your Mac's IP Address

```bash
curl ifconfig.me
```

### 3. Setup SSL with Cloudflare

#### Option A: Use Cloudflare's Proxy (Recommended - Easiest)

1. In Cloudflare Dashboard → SSL/TLS → Overview
2. Set SSL/TLS encryption mode to **"Flexible"** or **"Full"**
3. Cloudflare handles SSL automatically! ✨

#### Option B: Use Cloudflare Origin Certificate (More Secure)

1. Go to Cloudflare Dashboard → SSL/TLS → Origin Server
2. Click "Create Certificate"
3. Download the certificate and private key
4. Save them on your Mac:
   ```bash
   sudo mkdir -p /etc/ssl/certs /etc/ssl/private
   sudo nano /etc/ssl/certs/lnkd.plus.crt  # Paste certificate
   sudo nano /etc/ssl/private/lnkd.plus.key  # Paste private key
   sudo chmod 600 /etc/ssl/private/lnkd.plus.key
   ```
5. Copy the production nginx config:
   ```bash
   sudo cp nginx.conf /opt/homebrew/etc/nginx/servers/lnkdplus.conf
   sudo nginx -t
   sudo nginx -s reload
   ```

### 4. Configure macOS to Allow Incoming Connections

1. **System Settings** → **Network** → **Firewall**
2. Turn on Firewall
3. Click **Options**
4. Allow incoming connections for **nginx**

### 5. Keep Your Mac Awake (Important!)

Prevent your Mac from sleeping:

```bash
# Prevent sleep while plugged in to power
sudo pmset -c sleep 0
sudo pmset -c disablesleep 1

# OR use caffeinate to keep it awake
caffeinate -s &
```

### 6. Deploy Updates

Whenever you make changes to the code:

```bash
./deploy.sh
```

This script will:
1. Build the latest version
2. Reload nginx
3. Deploy your changes

## Current Configuration

- **Development**: http://localhost:8080 (Vite dev server)
- **Production Preview**: http://localhost:8081 (Nginx)
- **Production URL**: https://lnkd.plus (after DNS setup)

## Files

- `dist/` - Built production files
- `nginx-local.conf` - Local nginx config (port 8081, no SSL)
- `nginx.conf` - Production nginx config (ports 80/443, with SSL)
- `deploy.sh` - Deployment script
- `.env` - Environment variables (Supabase credentials)

## Monitoring

### Check nginx status:
```bash
brew services list | grep nginx
```

### View nginx logs:
```bash
tail -f /opt/homebrew/var/log/nginx/access.log
tail -f /opt/homebrew/var/log/nginx/error.log
```

### Restart nginx:
```bash
brew services restart nginx
```

## Troubleshooting

### App not loading?
1. Check nginx is running: `brew services list | grep nginx`
2. Check the logs: `tail -f /opt/homebrew/var/log/nginx/error.log`
3. Rebuild the app: `npm run build`
4. Restart nginx: `brew services restart nginx`

### Short URLs not working?
1. Check Supabase connection in browser console
2. Verify the `urls` table exists in Supabase dashboard
3. Check the database has entries

### Can't access from internet?
1. Verify your public IP: `curl ifconfig.me`
2. Check firewall settings
3. Verify Cloudflare DNS is pointing to correct IP
4. Make sure Mac isn't sleeping

## Production Checklist

- [ ] Cloudflare DNS configured
- [ ] SSL configured (Flexible mode or Origin Certificate)
- [ ] Firewall allows nginx
- [ ] Mac sleep prevention configured
- [ ] Tested accessing from external network
- [ ] Nginx starts on boot: `brew services start nginx`

## Support

For issues, check:
- Nginx docs: https://nginx.org/en/docs/
- Cloudflare docs: https://developers.cloudflare.com/
- Supabase docs: https://supabase.com/docs
