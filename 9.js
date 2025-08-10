// force-connection-amf0-server.js - 使用正确的AMF0格式
const net = require('net');
const http = require('http');

console.log('💪 强制连接 + AMF0 综合服务器 (完全按官方格式)');

// ===========================================
// 1. Flash安全策略服务器 (端口843)
// ===========================================
const policyServer = net.createServer((socket) => {
    console.log('🔐 Flash安全策略请求');
    
    socket.on('data', (data) => {
        const request = data.toString().trim();
        if (request === '<policy-file-request/>') {
            const policy = '<?xml version="1.0"?><!DOCTYPE cross-domain-policy SYSTEM "/xml/dtds/cross-domain-policy.dtd"><cross-domain-policy><allow-access-from domain="*" to-ports="*" /></cross-domain-policy>\0';
            socket.write(policy);
            console.log('✅ 发送Flash安全策略');
        }
        socket.end();
    });
    
    socket.on('error', (err) => console.log('❌ 策略服务器错误:', err.message));
});

// ===========================================
// 2. 你的原始TCP强制连接服务器 (端口9999) - 完全不动
// ===========================================
const gameServer = net.createServer((socket) => {
    console.log('\n🔗 新的TCP连接建立');
    
    // 保持连接活跃
    socket.setKeepAlive(true, 1000);
    socket.setTimeout(0); // 禁用超时
    
    let connectionAlive = true;
    
    socket.on('data', (data) => {
        console.log(`📦 收到数据: ${data.length}字节`);
        
        // Flash安全策略
        if (data.toString().includes('<policy-file-request/>')) {
            const policy = '<?xml version="1.0"?><!DOCTYPE cross-domain-policy SYSTEM "/xml/dtds/cross-domain-policy.dtd"><cross-domain-policy><allow-access-from domain="*" to-ports="*" /></cross-domain-policy>\0';
            socket.write(policy);
            console.log('🔒 发送Flash安全策略');
            return;
        }
        
        // 立即响应任何请求，保持连接
        const response = createAlwaysSuccessResponse(data);
        socket.write(response);
        console.log('✅ 发送成功响应');
    });
    
    socket.on('close', () => {
        connectionAlive = false;
        console.log('🔌 连接关闭');
    });
    
    socket.on('error', (error) => {
        connectionAlive = false;
        console.log('❌ 连接错误:', error.message);
    });
    
    // 定期心跳，确保连接保持活跃
    const heartbeat = setInterval(() => {
        if (!connectionAlive || socket.destroyed) {
            clearInterval(heartbeat);
            return;
        }
        // 不主动发送心跳，只是检查状态
        console.log('💓 连接保持活跃');
    }, 5000);
});

