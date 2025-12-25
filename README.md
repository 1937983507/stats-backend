# 统计服务后端

统计服务后端，用于记录页面访问和词云生成统计。

## 功能

- 记录页面访问次数（totalVisits）
- 记录三个子系统的词云生成次数：
  - `tagcloud` - 标签云子系统
  - `treemap` - 树状图子系统
  - `voronoi` - 维诺图子系统

## 安装

```bash
npm install
```

## 启动

### 开发模式

```bash
npm run dev
```

### 生产模式

```bash
npm start
```

### 使用 PM2（推荐）

```bash
# 启动服务（已配置 PM2_HOME 到项目目录）
npm run pm2:start

# 停止服务
npm run pm2:stop

# 重启服务
npm run pm2:restart

# 查看日志
npm run pm2:logs

# 删除
npm run pm2:delete
```

## API 接口

### 健康检查

```
GET /health
```

### 获取统计数据

```
GET /stats-api/stats
```

响应：
```json
{
  "success": true,
  "data": {
    "totalVisits": 100,
    "tagcloud": 50,
    "treemap": 30,
    "voronoi": 20
  }
}
```

### 记录页面访问

```
POST /stats-api/visit
```

### 记录词云生成

```
POST /stats-api/generate
Content-Type: application/json

{
  "subsystem": "tagcloud"  // 可选值: tagcloud, treemap, voronoi
}
```

响应：
```json
{
  "success": true,
  "data": {
    "tagcloud": 51
  }
}
```

## 进程守护方案

### 方案一：PM2（推荐）

PM2 是一个强大的 Node.js 进程管理器，可以保持应用持续运行。

#### 安装 PM2

```bash
npm install -g pm2
# 或
npm install pm2 --save-dev
```

#### 使用 PM2

```bash
# 启动服务
pm2 start ecosystem.config.js
# 或
npm run pm2:start

# 查看状态
pm2 status

# 查看日志
pm2 logs stats-backend

# 停止服务
pm2 stop stats-backend

# 重启服务
pm2 restart stats-backend

# 设置开机自启
pm2 startup
pm2 save
```

#### PM2 监控

```bash
# 实时监控
pm2 monit

# 查看详细信息
pm2 show stats-backend
```

### 方案二：systemd（Linux）

创建 systemd 服务文件 `/etc/systemd/system/stats-backend.service`：

```ini
[Unit]
Description=Stats Backend Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/stats-backend
ExecStart=/usr/bin/node /path/to/stats-backend/server.js
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=stats-backend
Environment=NODE_ENV=production
Environment=PORT=3001

[Install]
WantedBy=multi-user.target
```

使用：

```bash
# 重载 systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start stats-backend

# 设置开机自启
sudo systemctl enable stats-backend

# 查看状态
sudo systemctl status stats-backend

# 查看日志
sudo journalctl -u stats-backend -f
```

### 方案三：Supervisor（Python）

安装 Supervisor：

```bash
sudo apt-get install supervisor
# 或
sudo yum install supervisor
```

创建配置文件 `/etc/supervisor/conf.d/stats-backend.conf`：

```ini
[program:stats-backend]
command=/usr/bin/node /path/to/stats-backend/server.js
directory=/path/to/stats-backend
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/stats-backend/error.log
stdout_logfile=/var/log/stats-backend/out.log
environment=NODE_ENV="production",PORT="3001"
```

使用：

```bash
# 重载配置
sudo supervisorctl reread
sudo supervisorctl update

# 启动服务
sudo supervisorctl start stats-backend

# 停止服务
sudo supervisorctl stop stats-backend

# 重启服务
sudo supervisorctl restart stats-backend

# 查看状态
sudo supervisorctl status
```

## 环境变量

- `PORT` - 服务端口（默认: 3001）
- `NODE_ENV` - 运行环境（production/development）

## 数据文件

统计数据存储在 `data/stats.json` 文件中：

```json
{
  "totalVisits": 100,
  "tagcloud": 50,
  "treemap": 30,
  "voronoi": 20
}
```

## Nginx 配置示例

```nginx
# 统计 API 代理
location /stats-api {
    proxy_pass http://localhost:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## 注意事项

1. 确保 `data` 目录有写入权限
2. 建议使用 PM2 或 systemd 进行进程守护
3. 定期备份 `data/stats.json` 文件
4. 生产环境建议配置日志轮转
