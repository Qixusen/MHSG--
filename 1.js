// server.js 或者 1.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');
const url = require('url'); // <-- 导入 url 模块

// 定义你的静态文件根目录
// __dirname 是当前 server.js 文件所在的目录
const rootDir = __dirname;

// 定义客户端会请求的特定服务器列表XML路径
// 客户端会请求这两个路径中的一个
const customXmlPathClient1 = '/xml/multi/img4399/com/1001.xml';
const customXmlPathClient2 = '/xml/multi/img4399/com/2012.xml';

// 定义你的自定义服务器列表XML内容
// *** 请将里面的 "你的服务器IP地址或域名" 和 "你的服务器端口号" 替换为你自己架设的服务器的实际信息！***
const modifiedXmlContent = `<servers>
<server>
<host>127.0.0.1</host>
<port>9999</port>
</server>
</servers>`;

// 替换为你实际的服务器信息
const yourServerIp = '127.0.0.1'; // 例如: '192.168.1.100'
const yourServerPort = '9999';     // 例如: '8888'

const finalModifiedXmlContent = `<servers>
<server>
<host>${yourServerIp}</host>
<port>${yourServerPort}</port>
</server>
</servers>`;


const server = http.createServer((req, res) => {
    console.log(`Request URL: ${req.url}`);

    // 解析请求URL，获取pathname（不包含查询字符串）
    const parsedUrl = url.parse(req.url);
    let filePath = '.' + parsedUrl.pathname; // 使用 pathname 作为文件路径的基础

    // 处理根路径 "/" 的情况，通常指向 index.html 或你的主 SWF 嵌入的 HTML 文件
    if (filePath === './') {
        filePath = './index.html'; // <-- 根据你的实际文件修改这里的入口文件名
    }

    // *** 关键部分：处理特定服务器列表XML文件的请求 ***
    // 客户端会请求 customXmlPathClient1 或 customXmlPathClient2
    if (parsedUrl.pathname === customXmlPathClient1 || parsedUrl.pathname === customXmlPathClient2) {
         // 这里我们直接返回我们修改后的XML内容
         // 如果你希望从一个 local_server_list.xml 文件读取内容，
         // 可以使用 fs.readFile(path.join(rootDir, 'local_server_list.xml'), ...) 代替这里的硬编码字符串
        res.writeHead(200, {
            'Content-Type': 'application/xml',
            'Content-Length': Buffer.byteLength(finalModifiedXmlContent, 'utf8') // 计算字节长度
        });
        res.end(finalModifiedXmlContent);
        console.log(`Served custom XML for ${req.url}`);
        return; // 结束当前请求处理
    }
    // *** 结束特定XML文件处理 ***


    // 对于其他所有请求，尝试查找并提供静态文件
    // 此时 filePath 已经是去除查询字符串的纯路径
    const absoluteFilePath = path.join(rootDir, filePath); // 构建服务器文件系统中的绝对路径

    // 检查文件是否存在并读取
    fs.readFile(absoluteFilePath, (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // 文件不存在 (404 Not Found)
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
                console.error(`File not found: ${absoluteFilePath}`);
            } else {
                // 其他服务器错误 (500 Internal Server Error)
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end(`Internal Server Error: ${err.message}`);
                console.error(`Error serving file ${absoluteFilePath}: ${err.message}`);
            }
            return; // 结束请求处理
        }

        // 确定文件的 MIME 类型，用于设置 Content-Type 响应头
        const contentType = mime.lookup(absoluteFilePath) || 'application/octet-stream';

        // 发送文件内容
        res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': data.length // 文件内容长度
        });
        res.end(data);
        console.log(`Served static file: ${req.url} (Mapped to: ${filePath}, Content-Type: ${contentType})`);
    });
});

// 服务器监听端口
const port = 8080; // 你可以根据需要修改端口

server.listen(port, '0.0.0.0', () => {
    console.log(`Node.js static server running on http://localhost:${port}`);
    console.log(`Also accessible via http://www.4399.com:${port}`);  // 新增这行
    console.log(`Serving files from: ${rootDir}`);
    console.log(`Custom XML for ${customXmlPathClient1} and ${customXmlPathClient2} will point to: ${yourServerIp}:${yourServerPort}`);
});

// 简单的错误处理，防止服务器因未捕获的错误崩溃
server.on('error', (err) => {
    console.error(`Server encountered an error: ${err.message}`);
    // 在生产环境中，你可能需要更复杂的错误处理和日志记录
});

// 提示用户如何配置客户端访问此服务器
console.log("\nTo make the client load files from this server:");
console.log("1. Modify your computer's Hosts file to redirect xml.multi.img4399.com to 127.0.0.1 (or the IP where this Node.js server is running).");
console.log(`   Add line: 127.0.0.1 xml.multi.img4399.com`);
console.log("2. Ensure all client files (SWF, HTML, PNG, XML, JS, etc.) are in the directory:");
console.log(`   ${rootDir}`);
console.log(`   And their relative paths match what the client code requests (e.g., lib/ui/load.swf should be at ${path.join(rootDir, 'lib/ui/load.swf')}).`);
console.log("3. Replace 'YOUR_SERVER_IP_OR_DOMAIN' and 'YOUR_SERVER_PORT' in this script with your actual game server's IP and port.");