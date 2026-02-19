// 后台管理系统JavaScript功能

// 全局变量
let currentPhotos = [];
let guestData = [];
let systemSettings = {
    maxGuests: 10,
    themeColor: '#d4af37',
    enableMessages: true,
    enableMap: true,
    enableCountdown: true
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
    loadGuestData();
    checkAudioStatus();
    setupEventListeners();
});

// 初始化管理系统
function initializeAdmin() {
    // 加载保存的设置
    loadSettings();
    
    // 显示欢迎消息
    showStatus('管理系统已加载完成', 'success');
    
    // 检查本地存储的数据
    const savedData = localStorage.getItem('weddingInvitations');
    if (savedData) {
        guestData = JSON.parse(savedData);
        updateGuestTable();
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 照片上传
    const photoInput = document.getElementById('photoInput');
    photoInput.addEventListener('change', handlePhotoUpload);
    
    // 音乐上传
    const musicFile = document.getElementById('musicFile');
    musicFile.addEventListener('change', handleMusicUpload);
    
    // 表单提交
    const basicForm = document.getElementById('basicForm');
    basicForm.addEventListener('submit', saveBasicInfo);
    
    // 拖拽上传
    setupDragAndDrop();
}

// 标签页切换
function showTab(tabName) {
    // 隐藏所有标签页
    const panels = document.querySelectorAll('.tab-panel');
    panels.forEach(panel => panel.classList.remove('active'));
    
    // 移除所有标签的激活状态
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // 显示选中的标签页
    document.getElementById(tabName + '-panel').classList.add('active');
    event.target.classList.add('active');
}

// 显示状态消息
function showStatus(message, type = 'success') {
    const statusDiv = document.getElementById('status-message');
    statusDiv.textContent = message;
    statusDiv.className = `status-message status-${type}`;
    statusDiv.style.display = 'block';
    
    // 3秒后自动隐藏
    setTimeout(() => {
        statusDiv.style.display = 'none';
    }, 3000);
}

// 保存基本信息
function saveBasicInfo(event) {
    event.preventDefault();
    
    const basicInfo = {
        groomName: document.getElementById('groomName').value,
        brideName: document.getElementById('brideName').value,
        weddingDate: document.getElementById('weddingDate').value,
        weddingVenue: document.getElementById('weddingVenue').value,
        weddingAddress: document.getElementById('weddingAddress').value,
        invitationText: document.getElementById('invitationText').value,
        loveStory: document.getElementById('loveStory').value
    };
    
    // 保存到本地存储
    localStorage.setItem('weddingBasicInfo', JSON.stringify(basicInfo));
    
    // 更新前端页面（如果存在）
    updateFrontendContent(basicInfo);
    
    showStatus('基本信息已保存成功！', 'success');
}

// 更新前端内容
function updateFrontendContent(basicInfo) {
    // 这里可以通过API或直接修改前端文件来更新内容
    // 为了演示，我们将数据保存到localStorage
    const frontendData = {
        ...basicInfo,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem('frontendContent', JSON.stringify(frontendData));
}

// 处理照片上传
function handlePhotoUpload(event) {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) return;
    
    files.forEach((file, index) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                addPhotoToGrid(e.target.result, `上传照片 ${currentPhotos.length + 1}`);
            };
            reader.readAsDataURL(file);
        }
    });
    
    showStatus(`成功上传 ${files.length} 张照片`, 'success');
}

// 添加照片到网格
function addPhotoToGrid(imageSrc, title) {
    currentPhotos.push({ src: imageSrc, title: title });
    
    const photoGrid = document.getElementById('photoGrid');
    const photoItem = document.createElement('div');
    photoItem.className = 'photo-item';
    
    photoItem.innerHTML = `
        <div class="photo-preview">
            <img src="${imageSrc}" alt="${title}">
        </div>
        <input type="text" placeholder="照片标题" value="${title}">
        <button class="btn btn-danger" onclick="removePhoto(this)">删除</button>
    `;
    
    photoGrid.appendChild(photoItem);
}

