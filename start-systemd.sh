#!/bin/bash
# 生成 systemd 服务文件的脚本

PROJECT_DIR=$(pwd)
NODE_PATH=$(which node)
SERVICE_NAME="stats-backend"

echo "正在生成 systemd 服务文件..."
echo "项目目录: $PROJECT_DIR"
echo "Node 路径: $NODE_PATH"
echo ""

# 生成服务文件内容
cat > /tmp/${SERVICE_NAME}.service << EOF
[Unit]
Description=Stats Backend Service
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=${PROJECT_DIR}
ExecStart=${NODE_PATH} ${PROJECT_DIR}/server.js
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=${SERVICE_NAME}
Environment=NODE_ENV=production
Environment=PORT=3001

[Install]
WantedBy=multi-user.target
EOF

echo "服务文件已生成: /tmp/${SERVICE_NAME}.service"
echo ""
echo "请执行以下命令安装服务："
echo "  sudo cp /tmp/${SERVICE_NAME}.service /etc/systemd/system/"
echo "  sudo systemctl daemon-reload"
echo "  sudo systemctl start ${SERVICE_NAME}"
echo "  sudo systemctl enable ${SERVICE_NAME}"
echo "  sudo systemctl status ${SERVICE_NAME}"

