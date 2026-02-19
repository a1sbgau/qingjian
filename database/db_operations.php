<?php
// 数据库操作类
class WeddingDatabase {
    private $pdo;
    private $db_file;
    
    public function __construct() {
        $this->db_file = __DIR__ . '/wedding.db';
        $this->connect();
    }
    
    private function connect() {
        try {
            $this->pdo = new PDO("sqlite:" . $this->db_file);
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("数据库连接失败: " . $e->getMessage());
        }
    }
    
    // 保存配置
    public function saveConfig($config) {
        try {
            $this->pdo->beginTransaction();
            
            foreach ($config as $key => $value) {
                $stmt = $this->pdo->prepare("
                    INSERT INTO config (key, value, updated_at) 
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                    ON CONFLICT(key) DO UPDATE SET 
                    value = excluded.value, 
                    updated_at = CURRENT_TIMESTAMP
                ");
                $stmt->execute([$key, $value]);
            }
            
            $this->pdo->commit();
            return ['success' => true, 'message' => '配置保存成功'];
        } catch (Exception $e) {
            $this->pdo->rollBack();
            return ['success' => false, 'message' => '配置保存失败: ' . $e->getMessage()];
        }
    }
    
    // 获取配置
    public function getConfig() {
        try {
            $stmt = $this->pdo->query("SELECT key, value FROM config");
            $config = [];
            while ($row = $stmt->fetch()) {
                $config[$row['key']] = $row['value'];
            }
            return ['success' => true, 'data' => $config];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '获取配置失败: ' . $e->getMessage()];
        }
    }
    
    // 添加宾客信息
    public function addGuest($guestData) {
        try {
            $stmt = $this->pdo->prepare("
                INSERT INTO guests (name, phone, count, message, ip_address, user_agent) 
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            
            $ip = $_SERVER['REMOTE_ADDR'] ?? '';
            $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';
            
            $stmt->execute([
                $guestData['name'] ?? '',
                $guestData['phone'] ?? '',
                $guestData['count'] ?? 1,
                $guestData['message'] ?? '',
                $ip,
                $userAgent
            ]);
            
            $guestId = $this->pdo->lastInsertId();
            
            // 更新统计数据
            $this->updateStatistics();
            
            return ['success' => true, 'message' => '宾客信息保存成功', 'id' => $guestId];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '宾客信息保存失败: ' . $e->getMessage()];
        }
    }
    
    // 获取所有宾客信息
    public function getGuests() {
        try {
            $stmt = $this->pdo->query("
                SELECT id, name, phone, count, message, submit_time 
                FROM guests 
                ORDER BY submit_time DESC
            ");
            $guests = $stmt->fetchAll();
            return ['success' => true, 'data' => $guests];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '获取宾客信息失败: ' . $e->getMessage()];
        }
    }
    
    // 添加媒体文件
    public function addMedia($mediaData) {
        try {
            $stmt = $this->pdo->prepare("
                INSERT INTO media (filename, original_name, file_type, file_size, file_data, description) 
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            
            $filename = uniqid() . '_' . ($mediaData['name'] ?? 'unknown');
            $fileData = base64_decode(str_replace('data:image/', '', str_replace(';base64,', '', $mediaData['data'])));
            
            $stmt->execute([
                $filename,
                $mediaData['name'] ?? '',
                $mediaData['type'] ?? 'image',
                $mediaData['size'] ?? 0,
                $fileData,
                $mediaData['description'] ?? ''
            ]);
            
            $mediaId = $this->pdo->lastInsertId();
            
            return ['success' => true, 'message' => '媒体文件保存成功', 'id' => $mediaId];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '媒体文件保存失败: ' . $e->getMessage()];
        }
    }
    
    // 获取所有媒体文件
    public function getMedia() {
        try {
            $stmt = $this->pdo->query("
                SELECT id, filename, original_name, file_type, file_size, upload_time, description
                FROM media 
                ORDER BY upload_time DESC
            ");
            $media = $stmt->fetchAll();
            
            // 为每个媒体文件添加base64数据
            foreach ($media as &$item) {
                $stmt = $this->pdo->prepare("SELECT file_data FROM media WHERE id = ?");
                $stmt->execute([$item['id']]);
                $fileData = $stmt->fetchColumn();
                if ($fileData) {
                    $item['data'] = 'data:image/' . $item['file_type'] . ';base64,' . base64_encode($fileData);
                }
            }
            
            return ['success' => true, 'data' => $media];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '获取媒体文件失败: ' . $e->getMessage()];
        }
    }
    
    // 删除媒体文件
    public function deleteMedia($mediaId) {
        try {
            $stmt = $this->pdo->prepare("DELETE FROM media WHERE id = ?");
            $stmt->execute([$mediaId]);
            return ['success' => true, 'message' => '媒体文件删除成功'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '媒体文件删除失败: ' . $e->getMessage()];
        }
    }
    
    // 更新统计数据
    private function updateStatistics() {
        try {
            // 更新宾客总数
            $stmt = $this->pdo->query("SELECT SUM(count) as total_guests FROM guests");
            $totalGuests = $stmt->fetchColumn() ?: 0;
            
            // 更新页面访问量
            $stmt = $this->pdo->prepare("
                UPDATE statistics 
                SET guest_count = ?, page_views = page_views + 1, last_updated = CURRENT_TIMESTAMP 
                WHERE id = 1
            ");
            $stmt->execute([$totalGuests]);
        } catch (Exception $e) {
            // 统计更新失败不影响主要功能
            error_log("统计数据更新失败: " . $e->getMessage());
        }
    }
    
    // 获取统计数据
    public function getStatistics() {
        try {
            $stmt = $this->pdo->query("SELECT * FROM statistics WHERE id = 1");
            $stats = $stmt->fetch();
            
            if (!$stats) {
                // 如果没有统计数据，创建默认数据
                $this->pdo->exec("INSERT INTO statistics (id, page_views, guest_count) VALUES (1, 0, 0)");
                $stats = ['page_views' => 0, 'guest_count' => 0];
            }
            
            return ['success' => true, 'data' => $stats];
        } catch (Exception $e) {
            return ['success' => false, 'message' => '获取统计数据失败: ' . $e->getMessage()];
        }
    }
    
    // 清空所有数据
    public function clearAllData() {
        try {
            $this->pdo->beginTransaction();
            
            $this->pdo->exec("DELETE FROM guests");
            $this->pdo->exec("DELETE FROM media");
            $this->pdo->exec("UPDATE statistics SET page_views = 0, guest_count = 0 WHERE id = 1");
            
            $this->pdo->commit();
            return ['success' => true, 'message' => '所有数据已清空'];
        } catch (Exception $e) {
            $this->pdo->rollBack();
            return ['success' => false, 'message' => '清空数据失败: ' . $e->getMessage()];
        }
    }
}
?>
