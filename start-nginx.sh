#!/bin/bash

# Start nginx with sudo to bind to port 80

echo "🚀 Starting nginx on port 80..."
sudo /opt/homebrew/opt/nginx/bin/nginx

echo "✅ Nginx started!"
echo ""
echo "Check status with: sudo /opt/homebrew/opt/nginx/bin/nginx -t"
echo "Stop with: sudo /opt/homebrew/opt/nginx/bin/nginx -s stop"
echo "Reload with: sudo /opt/homebrew/opt/nginx/bin/nginx -s reload"