// 删除照片
function removePhoto(button) {
    const photoItem = button.parentElement;
    const photoGrid = document.getElementById('photoGrid');
    
    // 从数组中移除
    const index = Array.from(photoGrid.children).indexOf(photoItem);
    if (index > -1) {
        currentPhotos.splice(index, 1);
    }
    
    photoItem.remove();
    showStatus('照片已删除', 'success');
}

// 保存照片设置
function savePhotos() {
    const photoItems = document.querySelectorAll('.photo-item');
    const photos = [];
    
    photoItems.forEach((item, index) => {
        const img = item.querySelector('img');
        const titleInput = item.querySelector('input');
        
        if (img && titleInput) {
            photos.push({
                src: img.src,
                title: titleInput.value || `照片 ${index + 1}`,
                order: index
            });
        }
    });
    
    // 保存到本地存储
    localStorage.setItem('weddingPhotos', JSON.stringify(photos));
    
    showStatus(`已保存 ${photos.length} 张照片设置`, 'success');
}

// 处理音乐上传
function handleMusicUpload(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    if (!file.type.startsWith('audio/')) {
        showStatus('请选择音频文件', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        // 更新音频播放器
        const audioPlayer = document.getElementById('currentAudio');
        audioPlayer.src = e.target.result;
        
        // 更新音乐信息
        const musicTitle = document.getElementById('musicTitle').value || file.name;
        
        // 保存音乐设置
        const musicData = {
            src: e.target.result,
            title: musicTitle,
            filename: file.name,
            size: file.size,
            type: file.type
        };
        
        localStorage.setItem('weddingMusic', JSON.stringify(musicData));
        
        showStatus('背景音乐上传成功！', 'success');
        updateAudioStatus('音乐已上传');
    };
    
    reader.readAsDataURL(file);
}

// 上传音乐
function uploadMusic() {
    const musicFile = document.getElementById('musicFile');
    
    if (!musicFile.files[0]) {
        showStatus('请先选择音乐文件', 'error');
        return;
    }
    
    handleMusicUpload({ target: musicFile });
}

// 测试音频播放
function testAudio() {
    const audioPlayer = document.getElementById('currentAudio');
    
    if (audioPlayer.src) {
        audioPlayer.play().then(() => {
            showStatus('音频播放测试成功', 'success');
        }).catch(() => {
            showStatus('音频播放失败，请检查文件格式', 'error');
        });
    } else {
        showStatus('请先上传音乐文件', 'error');
    }
}

// 删除音乐
function removeMusic() {
    if (confirm('确定要删除当前背景音乐吗？')) {
        localStorage.removeItem('weddingMusic');
        
        const audioPlayer = document.getElementById('currentAudio');
        audioPlayer.src = '';
        
        updateAudioStatus('无音乐文件');
        showStatus('背景音乐已删除', 'success');
    }
}

// 检查音频状态
function checkAudioStatus() {
    const savedMusic = localStorage.getItem('weddingMusic');
    
    if (savedMusic) {
        const musicData = JSON.parse(savedMusic);
        const audioPlayer = document.getElementById('currentAudio');
        audioPlayer.src = musicData.src;
        
        updateAudioStatus(`已加载: ${musicData.title}`);
    } else {
        updateAudioStatus('未找到音频文件');
    }
}

// 更新音频状态
function updateAudioStatus(status) {
    document.getElementById('audioStatus').textContent = status;
}

// 加载宾客数据
function loadGuestData() {
    const savedData = localStorage.getItem('weddingInvitations');
    
    if (savedData) {
        guestData = JSON.parse(savedData);
        updateGuestTable();
    }
}

// 更新宾客表格
function updateGuestTable() {
    const tbody = document.getElementById('guestTableBody');
    tbody.innerHTML = '';
    
    if (guestData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #999;">暂无宾客数据</td></tr>';
        return;
    }
    
    guestData.forEach((guest, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${guest.guestName || '未填写'}</td>
            <td>${guest.guestPhone || '未填写'}</td>
            <td>${guest.guestCount || 1}人</td>
            <td>${guest.message || '无留言'}</td>
            <td>${new Date(guest.timestamp).toLocaleString()}</td>
            <td>
                <button class="btn btn-danger" onclick="deleteGuest(${index})">删除</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// 删除宾客数据
function deleteGuest(index) {
    if (confirm('确定要删除这条宾客数据吗？')) {
        guestData.splice(index, 1);
        localStorage.setItem('weddingInvitations', JSON.stringify(guestData));
        updateGuestTable();
        showStatus('宾客数据已删除', 'success');
    }
}

// 导出宾客数据
function exportGuestData() {
    if (guestData.length === 0) {
        showStatus('暂无数据可导出', 'error');
        return;
    }
    
    // 创建CSV内容
    const csvContent = [
        ['序号', '姓名', '电话', '人数', '祝福留言', '提交时间'],
        ...guestData.map((guest, index) => [
            index + 1,
            guest.guestName || '未填写',
            guest.guestPhone || '未填写',
            guest.guestCount || 1,
            guest.message || '无留言',
            new Date(guest.timestamp).toLocaleString()
        ])
    ].map(row => row.join(',')).join('\n');
    
    // 下载文件
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `宾客数据_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    showStatus('宾客数据导出成功', 'success');
}

// 清空宾客数据
function clearGuestData() {
    if (confirm('确定要清空所有宾客数据吗？此操作不可恢复！')) {
        guestData = [];
        localStorage.removeItem('weddingInvitations');
        updateGuestTable();
        showStatus('所有宾客数据已清空', 'success');
    }
}

// 保存系统设置
function saveSettings() {
    systemSettings = {
        maxGuests: parseInt(document.getElementById('maxGuests').value),
        themeColor: document.getElementById('themeColor').value,
        enableMessages: document.getElementById('enableMessages').checked,
        enableMap: document.getElementById('enableMap').checked,
        enableCountdown: document.getElementById('enableCountdown').checked
    };
    
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
    showStatus('系统设置已保存', 'success');
}

// 加载系统设置
function loadSettings() {
    const savedSettings = localStorage.getItem('systemSettings');
    
    if (savedSettings) {
        systemSettings = JSON.parse(savedSettings);
        
        // 更新界面
        document.getElementById('maxGuests').value = systemSettings.maxGuests;
        document.getElementById('themeColor').value = systemSettings.themeColor;
        document.getElementById('enableMessages').checked = systemSettings.enableMessages;
        document.getElementById('enableMap').checked = systemSettings.enableMap;
        document.getElementById('enableCountdown').checked = systemSettings.enableCountdown;
    }
}

// 生成二维码
function generateQR() {
    const url = window.location.origin + '/index.html';
    
    // 这里可以集成二维码生成库
    // 为了演示，我们显示URL
    const qrText = `请柬链接：${url}\n\n请将此链接分享给宾客，或生成二维码供扫描访问。`;
    
    alert(qrText);
    
    // 复制到剪贴板
    navigator.clipboard.writeText(url).then(() => {
        showStatus('请柬链接已复制到剪贴板', 'success');
    });
}

// 重置系统
function resetSystem() {
    if (confirm('确定要重置整个系统吗？这将清除所有数据和设置！')) {
        if (confirm('此操作不可恢复，请再次确认！')) {
            // 清除所有本地存储
            localStorage.clear();
            
            // 重新加载页面
            location.reload();
        }
    }
}

// 预览婚礼请柬
function previewWedding() {
    // 保存当前设置
    saveBasicInfo(new Event('submit'));
    
    // 在新窗口中打开请柬
    window.open('index.html', '_blank');
}

// 设置拖拽上传
function setupDragAndDrop() {
    const uploadArea = document.querySelector('.upload-area');
    
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        
        if (imageFiles.length > 0) {
            // 模拟文件输入
            const photoInput = document.getElementById('photoInput');
            const dt = new DataTransfer();
            
            imageFiles.forEach(file => dt.items.add(file));
            photoInput.files = dt.files;
            
            handlePhotoUpload({ target: photoInput });
        }
    });
}

// 实时数据监控（每30秒检查一次新的宾客数据）
setInterval(() => {
    const currentData = localStorage.getItem('weddingInvitations');
    if (currentData) {
        const newGuestData = JSON.parse(currentData);
        if (newGuestData.length !== guestData.length) {
            guestData = newGuestData;
            updateGuestTable();
            showStatus(`检测到新的宾客数据，共 ${guestData.length} 条记录`, 'success');
        }
    }
}, 30000);
