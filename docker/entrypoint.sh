
cat > /app/web/config.js << EOF
window.__API_BASE_URL__ = '${API_BASE_URL}';
EOF


nginx -g "daemon off;"