/**
 * 统计服务后端
 * 用于读写统计数据文件
 * 支持三个子系统：tagcloud、treemap、voronoi
 */

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const STATS_FILE = path.join(__dirname, 'data', 'stats.json');

// 支持的子系统类型
const SUBSYSTEM_TYPES = ['tagcloud', 'treemap', 'voronoi'];

// 中间件
app.use(cors());
app.use(express.json());

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// 确保统计文件存在
function ensureStatsFile() {
  if (!fs.existsSync(STATS_FILE)) {
    const defaultStats = {
      totalVisits: 0,
      tagcloud: 0,
      treemap: 0,
      voronoi: 0,
    };
    // 确保目录存在
    const statsDir = path.dirname(STATS_FILE);
    if (!fs.existsSync(statsDir)) {
      fs.mkdirSync(statsDir, { recursive: true });
    }
    fs.writeFileSync(STATS_FILE, JSON.stringify(defaultStats, null, 2), 'utf8');
  }
}

// 读取统计数据
function readStats() {
  try {
    ensureStatsFile();
    const data = fs.readFileSync(STATS_FILE, 'utf8');
    const stats = JSON.parse(data);
    // 确保所有字段存在（兼容旧数据）
    return {
      totalVisits: stats.totalVisits || 0,
      tagcloud: stats.tagcloud || 0,
      treemap: stats.treemap || 0,
      voronoi: stats.voronoi || 0,
    };
  } catch (error) {
    console.error('读取统计数据失败:', error);
    return {
      totalVisits: 0,
      tagcloud: 0,
      treemap: 0,
      voronoi: 0,
    };
  }
}

// 写入统计数据
function writeStats(stats) {
  try {
    ensureStatsFile();
    fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('写入统计数据失败:', error);
    return false;
  }
}

// 获取统计数据
app.get('/stats-api/stats', (req, res) => {
  try {
    const stats = readStats();
    res.json({
      success: true,
      data: {
        totalVisits: stats.totalVisits,
        tagcloud: stats.tagcloud,
        treemap: stats.treemap,
        voronoi: stats.voronoi,
      },
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      success: false,
      error: '获取统计数据失败',
    });
  }
});

// 记录页面访问（打开子系统时调用）
app.post('/stats-api/visit', (req, res) => {
  try {
    const stats = readStats();
    stats.totalVisits = (stats.totalVisits || 0) + 1;
    writeStats(stats);
    res.json({
      success: true,
      data: {
        totalVisits: stats.totalVisits,
      },
    });
  } catch (error) {
    console.error('记录访问失败:', error);
    res.status(500).json({
      success: false,
      error: '记录访问失败',
    });
  }
});

// 记录词云生成（生成不同子系统词云时调用）
app.post('/stats-api/generate', (req, res) => {
  try {
    const { subsystem } = req.body;
    
    // 验证子系统类型
    if (!subsystem || !SUBSYSTEM_TYPES.includes(subsystem)) {
      return res.status(400).json({
        success: false,
        error: `无效的子系统类型。支持的类型: ${SUBSYSTEM_TYPES.join(', ')}`,
      });
    }
    
    const stats = readStats();
    stats[subsystem] = (stats[subsystem] || 0) + 1;
    writeStats(stats);
    
    res.json({
      success: true,
      data: {
        [subsystem]: stats[subsystem],
      },
    });
  } catch (error) {
    console.error('记录生成失败:', error);
    res.status(500).json({
      success: false,
      error: '记录生成失败',
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`统计服务已启动，端口: ${PORT}`);
  console.log(`统计数据文件: ${STATS_FILE}`);
  ensureStatsFile();
});

