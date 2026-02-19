# 婚礼请柬系统 - 数据库使用说明

## 问题解决方案

### 已修复的问题

1. **✅ 后端视频保存失败**
   - 添加了5MB文件大小限制检查
   - 创建了真正的数据库存储系统
   - 提供了详细的错误提示

2. **✅ 跨浏览器数据共享问题**
   - 创建了基于PHP + JSON的数据库系统
   - 数据存储在服务器端，所有浏览器可共享
   - 提供了localStorage备用方案

3. **✅ 前端图片显示问题**
   - 实现了自动数据同步机制
   - 支持实时更新显示内容

## 新增文件说明

### 数据库文件
- `database/wedding_data.json` - 主数据存储文件
- `database/database.php` - PHP API接口文件

### JavaScript文件
- `js/database-api.js` - 数据库API封装类
- `js/frontend-data.js` - 前端数据管理器

## 部署说明

### 1. 服务器要求
- PHP 7.0 或更高版本
- 支持文件读写权限
- 支持CORS跨域请求

### 2. 文件权限设置
```bash
# 确保database目录有写权限
chmod 755 database/
chmod 666 database/wedding_data.json
```

### 3. 本地测试
如果在本地测试，需要启动PHP服务器：
```bash
# 在项目根目录执行
php -S localhost:8000
```

然后访问：`http://localhost:8000/index.html`

## 功能特性

### 1. 文件上传限制
- **图片文件**：最大1GB
- 支持格式：JPG, PNG, GIF, WEBP等

### 2. 数据存储
- **主存储**：服务器端JSON文件
- **备用存储**：浏览器localStorage
- **自动同步**：每5分钟同步一次

### 3. 跨浏览器支持
- 数据存储在服务器端
- 所有浏览器访问相同数据
- 实时同步更新

## API接口说明

### 获取数据
```javascript
// 获取所有数据
const result = await weddingDB.getAllData();

// 获取配置信息
const config = await weddingDB.getConfig();

// 获取媒体文件
const media = await weddingDB.getMedia();

// 获取宾客信息
const guests = await weddingDB.getGuests();
```

### 保存数据
```javascript
// 保存配置
await weddingDB.saveConfig(configData);

// 添加媒体文件
await weddingDB.addMedia(mediaData);

// 添加宾客信息
await weddingDB.addGuest(guestData);
```

### 删除数据
```javascript
// 删除媒体文件
await weddingDB.deleteMedia(mediaId);

// 删除宾客信息
await weddingDB.deleteGuest(guestId);
```

## 错误处理

### 1. 网络连接失败
- 自动切换到localStorage备用存储
- 显示"（本地）"标识提示用户

### 2. 文件过大
- 显示具体文件大小和限制（1GB）
- 阻止上传并提示用户

### 3. 服务器错误
- 显示详细错误信息
- 提供重试机制

## 数据备份

### 1. 自动备份
- 数据同时保存到localStorage
- 页面刷新时自动恢复

### 2. 手动备份
```javascript
// 导出所有数据
const data = await weddingDB.getAllData();
const dataStr = JSON.stringify(data, null, 2);
// 保存到文件或复制到剪贴板
```

## 故障排除

### 1. 图片不显示
- 检查网络连接
- 确认PHP服务器运行正常
- 查看浏览器控制台错误信息

### 2. 图片上传失败
- 检查文件大小（必须<1GB）
- 确认文件格式支持（JPG、PNG、GIF、WEBP）
- 检查服务器磁盘空间

### 3. 跨浏览器数据不同步
- 确认访问的是同一个服务器地址
- 检查PHP服务器是否正常运行
- 尝试手动刷新页面

## 技术支持

如果遇到问题，请检查：
1. 浏览器控制台错误信息
2. PHP服务器错误日志
3. 文件权限设置
4. 网络连接状态

## 更新日志

### v2.0.0 (当前版本)
- ✅ 修复视频保存失败问题
- ✅ 解决跨浏览器数据共享
- ✅ 添加文件大小限制
- ✅ 创建真正的数据库系统
- ✅ 实现自动数据同步
- ✅ 添加错误处理机制
