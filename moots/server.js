const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const imageDir = path.join(root, 'images', 'Genshin Impact');
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8080);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.apng': 'image/apng',
  '.avif': 'image/avif', '.bmp': 'image/bmp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml'
};
const allowedImages = /\.(png|apng|jpe?g|webp|gif|avif|bmp|ico|svg)$/i;

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname); }
  catch { return send(res, 400, '잘못된 요청입니다.'); }

  if (pathname === '/api/genshin-images') {
    fs.readdir(imageDir, { withFileTypes: true }, (error, entries) => {
      if (error) return send(res, 500, '이미지 폴더를 읽을 수 없습니다.');
      const images = entries.filter(entry => entry.isFile() && allowedImages.test(entry.name))
        .map(entry => ({ name: entry.name, url: `images/Genshin%20Impact/${encodeURIComponent(entry.name)}` }))
        .sort((a, b) => a.name.localeCompare(b.name));
      send(res, 200, JSON.stringify({ images }), 'application/json; charset=utf-8');
    });
    return;
  }

  const imagePrefix = '/images/Genshin Impact/';
  if (pathname.startsWith(imagePrefix)) {
    const name = pathname.slice(imagePrefix.length);
    if (!name || name !== path.basename(name) || !allowedImages.test(name)) return send(res, 404, '이미지를 찾을 수 없습니다.');
    const file = path.join(imageDir, name);
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) return send(res, 404, '이미지를 찾을 수 없습니다.');
      res.writeHead(200, { 'Content-Type': types[path.extname(name).toLowerCase()] || 'application/octet-stream', 'Content-Length': stat.size, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    });
    return;
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
  if (!['index.html', 'app.js', 'style.css', 'diagnostics.js', 'html-to-image.min.js', 'genshin-manifest.js'].includes(relative)) return send(res, 404, '페이지를 찾을 수 없습니다.');
  const file = path.join(root, relative);
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) return send(res, 404, '페이지를 찾을 수 없습니다.');
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': stat.size, 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(file).pipe(res);
  });
}).listen(port, host, () => console.log(`프로필 꾸미기 앱: http://${host}:${port}`));
