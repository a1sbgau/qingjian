// 婚礼请柬配置文件 - 前后端数据同步
window.weddingConfig = {
    // 基本信息
    groomName: '张三',
    brideName: '李四',
    weddingDate: '2024-12-25T14:00:00',
    weddingVenue: '北京·香格里拉大酒店',
    
    // 地图位置
    latitude: 39.904200,
    longitude: 116.407400,
    
    // 内容配置
    invitationText: '诚挚邀请您见证我们的幸福时刻',
    loveStory: '我们的爱情故事从这里开始...',
    
    // 图片配置
    images: [
        'assets/photo1.jpg',
        'assets/photo2.jpg',
        'assets/photo3.jpg'
    ],
    
    // 样式配置
    theme: {
        primaryColor: '#d4af37',
        secondaryColor: '#8b7355',
        fontFamily: 'Dancing Script'
    }
};

// 应用配置到页面的函数
function applyConfiguration(config) {
    if (!config) {
        // 尝试从localStorage加载配置
        const savedConfig = localStorage.getItem('weddingConfig');
        if (savedConfig) {
            config = JSON.parse(savedConfig);
        } else {
            config = window.weddingConfig;
        }
    }
    
    try {
        // 更新新人姓名
        const coupleNamesElement = document.querySelector('.couple-names');
        if (coupleNamesElement) {
            coupleNamesElement.textContent = `${config.groomName} & ${config.brideName}`;
        }
        
        // 更新婚礼日期
        const weddingDateElement = document.querySelector('.wedding-date');
        if (weddingDateElement) {
            const date = new Date(config.weddingDate);
            const formattedDate = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
            weddingDateElement.textContent = formattedDate;
        }
        
        // 更新婚礼地点
        const weddingLocationElement = document.querySelector('.wedding-location');
        if (weddingLocationElement) {
            weddingLocationElement.textContent = config.weddingVenue;
        }
        
        // 更新邀请文字
        const invitationTextElement = document.querySelector('.invitation-text');
        if (invitationTextElement) {
            invitationTextElement.textContent = config.invitationText;
        }
        
        // 更新爱情故事
        const loveStoryElement = document.querySelector('.love-story-text');
        if (loveStoryElement) {
            loveStoryElement.textContent = config.loveStory;
        }
        
        // 更新媒体轮播（支持图片和视频）
        updatePhotoCarousel(config.media || config.images);
        
        // 更新倒计时目标日期
        if (typeof initializeCountdown === 'function') {
            window.weddingTargetDate = new Date(config.weddingDate);
            initializeCountdown();
        }
        
        // 更新地图坐标
        window.weddingLocation = {
            latitude: config.latitude,
            longitude: config.longitude,
            address: config.weddingVenue
        };
        
        console.log('配置已应用到页面');
    } catch (error) {
        console.error('应用配置时出错:', error);
    }
}

// 更新媒体轮播（支持图片和视频）
function updatePhotoCarousel(mediaArray) {
    console.log('更新媒体轮播，媒体数量:', mediaArray ? mediaArray.length : 0);
    
    const photoContainer = document.querySelector('.photo-container');
    if (!photoContainer) {
        console.error('未找到 .photo-container 元素');
        return;
    }
    
    // 清空现有内容
    photoContainer.innerHTML = '';
    
    if (!mediaArray || mediaArray.length === 0) {
        console.log('没有媒体数据，使用默认提示');
        photoContainer.innerHTML = '<p style="text-align: center; color: #999;">暂无媒体文件</p>';
        return;
    }
    
    // 添加新媒体
    mediaArray.forEach((mediaItem, index) => {
        console.log('添加媒体:', index, mediaItem.type || '未知类型');
        
        const mediaContainer = document.createElement('div');
        mediaContainer.className = 'media-slide';
        mediaContainer.style.cursor = 'pointer';
        
        if (mediaItem.type === 'video') {
            // 创建视频元素
            const video = document.createElement('video');
            video.src = mediaItem.data || mediaItem.url || mediaItem;
            video.alt = mediaItem.name || `视频${index + 1}`;
            video.controls = true;
            video.preload = 'metadata';
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.objectFit = 'cover';
            
            // 添加视频播放图标覆盖层
            const overlay = document.createElement('div');
            overlay.className = 'video-play-overlay';
            overlay.innerHTML = `
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="5,3 19,12 5,21" fill="white"/>
                </svg>
            `;
            
            mediaContainer.appendChild(video);
            mediaContainer.appendChild(overlay);
        } else {
            // 创建图片元素
            const img = document.createElement('img');
            img.src = mediaItem.data || mediaItem.url || mediaItem;
            img.alt = mediaItem.name || `照片${index + 1}`;
            img.loading = 'lazy';
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'cover';
            
            mediaContainer.appendChild(img);
        }
        
        // 添加点击事件打开模态框
        mediaContainer.addEventListener('click', function() {
            openMediaModal(index);
        });
        
        photoContainer.appendChild(mediaContainer);
    });
    
    // 更新全局变量
    window.totalPhotos = mediaArray.length;
    window.currentMediaArray = mediaArray;
    window.slideIndex = 0;
    
    // 重新初始化轮播
    if (typeof showSlide === 'function') {
        showSlide(0);
        showSlide(window.slideIndex || 1);
    }
    
    console.log('图片轮播更新完成');
}

