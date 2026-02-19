<?php
// 使用SQLite数据库的API接口
require_once 'db_operations.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

try {
    // 初始化数据库
    $db = new WeddingDatabase();
    
    $method = $_SERVER['REQUEST_METHOD'];
    $input = json_decode(file_get_contents('php://input'), true);
    
    switch ($method) {
        case 'GET':
            $action = $_GET['action'] ?? 'getAll';
            switch ($action) {
                case 'getAll':
                    // 获取所有数据
                    $config = $db->getConfig();
                    $media = $db->getMedia();
                    $guests = $db->getGuests();
                    $statistics = $db->getStatistics();
                    
                    $data = [
                        'config' => $config['success'] ? $config['data'] : [],
                        'media' => $media['success'] ? $media['data'] : [],
                        'guests' => $guests['success'] ? $guests['data'] : [],
                        'statistics' => $statistics['success'] ? $statistics['data'] : []
                    ];
                    
                    echo json_encode(['success' => true, 'data' => $data]);
                    break;
                    
                case 'getConfig':
                    $result = $db->getConfig();
                    echo json_encode($result);
                    break;
                    
                case 'getMedia':
                    $result = $db->getMedia();
                    echo json_encode($result);
                    break;
                    
                case 'getGuests':
                    $result = $db->getGuests();
                    echo json_encode($result);
                    break;
                    
                case 'getStats':
                    $result = $db->getStatistics();
                    echo json_encode($result);
                    break;
                    
                default:
                    echo json_encode(['success' => false, 'message' => '未知操作']);
            }
            break;
            
        case 'POST':
            if (!isset($input['action'])) {
                echo json_encode(['success' => false, 'message' => '缺少操作参数']);
                break;
            }
            
            switch ($input['action']) {
                case 'saveConfig':
                    $result = $db->saveConfig($input['config']);
                    echo json_encode($result);
                    break;
                    
                case 'addMedia':
                    $result = $db->addMedia($input['media']);
                    echo json_encode($result);
                    break;
                    
                case 'addGuest':
                    $result = $db->addGuest($input['guest']);
                    echo json_encode($result);
                    break;
                    
                case 'deleteMedia':
                    $result = $db->deleteMedia($input['mediaId']);
                    echo json_encode($result);
                    break;
                    
                case 'clearAllData':
                    $result = $db->clearAllData();
                    echo json_encode($result);
                    break;
                    
                default:
                    echo json_encode(['success' => false, 'message' => '未知操作: ' . $input['action']]);
            }
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => '不支持的请求方法: ' . $method]);
    }
    
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => '数据库错误: ' . $e->getMessage()]);
}
?>
