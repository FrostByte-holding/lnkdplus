#!/bin/bash

# lnkd.plus Deployment Script
# This script builds and deploys the lnkd.plus app

set -e  # Exit on error

echo "🚀 Starting deployment..."

# Navigate to project directory
cd "$(dirname "$0")"

echo "📦 Building production version..."
npm run build

echo "🔄 Reloading nginx..."
brew services restart nginx

echo "✅ Deployment complete!"
echo ""
echo "Your app is live at:"
echo "  - Production: https://lnkd.plus"
echo "  - Local: http://localhost:8081"
echo ""
echo "Cloudflare Tunnel is running in the background."