// ===========================================
// 3. HTTP AMF0 服务器 (端口9898) - 完全按官方格式
// ===========================================
const httpServer = http.createServer((req, res) => {
    console.log(`\n🌍 AMF请求: ${req.method} ${req.url}`);
    
    // 处理CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.url === '/sg4399/gateways/index.php' && req.method === 'POST') {
        let body = Buffer.alloc(0);
        
        req.on('data', (chunk) => {
            body = Buffer.concat([body, chunk]);
        });
        
        req.on('end', () => {
            console.log(`📦 收到AMF0请求: ${body.length}字节`);
            
            // 返回完全按照官方格式的AMF0响应
            const amfResponse = createOfficialAMF0Response();
            
            console.log(`📤 发送官方格式AMF0响应: ${amfResponse.length}字节`);
            console.log(`🔍 响应十六进制:`, amfResponse.toString('hex'));
            
            res.writeHead(200, {
                'Content-Type': 'application/x-amf',
                'Content-Length': amfResponse.length
            });
            res.end(amfResponse);
            console.log('✅ 发送完全按官方格式的AMF0响应');
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

// ===========================================
// 4. 你的原始TCP响应函数 - 完全保持不变
// ===========================================
function createAlwaysSuccessResponse(data) {
    const buffer = Buffer.alloc(256);
    let pos = 0;
    
    // YMP包头
    buffer.write('YMP\0', pos); pos += 4;
    buffer[pos++] = 65;  // version
    buffer[pos++] = 0;   // preserve
    
    const packetSizePos = pos; pos += 2;
    
    // 尝试解析请求中的mark
    let mark = 1; // 默认登录响应
    if (data.length >= 10) {
        try {
            mark = data.readUInt16LE(8);
        } catch (e) {
            // 忽略解析错误
        }
    }
    
    buffer.writeUInt16LE(mark, pos); pos += 2;
    
    // 根据mark返回对应的成功响应
    if (mark === 1) {
        // 登录成功响应 - 保持你的原始数值
        console.log('📝 登录响应 (Mark: 1)');
        
        // uid - 保持原始值168168
        buffer[pos++] = 24 | 2; // TYPE_INT | SIZE_4
        buffer.writeUInt32LE(168168, pos); pos += 4;
        
        // version - 保持原始值16
        buffer[pos++] = 24 | 2;
        buffer.writeUInt32LE(16, pos); pos += 4;
        
        // serverTime
        buffer[pos++] = 232 | 4; // TYPE_TIME | SIZE_M
        buffer.writeUInt16LE(9, pos); pos += 2;
        const now = new Date();
        buffer.writeUInt16LE(now.getFullYear(), pos); pos += 2;
        buffer[pos++] = now.getMonth();
        buffer[pos++] = now.getDate();
        buffer[pos++] = now.getHours();
        buffer[pos++] = now.getMinutes();
        buffer[pos++] = now.getSeconds();
        buffer.writeUInt16LE(now.getMilliseconds(), pos); pos += 2;
        
        // news - 保持你的原始消息
        buffer[pos++] = 240 | 4; // TYPE_STRING | SIZE_M
        const news = '🎯 强制连接成功！存档应该显示了！';
        const newsBytes = Buffer.from(news, 'utf8');
        buffer.writeUInt16LE(newsBytes.length, pos); pos += 2;
        newsBytes.copy(buffer, pos); pos += newsBytes.length;
        
        // visitors - 保持原始值
        buffer[pos++] = 24 | 2;
        buffer.writeUInt32LE(1, pos); pos += 4;
        
    } else if (mark === 16) {
        // initLineAndRoom响应 - 保持你的原始数值
        console.log('🏠 线路房间响应 (Mark: 16)');
        
        // 返回完整的房间信息 - 保持原始值
        buffer[pos++] = 24 | 2; // 成功标志
        buffer.writeUInt32LE(1, pos); pos += 4;
        
        buffer[pos++] = 24 | 2; // 总线路数 - 保持原始值3
        buffer.writeUInt32LE(3, pos); pos += 4;
        
        buffer[pos++] = 24 | 2; // 总房间数 - 保持原始值10
        buffer.writeUInt32LE(10, pos); pos += 4;
        
        buffer[pos++] = 24 | 2; // 节点级别 - 保持原始值2
        buffer.writeUInt32LE(2, pos); pos += 4;
        
    } else {
        // 其他请求的通用成功响应
        console.log(`⚙️ 通用成功响应 (Mark: ${mark})`);
        
        buffer[pos++] = 24 | 2; // TYPE_INT | SIZE_4  
        buffer.writeUInt32LE(1, pos); pos += 4; // success = 1
    }
    
    // 设置实际包大小
    buffer.writeUInt16LE(pos, packetSizePos);
    
    return buffer.slice(0, pos);
}

// ===========================================
// 5. 完全按官方格式的AMF0响应 - 精确复制
// ===========================================
function createOfficialAMF0Response() {
    console.log('🎯 创建完全按官方格式的AMF0响应...');
    
    // 直接按照官方的二进制数据构造
    const amf0Data = Buffer.from([
        // AMF0 包头
        0x00, 0x00,  // 版本 = 0
        0x00, 0x00,  // 头数量 = 0
        0x00, 0x02,  // 消息数量 = 2
        
        // 消息1: /1/onResult -> "[]"
        0x00, 0x0B,  // 目标URI长度 = 11
        // "/1/onResult" 的UTF-8字节
        0x2F, 0x31, 0x2F, 0x6F, 0x6E, 0x52, 0x65, 0x73, 0x75, 0x6C, 0x74,
        0x00, 0x00,  // 响应URI长度 = 0 (不是"null")
        0xFF, 0xFF, 0xFF, 0xFF,  // 数据长度 = -1 (未指定)
        0x02,        // AMF0 字符串类型
        0x00, 0x02,  // 字符串长度 = 2
        0x5B, 0x5D,  // "[]"
        
        // 消息2: /2/onResult -> 5.27 (双精度浮点)
        0x00, 0x0B,  // 目标URI长度 = 11  
        // "/2/onResult" 的UTF-8字节
        0x2F, 0x32, 0x2F, 0x6F, 0x6E, 0x52, 0x65, 0x73, 0x75, 0x6C, 0x74,
        0x00, 0x00,  // 响应URI长度 = 0
        0xFF, 0xFF, 0xFF, 0xFF,  // 数据长度 = -1
        0x00,        // AMF0 数值类型
        // 5.27 的IEEE 754双精度表示
        0x40, 0x13, 0xEB, 0x85, 0x1E, 0xB8, 0x51, 0xEC
    ]);
    
    console.log(`📦 AMF0响应构造完成: ${amf0Data.length}字节`);
    console.log('✅ /1/onResult -> AMF0字符串 "[]"');
    console.log('✅ /2/onResult -> AMF0数值 5.27');
    
    return amf0Data;
}

// ===========================================
// 6. 启动服务器
// ===========================================
policyServer.listen(843, '127.0.0.1', () => {
    console.log('✅ Flash策略服务器: 127.0.0.1:843');
});

gameServer.listen(9999, '127.0.0.1', () => {
    console.log('✅ 你的原始TCP服务器: 127.0.0.1:9999');
    console.log('💪 专门保持连接状态为true');
});

httpServer.listen(9898, '127.0.0.1', () => {
    console.log('✅ 官方格式AMF0服务器: 127.0.0.1:9898');
    console.log('🎯 完全按照官方二进制格式！');
    console.log('📍 支持路径: /sg4399/gateways/index.php');
});

// 错误处理
gameServer.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.log('❌ TCP端口9999被占用，请先关闭其他9999端口的服务');
    } else {
        console.log('❌ 服务器错误:', error.message);
    }
});

httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log('❌ AMF端口9898被占用');
    } else {
        console.log('❌ AMF服务器错误:', err.message);
    }
});

policyServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log('⚠️ 策略端口843被占用');
    }
});
