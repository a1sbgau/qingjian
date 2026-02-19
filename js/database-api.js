// 数据库API接口
class WeddingDatabase {
    constructor() {
        this.baseUrl = './database/database.php';
        this.fallbackStorage = 'weddingData_fallback';
    }

    // 通用API请求方法
    async request(method, data = null) {
        try {
            const options = {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            if (data && method !== 'GET') {
                options.body = JSON.stringify(data);
            }

            const url = method === 'GET' && data ? 
                `${this.baseUrl}?${new URLSearchParams(data)}` : 
                this.baseUrl;

            const response = await fetch(url, options);
            const result = await response.json();

            if (result.success) {
                return result;
            } else {
                throw new Error(result.message || '请求失败');
            }
        } catch (error) {
            console.warn('数据库请求失败，使用本地存储:', error);
            return this.fallbackToLocalStorage(method, data);
        }
    }

    // 备用本地存储方案
    fallbackToLocalStorage(method, data) {
        const storageKey = this.fallbackStorage;
        let localData = JSON.parse(localStorage.getItem(storageKey) || '{}');

        // 确保数据结构
        if (!localData.config) localData.config = {};
        if (!localData.media) localData.media = [];
        if (!localData.guests) localData.guests = [];
        if (!localData.statistics) localData.statistics = { totalViews: 0, totalGuests: 0, totalMessages: 0 };

        switch (method) {
            case 'GET':
                const action = data?.action || 'getAll';
                switch (action) {
                    case 'getAll':
                        return { success: true, data: localData };
                    case 'getConfig':
                        return { success: true, data: localData.config };
                    case 'getMedia':
                        return { success: true, data: localData.media };
                    case 'getGuests':
                        return { success: true, data: localData.guests };
                    case 'getStats':
                        localData.statistics.totalViews++;
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, data: localData.statistics };
                }
                break;

            case 'POST':
                const postAction = data?.action;
                switch (postAction) {
                    case 'saveConfig':
                        localData.config = { ...localData.config, ...data.config };
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, message: '配置保存成功（本地）' };

                    case 'addMedia':
                        const mediaInfo = { ...data.media };
                        mediaInfo.id = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                        mediaInfo.uploadTime = new Date().toISOString();
                        localData.media.push(mediaInfo);
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, message: '媒体保存成功（本地）', id: mediaInfo.id };

                    case 'addGuest':
                        const guestInfo = { ...data.guest };
                        guestInfo.id = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                        guestInfo.submitTime = new Date().toISOString();
                        localData.guests.push(guestInfo);
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, message: '宾客信息保存成功（本地）', id: guestInfo.id };

                    case 'deleteMedia':
                        localData.media = localData.media.filter(item => item.id !== data.mediaId);
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, message: '媒体删除成功（本地）' };

                    case 'deleteGuest':
                        localData.guests = localData.guests.filter(item => item.id !== data.guestId);
                        localStorage.setItem(storageKey, JSON.stringify(localData));
                        return { success: true, message: '宾客信息删除成功（本地）' };
                }
                break;
        }

        return { success: false, message: '未知操作' };
    }

    // 获取所有数据
    async getAllData() {
        return await this.request('GET', { action: 'getAll' });
    }

    // 获取配置
    async getConfig() {
        return await this.request('GET', { action: 'getConfig' });
    }

    // 保存配置
    async saveConfig(config) {
        return await this.request('POST', { action: 'saveConfig', config: config });
    }

    // 获取媒体文件
    async getMedia() {
        return await this.request('GET', { action: 'getMedia' });
    }

    // 添加图片文件
    async addMedia(mediaData) {
        // 检查文件类型 - 只允许图片
        if (mediaData.type && mediaData.type !== 'image') {
            throw new Error('只支持图片文件上传');
        }
        
        // 检查文件大小
        const maxSize = 1024 * 1024 * 1024; // 1GB限制
        if (mediaData.data && mediaData.data.length > maxSize) {
            throw new Error('图片文件过大，请选择小于1GB的文件');
        }

        return await this.request('POST', { action: 'addMedia', media: mediaData });
    }

    // 删除媒体文件
    async deleteMedia(mediaId) {
        return await this.request('POST', { action: 'deleteMedia', mediaId: mediaId });
    }

    // 获取宾客信息
    async getGuests() {
        return await this.request('GET', { action: 'getGuests' });
    }

    // 添加宾客信息
    async addGuest(guestData) {
        return await this.request('POST', { action: 'addGuest', guest: guestData });
    }

    // 删除宾客信息
    async deleteGuest(guestId) {
        return await this.request('POST', { action: 'deleteGuest', guestId: guestId });
    }

    // 获取统计信息
    async getStatistics() {
        return await this.request('GET', { action: 'getStats' });
    }

    // 数据同步方法
    async syncData() {
        try {
            const result = await this.getAllData();
            if (result.success) {
                // 同步到localStorage作为备份
                localStorage.setItem(this.fallbackStorage, JSON.stringify(result.data));
                console.log('数据同步成功');
                return result.data;
            }
        } catch (error) {
            console.error('数据同步失败:', error);
            // 返回本地数据
            const localData = JSON.parse(localStorage.getItem(this.fallbackStorage) || '{}');
            return localData;
        }
    }
}

// 创建全局数据库实例
window.weddingDB = new WeddingDatabase();

// 导出供其他文件使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeddingDatabase;
}
