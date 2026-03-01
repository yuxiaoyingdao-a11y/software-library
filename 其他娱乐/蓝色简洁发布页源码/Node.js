const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 简单的认证中间件（可选）
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    // 如果设置了认证令牌，则验证
    const expectedToken = process.env.AUTH_TOKEN; // 从环境变量获取
    
    if (expectedToken) {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: '需要认证令牌' });
        }
        
        const token = authHeader.substring(7);
        if (token !== expectedToken) {
            return res.status(403).json({ error: '无效的认证令牌' });
        }
    }
    
    next();
};

// 健康检查端点
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'termux-remote-control'
    });
});

// 执行命令端点
app.post('/execute', authenticate, (req, res) => {
    const { command } = req.body;
    
    if (!command) {
        return res.status(400).json({ error: '命令不能为空' });
    }
    
    // 安全限制：禁止危险命令
    const dangerousCommands = [
        'rm -rf /',
        ':(){ :|:& };:',
        'mkfs',
        'dd if=/dev/random',
        'chmod -R 777 /'
    ];
    
    const isDangerous = dangerousCommands.some(cmd => command.includes(cmd));
    if (isDangerous) {
        return res.status(403).json({ 
            error: '出于安全考虑，此命令被禁止执行' 
        });
    }
    
    console.log(`执行命令: ${command}`);
    
    exec(command, { 
        timeout: 30000, // 30秒超时
        maxBuffer: 1024 * 1024 // 1MB输出限制
    }, (error, stdout, stderr) => {
        if (error) {
            console.error(`命令执行错误: ${error.message}`);
            return res.json({ 
                success: false, 
                error: error.message,
                stderr: stderr
            });
        }
        
        console.log(`命令执行成功: ${command}`);
        res.json({ 
            success: true, 
            output: stdout || '命令执行成功（无输出）',
            command: command,
            timestamp: new Date().toISOString()
        });
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🚀 Termux远程控制服务器已启动`);
    console.log(`📡 监听地址: http://localhost:${PORT}`);
    console.log(`🔒 请确保仅允许可信网络访问`);
    
    // 显示本机IP地址（用于局域网访问）
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    
    console.log('\n🌐 可用的网络接口:');
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                console.log(`   http://${net.address}:${PORT}`);
            }
        }
    }
    console.log('\n✅ 前端HTML文件可以通过上述地址访问');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n\n👋 正在关闭服务器...');
    process.exit(0);
});