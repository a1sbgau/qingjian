// 前端数据加载和同步功能
class FrontendDataManager {
    constructor() {
        this.db = window.weddingDB;
        this.cache = {
            config: null,
            media: null,
            lastSync: null
        };
    }

    // 初始化前端数据
    async init() {
        console.log('初始化前端数据管理器');
        try {
            await this.syncAllData();
            this.setupAutoSync();
        } catch (error) {
            console.error('前端数据初始化失败:', error);
            this.loadFallbackData();
        }
    }

    // 同步所有数据
    async syncAllData() {
        try {
            const result = await this.db.getAllData();
            if (result.success) {
                this.cache.config = result.data.config;
                this.cache.media = result.data.media;
                this.cache.lastSync = new Date();
                
                // 更新前端显示
                this.updateFrontendDisplay();
                
                console.log('数据同步成功:', result.data);
                return result.data;
            }
        } catch (error) {
            console.error('数据同步失败:', error);
            this.loadFallbackData();
        }
    }

    // 加载备用数据（localStorage）
    loadFallbackData() {
        console.log('加载备用数据');
        const fallbackData = localStorage.getItem('weddingData_fallback');
        if (fallbackData) {
            const data = JSON.parse(fallbackData);
            this.cache.config = data.config || {};
            this.cache.media = data.media || [];
            this.updateFrontendDisplay();
        }
    }

    // 更新前端显示
    updateFrontendDisplay() {
        if (this.cache.config) {
            this.updateBasicInfo();
        }
        if (this.cache.media) {
            this.updateMediaDisplay();
        }
    }

    // 更新基本信息显示
    updateBasicInfo() {
        const config = this.cache.config;
        if (!config) return;

        // 更新新人姓名
        const coupleNames = document.querySelector('.couple-names');
        if (coupleNames && config.groomName && config.brideName) {
            coupleNames.textContent = `${config.groomName} & ${config.brideName}`;
        }

        // 更新婚礼日期
        const weddingDate = document.querySelector('.wedding-date');
        if (weddingDate && config.weddingDate) {
            const date = new Date(config.weddingDate);
            weddingDate.textContent = date.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        // 更新婚礼地点
        const weddingLocation = document.querySelector('.wedding-location');
        if (weddingLocation && config.weddingVenue) {
            weddingLocation.textContent = config.weddingVenue;
        }

        // 更新邀请文字
        const invitationText = document.querySelector('.invitation-text');
        if (invitationText && config.invitationText) {
            invitationText.textContent = config.invitationText;
        }

        // 更新爱情故事
        const storyContent = document.querySelector('.story-content');
        if (storyContent && config.loveStory) {
            storyContent.innerHTML = `<p>${config.loveStory}</p>`;
        }

        // 更新地址信息
        const addressText = document.getElementById('addressText');
        if (addressText && config.weddingVenue) {
            addressText.textContent = config.weddingVenue;
        }

        // 更新详细地址信息
        const venueDetail = document.getElementById('venueDetail');
        if (venueDetail && config.venueAddress) {
            venueDetail.textContent = config.venueAddress;
        } else if (venueDetail) {
            // 如果没有详细地址，隐藏该元素
            venueDetail.style.display = 'none';
        }

        // 更新婚礼流程页面的地点信息
        const timelineVenueName = document.getElementById('timelineVenueName');
        if (timelineVenueName && config.weddingVenue) {
            timelineVenueName.textContent = config.weddingVenue;
        }

        const timelineVenueAddress = document.getElementById('timelineVenueAddress');
        if (timelineVenueAddress && config.venueAddress) {
            timelineVenueAddress.textContent = config.venueAddress;
        }

        console.log('基本信息已更新');
    }

    // 更新图片显示
    updateMediaDisplay() {
        const media = this.cache.media;
        if (!media || media.length === 0) return;

        // 只显示图片文件（过滤掉可能存在的视频文件）
        const images = media.filter(item => item.type === 'image');
        this.updatePhotoCarousel(images);
        
        console.log('图片显示已更新，共', images.length, '张图片');
    }

    // 更新照片轮播
    updatePhotoCarousel(images) {
        const photoContainer = document.querySelector('.photo-container');
        if (!photoContainer || images.length === 0) return;

        // 清空现有内容
        photoContainer.innerHTML = '';

        // 添加图片
        images.forEach((image, index) => {
            const photoSlide = document.createElement('div');
            photoSlide.className = `photo-slide ${index === 0 ? 'active' : ''}`;
            photoSlide.innerHTML = `
                <img src="${image.data}" alt="${image.name}" loading="lazy">
                <div class="photo-caption">${image.name}</div>
            `;
            photoContainer.appendChild(photoSlide);
        });

        // 更新指示器
        this.updateCarouselIndicators(images.length);
    }

    // 更新轮播指示器
    updateCarouselIndicators(count) {
        const indicatorsContainer = document.querySelector('.carousel-indicators');
        if (!indicatorsContainer) return;

        indicatorsContainer.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const indicator = document.createElement('span');
            indicator.className = `indicator ${i === 0 ? 'active' : ''}`;
            indicator.onclick = () => this.showSlide(i + 1);
            indicatorsContainer.appendChild(indicator);
        }
    }

    // 显示指定幻灯片
    showSlide(n) {
        const slides = document.querySelectorAll('.photo-slide');
        const indicators = document.querySelectorAll('.indicator');
        
        if (slides.length === 0) return;
        
        // 处理索引边界
        if (n > slides.length) n = 1;
        if (n < 1) n = slides.length;
        
        // 更新显示
        slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === n - 1);
        });
        
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === n - 1);
        });
    }

    // 保存宾客信息
    async saveGuestInfo(guestData) {
        try {
            const result = await this.db.addGuest(guestData);
            if (result.success) {
                console.log('宾客信息保存成功:', result);
                return true;
            } else {
                console.error('宾客信息保存失败:', result.message);
                return false;
            }
        } catch (error) {
            console.error('宾客信息保存错误:', error);
            // 备用保存到localStorage
            this.saveGuestInfoFallback(guestData);
            return true;
        }
    }

    // 备用宾客信息保存
    saveGuestInfoFallback(guestData) {
        try {
            let guests = JSON.parse(localStorage.getItem('guestData_fallback') || '[]');
            guestData.id = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            guestData.submitTime = new Date().toISOString();
            guests.push(guestData);
            localStorage.setItem('guestData_fallback', JSON.stringify(guests));
            console.log('宾客信息已保存到本地备用存储');
        } catch (error) {
            console.error('备用保存失败:', error);
        }
    }

    // 设置自动同步
    setupAutoSync() {
        // 每5分钟同步一次数据
        setInterval(() => {
            this.syncAllData();
        }, 5 * 60 * 1000);

        // 页面获得焦点时同步
        window.addEventListener('focus', () => {
            this.syncAllData();
        });

        console.log('自动同步已设置');
    }

    // 获取配置信息
    getConfig() {
        return this.cache.config || {};
    }

    // 获取媒体信息
    getMedia() {
        return this.cache.media || [];
    }
}

// 创建全局实例
window.frontendDataManager = new FrontendDataManager();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.frontendDataManager.init();
});

// 导出供其他文件使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FrontendDataManager;
}