// 保存宾客信息到后端
function saveGuestInfo(guestInfo) {
    try {
        // 保存到localStorage
        let guestData = JSON.parse(localStorage.getItem('guestData') || '[]');
        const newGuest = {
            ...guestInfo,
            submitTime: new Date().toLocaleString(),
            id: Date.now()
        };
        guestData.push(newGuest);
        localStorage.setItem('guestData', JSON.stringify(guestData));
        
        // 通知后端管理界面
        if (window.parent !== window) {
            window.parent.postMessage({
                type: 'guestSubmission',
                data: newGuest
            }, '*');
        }
        
        // 更新访问量
        let pageViews = parseInt(localStorage.getItem('pageViews') || '0');
        pageViews++;
        localStorage.setItem('pageViews', pageViews.toString());
        
        console.log('宾客信息已保存:', newGuest);
        return true;
    } catch (error) {
        console.error('保存宾客信息失败:', error);
        return false;
    }
}

// 获取配置信息
function getConfiguration() {
    const savedConfig = localStorage.getItem('weddingConfig');
    if (savedConfig) {
        return JSON.parse(savedConfig);
    }
    return window.weddingConfig;
}

// 页面加载完成后应用配置
document.addEventListener('DOMContentLoaded', function() {
    // 延迟应用配置，确保所有元素都已加载
    setTimeout(() => {
        applyConfiguration();
    }, 100);
});

// 监听配置更新
window.addEventListener('storage', function(e) {
    if (e.key === 'weddingConfig') {
        applyConfiguration();
    }
});

// 媒体模态框功能（支持图片和视频）
function openImageModal(mediaSrc, index) {
    const mediaArray = window.currentMediaArray || [];
    const mediaItem = mediaArray[index] || { data: mediaSrc, type: 'image' };
    
    // 创建模态框
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    
    let mediaElement = '';
    if (mediaItem.type === 'video') {
        mediaElement = `<video src="${mediaItem.data || mediaSrc}" controls autoplay class="modal-media" style="max-width: 100%; max-height: 80vh; object-fit: contain;">您的浏览器不支持视频播放</video>`;
    } else {
        mediaElement = `<img src="${mediaItem.data || mediaSrc}" alt="照片${index + 1}" class="modal-media" style="max-width: 100%; max-height: 80vh; object-fit: contain;">`;
    }
    
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeImageModal()"></div>
        <div class="modal-content">
            <button class="modal-close" onclick="closeImageModal()">&times;</button>
            ${mediaElement}
            <div class="modal-nav">
                <button class="nav-btn prev-btn" onclick="navigateImage(-1)">‹</button>
                <span class="image-counter">${index + 1} / ${window.totalPhotos || 1}</span>
                <button class="nav-btn next-btn" onclick="navigateImage(1)">›</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // 存储当前媒体索引
    window.currentModalIndex = index;
    
    // 添加键盘事件
    document.addEventListener('keydown', handleModalKeydown);
}

// 兼容函数
function openMediaModal(index) {
    const mediaArray = window.currentMediaArray || [];
    if (index >= 0 && index < mediaArray.length) {
        const mediaItem = mediaArray[index];
        openImageModal(mediaItem.data || mediaItem.url || mediaItem, index);
    }
}

function closeImageModal() {
    const modal = document.querySelector('.image-modal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleModalKeydown);
    }
}

function navigateImage(direction) {
    const mediaArray = window.currentMediaArray || [];
    if (mediaArray.length === 0) return;
    
    window.currentModalIndex = (window.currentModalIndex + direction + mediaArray.length) % mediaArray.length;
    
    const modalContent = document.querySelector('.modal-content');
    const imageCounter = document.querySelector('.image-counter');
    
    if (modalContent && imageCounter) {
        const mediaItem = mediaArray[window.currentModalIndex];
        
        // 移除现有的媒体元素
        const existingMedia = modalContent.querySelector('.modal-media');
        if (existingMedia) {
            existingMedia.remove();
        }
        
        // 创建新的媒体元素
        let newMediaElement;
        if (mediaItem.type === 'video') {
            newMediaElement = document.createElement('video');
            newMediaElement.src = mediaItem.data || mediaItem.url || mediaItem;
            newMediaElement.controls = true;
            newMediaElement.autoplay = true;
            newMediaElement.className = 'modal-media';
            newMediaElement.style.cssText = 'max-width: 100%; max-height: 80vh; object-fit: contain;';
        } else {
            newMediaElement = document.createElement('img');
            newMediaElement.src = mediaItem.data || mediaItem.url || mediaItem;
            newMediaElement.alt = `照片${window.currentModalIndex + 1}`;
            newMediaElement.className = 'modal-media';
            newMediaElement.style.cssText = 'max-width: 100%; max-height: 80vh; object-fit: contain;';
        }
        
        // 插入新媒体元素到关闭按钮后面
        const closeBtn = modalContent.querySelector('.modal-close');
        closeBtn.insertAdjacentElement('afterend', newMediaElement);
        
        // 更新计数器
        imageCounter.textContent = `${window.currentModalIndex + 1} / ${mediaArray.length}`;
    }
}

function handleModalKeydown(event) {
    switch(event.key) {
        case 'Escape':
            closeImageModal();
            break;
        case 'ArrowLeft':
            navigateImage(-1);
            break;
        case 'ArrowRight':
            navigateImage(1);
            break;
    }
}

// 导出配置对象供其他脚本使用
window.getWeddingConfig = getConfiguration;
window.applyWeddingConfig = applyConfiguration;
window.saveGuestData = saveGuestInfo;
window.openImageModal = openImageModal;
window.closeImageModal = closeImageModal;
window.navigateImage = navigateImage;
