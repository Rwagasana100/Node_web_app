#!/usr/bin/env bash
set -euxo pipefail

yum update -y
yum install -y git nodejs npm nginx

APP_DIR=/opt/devops-practical
mkdir -p "$APP_DIR"

cat > "$APP_DIR/server.js" <<'APP'
const express = require("express");
const os = require("os");
const app = express();
const port = process.env.PORT || 3000;
app.get("/", (_req, res) => res.send("Hello from AWS EC2"));
app.get("/health", (_req, res) => res.json({ status: "ok", host: os.hostname() }));
app.listen(port, () => console.log(`EC2 app listening on ${port}`));
APP

cat > "$APP_DIR/package.json" <<'APP'
{
  "name": "ec2-devops-practical",
  "version": "1.0.0",
  "scripts": { "start": "node server.js" },
  "dependencies": { "express": "^4.21.2" }
}
APP

cd "$APP_DIR"
npm install --omit=dev

cat > /etc/systemd/system/devops-practical.service <<'SERVICE'
[Unit]
Description=DevOps Practical Node App
After=network.target

[Service]
WorkingDirectory=/opt/devops-practical
ExecStart=/usr/bin/npm start
Restart=always
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable --now devops-practical

cat > /etc/nginx/conf.d/devops-practical.conf <<'NGINX'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
NGINX

systemctl enable --now nginx
systemctl restart nginx
