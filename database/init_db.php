<?php
// 初始化SQLite数据库
$db_file = __DIR__ . '/wedding.db';

try {
    // 创建或连接到SQLite数据库
    $pdo = new PDO("sqlite:$db_file");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // 创建配置表
    $pdo->exec("CREATE TABLE IF NOT EXISTS config (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
    
    // 创建宾客信息表
    $pdo->exec("CREATE TABLE IF NOT EXISTS guests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        count INTEGER DEFAULT 1,
        message TEXT,
        submit_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_address TEXT,
        user_agent TEXT
    )");
    
    // 创建媒体文件表
    $pdo->exec("CREATE TABLE IF NOT EXISTS media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_size INTEGER,
        file_data BLOB,
        upload_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        description TEXT
    )");
    
    // 创建访问统计表
    $pdo->exec("CREATE TABLE IF NOT EXISTS statistics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        page_views INTEGER DEFAULT 0,
        guest_count INTEGER DEFAULT 0,
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
    
    // 插入默认配置
    $default_config = [
        'groomName' => '新郎姓名',
        'brideName' => '新娘姓名',
        'weddingDate' => '2024-12-31',
        'weddingVenue' => '北京·香格里拉大酒店',
        'venueAddress' => '北京市朝阳区紫竹院路29号',
        'latitude' => '39.904200',
        'longitude' => '116.407400',
        'invitationText' => '诚挚邀请您见证我们的幸福时刻',
        'loveStory' => '我们的爱情故事从这里开始...'
    ];
    
    foreach ($default_config as $key => $value) {
        $stmt = $pdo->prepare("INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)");
        $stmt->execute([$key, $value]);
    }
    
    // 插入默认统计数据
    $pdo->exec("INSERT OR IGNORE INTO statistics (id, page_views, guest_count) VALUES (1, 0, 0)");
    
    echo "数据库初始化成功！\n";
    echo "数据库文件位置: $db_file\n";
    
} catch (PDOException $e) {
    echo "数据库初始化失败: " . $e->getMessage() . "\n";
}
?>
