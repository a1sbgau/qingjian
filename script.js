// Global variables
let currentPage = 1;
let totalPages = 5;
let guestCount = 1;
let slideIndex = 1;
const totalPhotos = 6; // 预设照片总数
let isAudioPlaying = false;
let guestInfo = {
    count: 1,
    name: '',
    phone: '',
    message: ''
};

// 统一的页面跳转函数
function nextPage() {
    console.log('=== nextPage函数被调用 ===');
    console.log(`当前页面: ${currentPage}, 总页面: ${totalPages}`);
    
    if (currentPage < totalPages) {
        const nextPageNum = currentPage + 1;
        console.log(`切换到第${nextPageNum}页`);
        goToPage(nextPageNum);
    } else {
        console.log('已经是最后一页');
    }
}

// 确保nextPage函数在全局作用域可用
window.nextPage = nextPage;

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，开始初始化...');
    
    // 使用requestAnimationFrame优化初始化
    requestAnimationFrame(() => {
        // 初始化页面
        initializePage();
        
        // 初始化音频
        initializeAudio();
        
        // 确保音频按钮事件绑定
        setTimeout(() => {
            setupAudioStartButton();
            console.log('音频按钮事件重新绑定完成');
        }, 200);
        
        // 初始化倒计时
        initializeCountdown();
        
        // 延迟初始化动画以提升性能
        setTimeout(() => {
            initializeSakura();
            initializeCarousel();
        }, 100);
        
        // 初始化地图
        initializeMap();
        
        // 应用配置
        applyWeddingConfig();
        
        // 加载共享数据供用户查看
        loadSharedDataForUsers();
        
        console.log('页面初始化完成');
    });
    
    // 优化按钮点击事件
    optimizeButtonEvents();
    
    // 确保下一步按钮事件正常工作 - 多次尝试绑定
    setTimeout(() => {
        setupNextButtonEvents();
    }, 300);
    
    // 再次尝试绑定，确保按钮可用
    setTimeout(() => {
        setupNextButtonEvents();
        console.log('第二次绑定下一步按钮事件');
    }, 1000);
    
    // 最后一次尝试
    setTimeout(() => {
        setupNextButtonEvents();
        console.log('第三次绑定下一步按钮事件');
    }, 2000);
    
    initializeSakuraEffect();
    
    // 立即创建几个测试樱花
    setTimeout(() => {
        console.log('创建测试樱花');
        testSakura();
    }, 500);
});

// 优化按钮事件处理
function optimizeButtonEvents() {
    // 为所有下一步按钮添加节流
    const nextButtons = document.querySelectorAll('.next-btn');
    nextButtons.forEach(button => {
        const originalOnclick = button.onclick;
        button.onclick = throttle(() => {
            if (originalOnclick) originalOnclick();
        }, 300);
    });
    
    // 为智能导航按钮添加节流
    const navButtons = document.querySelectorAll('.smart-nav-btn, .map-btn');
    navButtons.forEach(button => {
        const originalOnclick = button.onclick;
        if (originalOnclick) {
            button.onclick = throttle(() => {
                originalOnclick();
            }, 500);
        }
    });
}

// Audio Control - Enhanced for mobile H5 with aggressive autoplay
let audioContext;
let audioSource;
let audioBuffer;

function initializeAudio() {
    const audio = document.getElementById('backgroundMusic');
    const audioControl = document.getElementById('audioControl');
    const audioIcon = document.getElementById('audioIcon');
    
    // Set initial state
    updateAudioIcon(false);
    audioControl.classList.add('muted');
    
    // 创建AudioContext用于绕过自动播放限制
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        console.log('AudioContext创建成功');
    } catch (e) {
        console.log('AudioContext创建失败:', e);
    }
    
    // 音频加载状态监听
    audio.addEventListener('loadstart', () => {
        console.log('开始加载音频文件');
        audioControl.classList.add('loading');
        audioControl.classList.remove('error');
    });
    
    audio.addEventListener('loadeddata', () => {
        console.log('音频文件加载成功');
        audioControl.classList.remove('loading');
        // 不要在这里移除muted状态，等用户交互后再处理
    });
    
    audio.addEventListener('canplay', () => {
        console.log('音频可以播放');
        audioControl.classList.remove('loading', 'error');
    });
    
    audio.addEventListener('error', (e) => {
        console.error('音频加载失败:', e);
        audioControl.classList.add('muted', 'error');
        audioControl.classList.remove('loading', 'playing');
    });
    
    audio.addEventListener('stalled', () => {
        console.log('音频加载停滞');
        audioControl.classList.add('loading');
    });
    
    audio.addEventListener('waiting', () => {
        console.log('音频缓冲中');
        audioControl.classList.add('loading');
    });
    
    audio.addEventListener('canplaythrough', () => {
        console.log('音频完全加载完成');
        audioControl.classList.remove('loading');
        
        // 音频完全加载后，立即尝试播放
        if (!isAudioPlaying) {
            console.log('音频完全加载，立即尝试播放');
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    isAudioPlaying = true;
                    audioControl.classList.add('playing');
                    audioControl.classList.remove('muted');
                    updateAudioIcon(true);
                    hasUserInteracted = true;
                    console.log('音频加载完成后自动播放成功');
                }).catch(() => {
                    console.log('音频加载完成但自动播放被阻止');
                });
            }
        }
    });
    
    // 预加载音频但不自动播放
    audio.load();
    
    // 添加详细的调试信息
    setTimeout(() => {
        console.log('音频调试信息:');
        console.log('- readyState:', audio.readyState);
        console.log('- networkState:', audio.networkState);
        console.log('- currentSrc:', audio.currentSrc);
        console.log('- duration:', audio.duration);
        console.log('- error:', audio.error);
        
        if (audio.error) {
            console.error('音频错误详情:', {
                code: audio.error.code,
                message: audio.error.message
            });
        }
    }, 2000);
    
    // 监听用户的第一次交互
    let hasUserInteracted = false;
    
    const enableAudioOnInteraction = () => {
        if (!hasUserInteracted) {
            hasUserInteracted = true;
            console.log('检测到用户交互，立即尝试播放音频');
            
            // 立即尝试播放，不等待完全加载
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    isAudioPlaying = true;
                    audioControl.classList.add('playing');
                    audioControl.classList.remove('muted');
                    updateAudioIcon(true);
                    console.log('音频自动播放成功');
                }).catch((error) => {
                    console.log('音频播放失败:', error.message);
                    // 如果播放失败，稍后重试
                    setTimeout(() => {
                        retryAudioPlay();
                    }, 500);
                });
            }
            
            // 移除事件监听器
            document.removeEventListener('click', enableAudioOnInteraction);
            document.removeEventListener('touchstart', enableAudioOnInteraction);
        }
    };
    
    // 监听用户交互事件 - 更积极的自动播放
    document.addEventListener('click', enableAudioOnInteraction);
    document.addEventListener('touchstart', enableAudioOnInteraction);
    
    // 尝试自动播放，如果失败则显示启动按钮
    attemptAutoPlayOrShowButton();
    
    // 设置音频启动按钮事件
    setupAudioStartButton();
    
    // 移除复杂的重试机制，使用简单直接的方法
    
    // Audio event listeners
    audio.addEventListener('play', () => {
        isAudioPlaying = true;
        audioControl.classList.add('playing');
        audioControl.classList.remove('muted');
        updateAudioIcon(true);
    });
    
    audio.addEventListener('pause', () => {
        isAudioPlaying = false;
        audioControl.classList.remove('playing');
        audioControl.classList.add('muted');
        updateAudioIcon(false);
    });
    
    // Click handler with haptic feedback
    audioControl.addEventListener('click', function() {
        // Haptic feedback for mobile
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        toggleAudio();
    });
    
    // Touch events for better mobile experience
    audioControl.addEventListener('touchstart', function(e) {
        e.preventDefault();
        this.style.transform = 'scale(0.95)';
    });
    
    audioControl.addEventListener('touchend', function(e) {
        e.preventDefault();
        this.style.transform = '';
    });
}

function toggleAudio() {
    const audio = document.getElementById('backgroundMusic');
    const audioControl = document.getElementById('audioControl');
    
    console.log('音频控制按钮点击 - 当前状态:', {
        isAudioPlaying: isAudioPlaying,
        paused: audio.paused,
        muted: audio.muted
    });
    
    if (isAudioPlaying) {
        // 暂停音频
        audio.pause();
        isAudioPlaying = false;
        audioControl.classList.remove('playing');
        audioControl.classList.add('muted');
        updateAudioIcon(false);
        console.log('用户暂停音频');
    } else {
        // 播放音频
        audio.muted = false; // 确保不是静音状态
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                isAudioPlaying = true;
                audioControl.classList.add('playing');
                audioControl.classList.remove('muted');
                updateAudioIcon(true);
                console.log('用户开始播放音频');
            }).catch(error => {
                console.log('用户手动播放失败:', error);
                // 尝试静音播放然后取消静音
                audio.muted = true;
                audio.play().then(() => {
                    setTimeout(() => {
                        audio.muted = false;
                        isAudioPlaying = true;
                        audioControl.classList.add('playing');
                        audioControl.classList.remove('muted');
                        updateAudioIcon(true);
                        console.log('静音播放后取消静音成功');
                    }, 300);
                }).catch(() => {
                    console.log('静音播放也失败');
                    audio.muted = false;
                });
            });
        }
    }
}

function updateAudioIcon(playing) {
    const audioIcon = document.getElementById('audioIcon');
    
    if (playing) {
        audioIcon.innerHTML = '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>';
    } else {
        audioIcon.innerHTML = '<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>';
    }
}

// 音频提示功能已移除，保持页面交互流畅

// 重试音频播放
function retryAudioPlay() {
    const audio = document.getElementById('backgroundMusic');
    
    console.log('重试音频播放，当前状态:', audio.readyState);
    
    if (audio.readyState >= 1) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                isAudioPlaying = true;
                const audioControl = document.getElementById('audioControl');
                audioControl.classList.add('playing');
                audioControl.classList.remove('muted');
                updateAudioIcon(true);
                console.log('重试播放成功');
            }).catch(() => {
                console.log('重试播放失败，但不影响用户体验');
            });
        }
    } else {
        console.log('音频未准备好，跳过重试');
    }
}

// 手动开始音频播放
function startAudioManually() {
    const audio = document.getElementById('backgroundMusic');
    
    // 降低加载要求，只要有基本数据就尝试
    if (audio.readyState < 1) {
        console.log('重新加载音频文件');
        audio.load();
        
        // 等待加载或超时
        const loadTimeout = setTimeout(() => {
            console.log('音频加载超时，尝试播放');
            attemptPlay();
        }, 3000);
        
        audio.addEventListener('loadstart', () => {
            console.log('音频开始加载');
        }, { once: true });
        
        audio.addEventListener('canplay', () => {
            console.log('音频可以播放');
            clearTimeout(loadTimeout);
            attemptPlay();
        }, { once: true });
        
    } else {
        attemptPlay();
    }
    
    function attemptPlay() {
        // 确保音频处于暂停状态
        if (!audio.paused) {
            audio.pause();
        }
        
        setTimeout(() => {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    isAudioPlaying = true;
                    const audioControl = document.getElementById('audioControl');
                    audioControl.classList.add('playing');
                    audioControl.classList.remove('muted');
                    updateAudioIcon(true);
                    
                    closeAudioPrompt();
                    console.log('用户手动开启音频播放成功');
                }).catch((error) => {
                    console.error('手动播放失败:', error);
                    // 尝试使用备用音频源
                    tryFallbackAudio();
                });
            }
        }, 100);
    }
}

// 尝试备用音频源
function tryFallbackAudio() {
    const audio = document.getElementById('backgroundMusic');
    const sources = audio.querySelectorAll('source');
    
    console.log('尝试使用备用音频源');
    
    // 尝试切换到MP3格式
    if (sources.length > 1) {
        // 移除AAC源，只保留MP3
        const aacSource = sources[0];
        if (aacSource && aacSource.src.includes('.aac')) {
            aacSource.remove();
            audio.load();
            
            setTimeout(() => {
                const playPromise = audio.play();
                if (playPromise !== undefined) {
                    playPromise.then(() => {
                        isAudioPlaying = true;
                        const audioControl = document.getElementById('audioControl');
                        audioControl.classList.add('playing');
                        audioControl.classList.remove('muted');
                        updateAudioIcon(true);
                        closeAudioPrompt();
                        console.log('备用音频播放成功');
                    }).catch((error) => {
                        console.error('备用音频也失败了:', error);
                        showAudioError();
                    });
                }
            }, 500);
        }
    } else {
        showAudioError();
    }
}

// 加载提示功能已简化，不显示弹窗

// 音频错误处理已简化，不显示弹窗
function showAudioError() {
    console.log('音频加载失败，但不影响用户浏览体验');
    // 不显示任何弹窗，让用户正常使用页面
}

// 重新加载音频 - 简化版本
function reloadAudio() {
    const audio = document.getElementById('backgroundMusic');
    console.log('重新加载音频文件');
    
    // 重新加载音频，不显示任何弹窗
    audio.load();
    
    // 监听加载事件
    audio.addEventListener('canplay', () => {
        console.log('音频重新加载成功');
        // 尝试播放但不强制
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log('音频播放成功');
                isAudioPlaying = true;
                const audioControl = document.getElementById('audioControl');
                audioControl.classList.add('playing');
                audioControl.classList.remove('muted');
                updateAudioIcon(true);
            }).catch(() => {
                console.log('音频播放失败，但不影响用户体验');
            });
        }
    }, { once: true });
    
    audio.addEventListener('error', () => {
        console.log('音频重新加载失败，但不影响页面使用');
    }, { once: true });
}

// 尝试自动播放或显示启动按钮
function attemptAutoPlayOrShowButton() {
    const audio = document.getElementById('backgroundMusic');
    const audioControl = document.getElementById('audioControl');
    const overlay = document.getElementById('audioStartOverlay');
    
    console.log('尝试自动播放音频');
    
    // 检查是否已经在静音状态下播放
    if (!audio.paused && audio.muted) {
        console.log('检测到静音自动播放，取消静音并隐藏覆盖层');
        audio.muted = false;
        isAudioPlaying = true;
        audioControl.classList.add('playing');
        audioControl.classList.remove('muted');
        updateAudioIcon(true);
        hideAudioStartOverlay();
        return;
    }
    
    // 尝试直接播放
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            console.log('自动播放成功，隐藏覆盖层');
            isAudioPlaying = true;
            audioControl.classList.add('playing');
            audioControl.classList.remove('muted');
            updateAudioIcon(true);
            hideAudioStartOverlay();
        }).catch(() => {
            console.log('自动播放被阻止，显示启动按钮');
            // 显示启动覆盖层
            overlay.style.display = 'flex';
        });
    } else {
        // 显示启动覆盖层
        overlay.style.display = 'flex';
    }
}

// 简化的按钮事件设置
function setupNextButtonEvents() {
    const nextButtons = document.querySelectorAll('.next-btn');
    console.log('找到下一步按钮数量:', nextButtons.length);
    
    nextButtons.forEach((button, index) => {
        console.log(`检查第${index + 1}个按钮的onclick属性`);
        
        // 只添加视觉反馈，不干扰onclick
        button.addEventListener('mousedown', function() {
            button.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', function() {
            button.style.transform = '';
        });
        
        button.addEventListener('mouseleave', function() {
            button.style.transform = '';
        });
        
        console.log(`第${index + 1}个下一步按钮视觉反馈已设置`);
    });
}

// 直接处理开始按钮点击
function handleStartClick() {
    console.log('直接处理开始按钮点击');
    
    // 防止重复点击
    if (window.startButtonClicked) {
        console.log('按钮已被点击，防止重复');
        return;
    }
    window.startButtonClicked = true;
    
    // 重置防重复标志
    setTimeout(() => {
        window.startButtonClicked = false;
    }, 1000);
    
    startAudioFromButton();
}

// 设置音频启动按钮
function setupAudioStartButton() {
    const startBtn = document.getElementById('audioStartBtn');
    const overlay = document.getElementById('audioStartOverlay');
    
    console.log('设置音频启动按钮事件', startBtn ? '按钮找到' : '按钮未找到');
    
    if (startBtn) {
        // 移除可能存在的旧事件监听器
        startBtn.onclick = null;
        
        // 使用多种方式绑定事件以确保兼容性
        startBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('用户点击音频启动按钮');
            startAudioFromButton();
        };
        
        // 添加触摸事件支持
        startBtn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            console.log('触摸启动按钮');
            startAudioFromButton();
        }, { passive: false });
        
        // 添加点击事件作为备用
        startBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('点击启动按钮');
            startAudioFromButton();
        });
    }
    
    // 点击覆盖层背景也可以启动
    if (overlay) {
        overlay.onclick = function(e) {
            if (e.target === overlay) {
                console.log('点击覆盖层启动');
                startAudioFromButton();
            }
        };
    }
}

// 从按钮启动音频
function startAudioFromButton() {
    const audio = document.getElementById('backgroundMusic');
    const audioControl = document.getElementById('audioControl');
    
    console.log('从按钮启动音频播放');
    
    // 确保音频不是静音状态
    audio.muted = false;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            console.log('按钮启动音频成功');
            isAudioPlaying = true;
            audioControl.classList.add('playing');
            audioControl.classList.remove('muted');
            updateAudioIcon(true);
            hideAudioStartOverlay();
        }).catch((error) => {
            console.log('按钮启动音频失败:', error);
            // 即使失败也隐藏覆盖层，让用户继续浏览
            hideAudioStartOverlay();
        });
    }
}

// 隐藏音频启动覆盖层
function hideAudioStartOverlay() {
    const overlay = document.getElementById('audioStartOverlay');
    if (overlay) {
        overlay.classList.add('hidden');
        setTimeout(() => {
            overlay.style.display = 'none';
        }, 500);
    }
}

// 强制自动播放函数 - 使用多种技术绕过浏览器限制
function forceAutoPlay() {
    const audio = document.getElementById('backgroundMusic');
    
    // 方法1: 利用HTML中的muted autoplay属性
    if (audio.muted) {
        console.log('检测到静音自动播放，准备取消静音');
        setTimeout(() => {
            audio.muted = false;
            isAudioPlaying = true;
            const audioControl = document.getElementById('audioControl');
            audioControl.classList.add('playing');
            audioControl.classList.remove('muted');
            updateAudioIcon(true);
            console.log('静音自动播放后取消静音成功');
        }, 200);
        return;
    }
    
    // 方法2: 设置音量为0然后播放，再恢复音量
    console.log('尝试静音播放技巧');
    const originalVolume = audio.volume;
    audio.volume = 0;
    audio.play().then(() => {
        console.log('静音播放成功，恢复音量');
        setTimeout(() => {
            audio.volume = originalVolume;
            isAudioPlaying = true;
            const audioControl = document.getElementById('audioControl');
            audioControl.classList.add('playing');
            audioControl.classList.remove('muted');
            updateAudioIcon(true);
        }, 100);
    }).catch(() => {
        audio.volume = originalVolume;
        console.log('静音播放也被阻止');
    });
    
    // 方法2: 使用AudioContext解锁
    if (audioContext && audioContext.state === 'suspended') {
        console.log('尝试解锁AudioContext');
        audioContext.resume().then(() => {
            console.log('AudioContext解锁成功');
            setTimeout(() => {
                audio.play().then(() => {
                    isAudioPlaying = true;
                    const audioControl = document.getElementById('audioControl');
                    audioControl.classList.add('playing');
                    audioControl.classList.remove('muted');
                    updateAudioIcon(true);
                    console.log('AudioContext解锁后播放成功');
                }).catch(() => {
                    console.log('AudioContext解锁后播放仍失败');
                });
            }, 100);
        });
    }
}

// 激进的自动播放策略
function aggressiveAutoPlay() {
    const audio = document.getElementById('backgroundMusic');
    
    // 方法1: 快速连续播放尝试
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            if (!isAudioPlaying) {
                audio.play().then(() => {
                    isAudioPlaying = true;
                    const audioControl = document.getElementById('audioControl');
                    audioControl.classList.add('playing');
                    audioControl.classList.remove('muted');
                    updateAudioIcon(true);
                    console.log(`第${i+1}次激进尝试播放成功`);
                }).catch(() => {
                    // 静默失败
                });
            }
        }, i * 200);
    }
    
    // 方法2: 使用不同的时机
    setTimeout(() => {
        if (!isAudioPlaying) {
            // 尝试在页面完全稳定后播放
            audio.currentTime = 0;
            audio.play().then(() => {
                isAudioPlaying = true;
                const audioControl = document.getElementById('audioControl');
                audioControl.classList.add('playing');
                audioControl.classList.remove('muted');
                updateAudioIcon(true);
                console.log('延迟激进播放成功');
            }).catch(() => {
                console.log('延迟激进播放失败');
            });
        }
    }, 2000);
}

// 使用AudioContext播放
function tryAudioContextPlay() {
    if (!audioContext) return;
    
    const audio = document.getElementById('backgroundMusic');
    
    // 如果AudioContext被暂停，先恢复
    if (audioContext.state === 'suspended') {
        audioContext.resume().then(() => {
            console.log('AudioContext恢复成功，尝试播放');
            audio.play().then(() => {
                isAudioPlaying = true;
                const audioControl = document.getElementById('audioControl');
                audioControl.classList.add('playing');
                audioControl.classList.remove('muted');
                updateAudioIcon(true);
                console.log('AudioContext恢复后播放成功');
            }).catch(() => {
                console.log('AudioContext恢复后播放仍失败');
            });
        });
    }
}

// 音频提示关闭功能已移除

// 移除重复的nextPage函数定义，使用上面统一的版本

function goToPage(pageNumber) {
    console.log(`=== goToPage被调用，目标页面: ${pageNumber} ===`);
    console.log(`当前页面: ${currentPage}, 目标页面: ${pageNumber}`);
    
    if (pageNumber < 1 || pageNumber > totalPages) {
        console.error(`页面编号无效: ${pageNumber}, 有效范围: 1-${totalPages}`);
        return;
    }
    
    // 立即执行页面切换，不使用requestAnimationFrame避免时序问题
    const currentPageElement = document.getElementById(`page${currentPage}`);
    const targetPageElement = document.getElementById(`page${pageNumber}`);
    
    console.log(`当前页面元素 (page${currentPage}):`, currentPageElement);
    console.log(`目标页面元素 (page${pageNumber}):`, targetPageElement);
    
    if (currentPageElement) {
        currentPageElement.classList.remove('active');
        console.log(`移除page${currentPage}的active类`);
    }
    
    if (targetPageElement) {
        targetPageElement.classList.add('active');
        console.log(`添加page${pageNumber}的active类`);
    } else {
        console.error(`目标页面元素未找到: page${pageNumber}`);
        return;
    }
    
    // 更新当前页面变量
    currentPage = pageNumber;
    console.log(`页面切换完成，新的当前页面: ${currentPage}`);
    
    // 如果切换到确认页面，更新显示信息
    if (pageNumber === 5) {
        updateConfirmationPage();
    }
    
    // Add swipe gesture detection
    addSwipeGesture();
}

// ...

// Initialize page on load - 简化版本
window.addEventListener('load', function() {
    console.log('=== 页面加载完成，开始初始化 ===');
    console.log(`初始currentPage: ${currentPage}, totalPages: ${totalPages}`);
    
    // 确保第一页是激活状态
    const page1 = document.getElementById('page1');
    if (page1 && !page1.classList.contains('active')) {
        console.log('设置page1为激活状态');
        page1.classList.add('active');
    }
    
    // 确保其他页面不是激活状态
    for (let i = 2; i <= totalPages; i++) {
        const pageElement = document.getElementById(`page${i}`);
        if (pageElement && pageElement.classList.contains('active')) {
            console.log(`移除page${i}的激活状态`);
            pageElement.classList.remove('active');
        }
    }
    
    // 设置currentPage为1
    currentPage = 1;
    console.log(`页面初始化完成，当前页面: ${currentPage}`);
    
    // 初始化宾客数量显示
    updateGuestDisplay();
    
    // Check URL hash
    const hash = window.location.hash;
    if (hash && hash.startsWith('#page')) {
        const pageNum = parseInt(hash.replace('#page', ''));
        if (pageNum >= 1 && pageNum <= totalPages && pageNum !== 1) {
            console.log(`URL hash指定页面: ${pageNum}`);
            goToPage(pageNum);
            return;
        }
    }
    
    // 页面加载完成后尝试自动播放或显示启动按钮
    console.log('页面加载完成，尝试音频自动播放');
    // 延迟一点时间确保所有元素都已加载
    setTimeout(() => {
        attemptAutoPlayOrShowButton();
    }, 1000);
});

// 移除所有滚动导航和左右点击导航功能
// 只保留按钮导航

// 完全移除左右点击导航功能

// 保留键盘导航功能
document.addEventListener('keydown', function(e) {
    // 空格键或回车键也可以切换到下一页
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (currentPage < totalPages) {
            nextPage();
        }
    }
    // 左箭头键返回上一页
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentPage > 1) {
            previousPage();
        }
    }
});

// 触摸滑动功能
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 50;
    
    // 确保水平滑动距离大于垂直滑动距离（避免与垂直滚动冲突）
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
            // 右滑 - 返回上一页
            if (currentPage > 1) {
                previousPage();
            }
        } else {
            // 左滑 - 下一页
            if (currentPage < totalPages) {
                nextPage();
            }
        }
    }
}

// 添加返回上一页功能
function previousPage() {
    if (currentPage > 1) {
        goToPage(currentPage - 1);
    }
}

// Photo carousel functions
function showSlide(n) {
    const slides = document.querySelectorAll('.photo-slide');
    const indicators = document.querySelectorAll('.indicator');
    
    if (slides.length === 0) return;
    
    if (n > slides.length) slideIndex = 1;
    if (n < 1) slideIndex = slides.length;
    
    slides.forEach(slide => slide.classList.remove('active'));
    indicators.forEach(indicator => indicator.classList.remove('active'));
    
    if (slides[slideIndex - 1]) {
        slides[slideIndex - 1].classList.add('active');
    }
    
    if (indicators[slideIndex - 1]) {
        indicators[slideIndex - 1].classList.add('active');
    }
}

function nextSlide() {
    slideIndex++;
    showSlide(slideIndex);
}

function previousSlide() {
    slideIndex--;
    showSlide(slideIndex);
}

function currentSlide(n) {
    slideIndex = n;
    showSlide(slideIndex);
}

// 更新指示器数量
function updateCarouselIndicators() {
    const indicatorsContainer = document.querySelector('.carousel-indicators');
    if (!indicatorsContainer) return;
    
    const config = getWeddingConfig();
    const imageCount = config.images ? config.images.length : 3;
    
    indicatorsContainer.innerHTML = '';
    
    for (let i = 1; i <= imageCount; i++) {
        const indicator = document.createElement('span');
        indicator.className = `indicator ${i === 1 ? 'active' : ''}`;
        indicator.onclick = () => currentSlide(i);
        indicatorsContainer.appendChild(indicator);
    }
}

// Guest count functions
function changeGuestCount(delta) {
    const newCount = guestCount + delta;
    if (newCount >= 1 && newCount <= 10) {
        guestCount = newCount;
        updateGuestDisplay();
    }
}

function updateGuestDisplay() {
    const guestCountElement = document.getElementById('guestCount');
    if (guestCountElement) {
        guestCountElement.textContent = guestCount;
    }
    
    // 更新"已选择x位宾客"的显示
    const selectedCountElement = document.getElementById('selectedCount');
    if (selectedCountElement) {
        selectedCountElement.textContent = guestCount;
    }
    
    // Update guest info
    guestInfo.count = guestCount;
    
    console.log('宾客人数已更新:', guestCount);
}

function confirmGuest() {
    const nameInput = document.getElementById('guestName');
    const phoneInput = document.getElementById('guestPhone');
    
    // 收集宾客信息
    if (nameInput) guestInfo.name = nameInput.value.trim();
    if (phoneInput) guestInfo.phone = phoneInput.value.trim();
    guestInfo.count = guestCount; // 确保人数同步
    
    console.log('宾客信息确认:', guestInfo);
    
    // 更新确认页面显示
    updateConfirmationPage();
    
    // 直接继续到下一页，不显示提交确认
    nextPage();
}

// 更新确认页面显示
function updateConfirmationPage() {
    // 更新参加人数显示
    const guestCountDisplay = document.getElementById('finalGuestCount');
    if (guestCountDisplay) {
        guestCountDisplay.textContent = `${guestInfo.count}位`;
    }
    
    // 更新姓名显示
    const guestNameDisplay = document.getElementById('finalName');
    const nameSection = document.getElementById('finalNameSection');
    if (guestNameDisplay && guestInfo.name) {
        guestNameDisplay.textContent = guestInfo.name;
        if (nameSection) nameSection.style.display = 'flex';
    }
    
    // 更新电话显示
    const guestPhoneDisplay = document.getElementById('finalPhone');
    const phoneSection = document.getElementById('finalPhoneSection');
    if (guestPhoneDisplay && guestInfo.phone) {
        guestPhoneDisplay.textContent = guestInfo.phone;
        if (phoneSection) phoneSection.style.display = 'flex';
    }
    
    console.log('确认页面已更新:', guestInfo);
}

// 烟花特效函数
function createFireworks() {
    const fireworksContainer = document.createElement('div');
    fireworksContainer.className = 'fireworks';
    document.body.appendChild(fireworksContainer);
    
    // 创建多个烟花
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            createSingleFirework(fireworksContainer);
        }, i * 200);
    }
    
    // 5秒后移除烟花容器
    setTimeout(() => {
        if (fireworksContainer.parentNode) {
            fireworksContainer.parentNode.removeChild(fireworksContainer);
        }
    }, 5000);
}

function createSingleFirework(container) {
    const firework = document.createElement('div');
    const colors = ['firework-1', 'firework-2', 'firework-3', 'firework-4', 'firework-5', 'firework-6', 'firework-7', 'firework-8'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    firework.className = `firework ${randomColor}`;
    
    // 随机位置
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * window.innerHeight * 0.6 + window.innerHeight * 0.2;
    
    firework.style.left = x + 'px';
    firework.style.top = y + 'px';
    
    container.appendChild(firework);
    
    // 创建粒子效果
    setTimeout(() => {
        createParticles(container, x, y, randomColor);
    }, 500);
    
    // 移除烟花元素
    setTimeout(() => {
        if (firework.parentNode) {
            firework.parentNode.removeChild(firework);
        }
    }, 2000);
}

function createParticles(container, x, y, colorClass) {
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = `firework-particle ${colorClass}`;
        
        // 随机方向和距离
        const angle = (Math.PI * 2 * i) / particleCount;
        const distance = Math.random() * 100 + 50;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.setProperty('--dx', dx + 'px');
        particle.style.setProperty('--dy', dy + 'px');
        
        container.appendChild(particle);
        
        // 移除粒子
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 1500);
    }
}

// 修改提交邀请函数
async function submitInvitation() {
    // 收集祝福留言
    const blessMessageInput = document.getElementById('blessMessage');
    if (blessMessageInput && blessMessageInput.value.trim()) {
        guestInfo.message = blessMessageInput.value.trim();
    }
    
    // 确保所有信息都已收集
    guestInfo.count = guestCount;
    guestInfo.submitTime = new Date().toLocaleString();
    guestInfo.id = Date.now();
    
    console.log('准备提交的宾客信息:', guestInfo);
    
    // 保存宾客信息到后端系统
    try {
        const success = await saveGuestInfoDirectly(guestInfo);
        if (!success) {
            alert('提交失败，请重试');
            return;
        }
    } catch (error) {
        console.error('提交宾客信息失败:', error);
        alert('提交失败，请重试');
        return;
    }
    
    // 触发烟花特效
    createFireworks();
    
    // 显示感谢信息
    const thankYouSection = document.getElementById('thankYou');
    const submitBtn = document.querySelector('.submit-btn');
    
    if (thankYouSection && submitBtn) {
        submitBtn.style.display = 'none';
        thankYouSection.style.display = 'block';
        
        // 更新感谢信息中的新人姓名
        const config = getWeddingConfig();
        const signatureElement = thankYouSection.querySelector('p:last-child');
        if (signatureElement && config) {
            signatureElement.textContent = `${config.groomName} & ${config.brideName} 敬上`;
        }
    }
    
    console.log('最终提交信息:', guestInfo);
}

// 直接保存宾客信息的备用函数
async function saveGuestInfoDirectly(guestInfo) {
    try {
        // 优先使用数据库API
        const response = await fetch('./database/database.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'addGuest',
                guest: guestInfo
            })
        });
        
        const result = await response.json();
        if (result.success) {
            console.log('宾客信息已保存到数据库:', result);
            return true;
        } else {
            console.error('数据库保存失败:', result.message);
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('保存宾客信息到数据库失败:', error);
        
        // 备用方案：保存到localStorage
        try {
            let guestData = JSON.parse(localStorage.getItem('guestData') || '[]');
            guestData.push(guestInfo);
            localStorage.setItem('guestData', JSON.stringify(guestData));
            
            // 更新访问量
            let pageViews = parseInt(localStorage.getItem('pageViews') || '0');
            pageViews++;
            localStorage.setItem('pageViews', pageViews.toString());
            
            console.log('宾客信息已保存到localStorage:', guestInfo);
            return true;
        } catch (localError) {
            console.error('保存宾客信息失败:', localError);
            return false;
        }
    }
}

// 简化地图导航功能 - 只支持高德和百度
function openSmartNavigation() {
    const config = getWeddingConfig();
    const address = config.weddingVenue || '北京·香格里拉大酒店';
    const latitude = config.latitude || 39.904200;
    const longitude = config.longitude || 116.407400;

    console.log('打开地图导航选择:', address);
    
    // 直接显示高德和百度选择菜单
    showSimpleNavigationMenu(address, latitude, longitude);
}

// 尝试移动端导航应用
function tryMobileNavigation(address, lat, lng, isIOS, isAndroid) {
    const navigationApps = [];

    if (isIOS) {
        // iOS 导航应用
        navigationApps.push(
            {
                name: '苹果地图',
                url: `http://maps.apple.com/?daddr=${lat},${lng}&dirflg=d`,
                fallback: `http://maps.apple.com/?q=${encodeURIComponent(address)}`
            },
            {
                name: '高德地图',
                url: `iosamap://navi?sourceApplication=webapp&poiname=${encodeURIComponent(address)}&poiid=BGVIS&lat=${lat}&lon=${lng}&dev=0&style=2`,
                fallback: `https://uri.amap.com/navigation?to=${lat},${lng}&mode=car&policy=1&src=mypage&coordinate=gaode&callnative=1`
            },
            {
                name: '百度地图',
                url: `baidumap://map/direction?destination=latlng:${lat},${lng}|name:${encodeURIComponent(address)}&mode=driving&src=webapp`,
                fallback: `https://map.baidu.com/?qt=nav&c=1&sn=0&en=${encodeURIComponent(address)}&sc=1&ec=1&pn=0&rn=5&version=4&da_src=shareurl&on_gel=1&src=webapp`
            },
            {
                name: '腾讯地图',
                url: `qqmap://map/routeplan?type=drive&to=${encodeURIComponent(address)}&tocoord=${lat},${lng}`,
                fallback: `https://apis.map.qq.com/uri/v1/routeplan?type=drive&to=${encodeURIComponent(address)}&tocoord=${lat},${lng}&referer=wedding`
            }
        );
    } else if (isAndroid) {
        // Android 导航应用
        navigationApps.push(
            {
                name: 'Google Maps',
                url: `google.navigation:q=${lat},${lng}`,
                fallback: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
            },
            {
                name: '高德地图',
                url: `androidamap://navi?sourceApplication=webapp&poiname=${encodeURIComponent(address)}&lat=${lat}&lon=${lng}&dev=0&style=2`,
                fallback: `https://uri.amap.com/navigation?to=${lat},${lng}&mode=car&policy=1&src=mypage&coordinate=gaode&callnative=1`
            },
            {
                name: '百度地图',
                url: `baidumap://map/direction?destination=latlng:${lat},${lng}|name:${encodeURIComponent(address)}&mode=driving&src=webapp`,
                fallback: `https://map.baidu.com/?qt=nav&c=1&sn=0&en=${encodeURIComponent(address)}&sc=1&ec=1&pn=0&rn=5&version=4&da_src=shareurl&on_gel=1&src=webapp`
            },
            {
                name: '腾讯地图',
                url: `qqmap://map/routeplan?type=drive&to=${encodeURIComponent(address)}&tocoord=${lat},${lng}`,
                fallback: `https://apis.map.qq.com/uri/v1/routeplan?type=drive&to=${encodeURIComponent(address)}&tocoord=${lat},${lng}&referer=wedding`
            }
        );
    }

    // 尝试打开第一个可用的导航应用
    tryNavigationApps(navigationApps, 0);
}

// 递归尝试导航应用
function tryNavigationApps(apps, index) {
    if (index >= apps.length) {
        // 所有应用都尝试失败，显示选择菜单
        showMobileNavigationMenu(apps);
        return;
    }

    const app = apps[index];
    const startTime = Date.now();
    
    // 创建隐藏的iframe尝试打开应用
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = app.url;
    document.body.appendChild(iframe);

    // 设置超时检测
    setTimeout(() => {
        document.body.removeChild(iframe);
        
        // 检测是否成功打开应用（简单的时间检测）
        const timeElapsed = Date.now() - startTime;
        if (timeElapsed < 2000) {
            // 可能没有成功打开，尝试下一个
            tryNavigationApps(apps, index + 1);
        }
    }, 1500);
}

// 显示移动端导航选择菜单
function showMobileNavigationMenu(apps) {
    const modal = document.createElement('div');
    modal.className = 'navigation-modal';
    modal.innerHTML = `
        <div class="navigation-overlay" onclick="closeNavigationModal()"></div>
        <div class="navigation-content">
            <h3>选择导航应用</h3>
            <div class="navigation-apps">
                ${apps.map(app => `
                    <button class="nav-app-btn" onclick="openNavigationApp('${app.fallback}')">
                        ${app.name}
                    </button>
                `).join('')}
            </div>
            <button class="nav-close-btn" onclick="closeNavigationModal()">取消</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 显示简化的导航选择菜单（只有高德和百度）
function showSimpleNavigationMenu(address, lat, lng) {
    // 检查是否已有模态框，如果有则先移除
    const existingModal = document.querySelector('.navigation-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.className = 'navigation-modal';
    modal.innerHTML = `
        <div class="navigation-overlay" onclick="closeNavigationModal()"></div>
        <div class="navigation-content">
            <h3>选择导航应用</h3>
            <div class="navigation-apps">
                <button class="nav-app-btn gaode-nav" onclick="openGaodeNavigation('${address}', ${lat}, ${lng})">
                    <span>🗺️</span> 高德地图
                </button>
                <button class="nav-app-btn baidu-nav" onclick="openBaiduNavigation('${address}', ${lat}, ${lng})">
                    <span>🧭</span> 百度地图
                </button>
            </div>
            <button class="nav-close-btn" onclick="closeNavigationModal()">取消</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    console.log('导航菜单已显示');
}

// 打开导航应用
function openNavigationApp(url) {
    window.open(url, '_blank');
    closeNavigationModal();
}

// 关闭导航模态框
function closeNavigationModal() {
    const modal = document.querySelector('.navigation-modal');
    if (modal) {
        modal.remove();
    }
}

// 高德地图导航
function openGaodeNavigation(address, lat, lng) {
    console.log('打开高德地图导航:', address);
    
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    let url;
    if (isMobile) {
        // 移动端尝试打开APP，失败则打开网页版
        url = `https://uri.amap.com/navigation?to=${lat},${lng}&mode=car&policy=1&src=wedding&coordinate=gaode&callnative=1`;
    } else {
        // 桌面端直接打开网页版
        url = `https://ditu.amap.com/search?query=${encodeURIComponent(address)}`;
    }
    
    window.open(url, '_blank');
    closeNavigationModal();
}

// 百度地图导航
function openBaiduNavigation(address, lat, lng) {
    console.log('打开百度地图导航:', address);
    
    // 检测是否为移动设备
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    let url;
    if (isMobile) {
        // 移动端尝试打开APP，失败则打开网页版
        url = `https://map.baidu.com/?qt=nav&c=1&sn=0&en=${encodeURIComponent(address)}&sc=1&ec=1&pn=0&rn=5&version=4&da_src=shareurl&on_gel=1&src=wedding`;
    } else {
        // 桌面端直接打开网页版
        url = `https://map.baidu.com/?qt=s&wd=${encodeURIComponent(address)}`;
    }
    
    window.open(url, '_blank');
    closeNavigationModal();
}

// 兼容旧的函数名
function openGaodeMap() {
    openSmartNavigation();
}

function openBaiduMap() {
    openSmartNavigation();
}

// 初始化地图显示
function initializeMap() {
    const config = getWeddingConfig();
    const address = config.weddingVenue || '北京·香格里拉大酒店';
    
    // 更新地址显示
    const addressElement = document.getElementById('addressText');
    if (addressElement) {
        addressElement.textContent = address;
    }
    
    // 使用免费的地图服务显示地图
    const mapFrame = document.getElementById('mapFrame');
    if (mapFrame) {
        // 使用OpenStreetMap的免费地图服务
        const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=116.3,39.8,116.5,40.0&layer=mapnik&marker=39.904200,116.407400`;
        mapFrame.src = mapUrl;
    }
    
    console.log('地图初始化完成:', address);
}

// 加载共享数据供用户查看
function loadSharedDataForUsers() {
    try {
        const sharedData = JSON.parse(localStorage.getItem('sharedWeddingData') || '{}');
        
        if (sharedData.config) {
            console.log('加载共享配置数据');
            
            // 合并共享配置到当前配置
            const currentConfig = getWeddingConfig();
            const mergedConfig = { ...currentConfig, ...sharedData.config };
            
            // 保存合并后的配置
            localStorage.setItem('weddingConfig', JSON.stringify(mergedConfig));
            
            // 重新应用配置
            if (typeof applyWeddingConfig === 'function') {
                applyWeddingConfig();
            }
        }
        
        if (sharedData.media && sharedData.media.length > 0) {
            console.log('加载共享媒体数据:', sharedData.media.length, '个文件');
            
            // 更新媒体轮播
            if (typeof updatePhotoCarousel === 'function') {
                updatePhotoCarousel(sharedData.media);
            }
        }
        
        if (sharedData.guests && sharedData.guests.length > 0) {
            console.log('加载共享宾客数据:', sharedData.guests.length, '位宾客');
        }
        
        // 监听共享数据变化
        window.addEventListener('storage', function(e) {
            if (e.key === 'sharedWeddingData') {
                console.log('检测到共享数据更新，重新加载');
                loadSharedDataForUsers();
            }
        });
        
        console.log('共享数据加载完成');
        
    } catch (error) {
        console.error('加载共享数据失败:', error);
    }
}

// Countdown function
function initializeCountdown() {
    // 从配置中获取婚礼日期
    const config = getWeddingConfig();
    const weddingDate = window.weddingTargetDate || new Date(config.weddingDate);
    
    function updateCountdown() {
        const now = new Date();
        const timeDiff = weddingDate - now;
        
        if (timeDiff > 0) {
            const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
            
            // 更新倒计时显示
            const daysElement = document.getElementById('days');
            const hoursElement = document.getElementById('hours');
            const minutesElement = document.getElementById('minutes');
            const secondsElement = document.getElementById('seconds');
            
            if (daysElement) daysElement.textContent = days;
            if (hoursElement) hoursElement.textContent = hours;
            if (minutesElement) minutesElement.textContent = minutes;
            if (secondsElement) secondsElement.textContent = seconds;
        }
    }
    
    // 立即更新一次
    updateCountdown();
    
    // 每秒更新
    setInterval(updateCountdown, 1000);
}

// 定期更新统计数据
setInterval(updateStatistics, 30000); // 每30秒更新一次

// 樱花飘落效果
function createSakura() {
    console.log('正在创建樱花元素');
    const sakura = document.createElement('div');
    sakura.className = 'sakura';
    
    // 随机添加变体类
    const variants = ['', 'variant-1', 'variant-2', 'variant-3'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    if (randomVariant) {
        sakura.classList.add(randomVariant);
        console.log('添加变体类:', randomVariant);
    }
    
    // 随机位置
    const leftPosition = Math.random() * 100;
    sakura.style.left = leftPosition + 'vw';
    console.log('樱花位置:', leftPosition + 'vw');
    
    // 随机延迟
    const delay = Math.random() * 2;
    sakura.style.animationDelay = delay + 's';
    
    // 随机大小
    const size = 8 + Math.random() * 8; // 8-16px
    sakura.style.width = size + 'px';
    sakura.style.height = size + 'px';
    
    // 随机透明度
    const opacity = 0.4 + Math.random() * 0.6;
    sakura.style.opacity = opacity;
    
    // 确保元素可见
    sakura.style.position = 'fixed';
    sakura.style.zIndex = '1000';
    sakura.style.pointerEvents = 'none';
    
    document.body.appendChild(sakura);
    console.log('樱花元素已添加到页面');
    
    // 动画结束后移除元素
    const animationDuration = randomVariant === 'variant-2' ? 12000 : 
                             randomVariant === 'variant-1' ? 10000 : 
                             randomVariant === 'variant-3' ? 9000 : 8000;
    
    setTimeout(() => {
        if (sakura.parentNode) {
            sakura.parentNode.removeChild(sakura);
            console.log('樱花元素已移除');
        }
    }, animationDuration + 2000);
}

// 初始化樱花效果
function initializeSakuraEffect() {
    // 创建初始樱花
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createSakura();
        }, i * 800);
    }
    
    // 定期创建新樱花
    setInterval(() => {
        if (Math.random() < 0.7) { // 70% 概率创建樱花
            createSakura();
        }
    }, 1500);
}

// 测试樱花效果的函数
function testSakura() {
    console.log('开始创建测试樱花');
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            createSakura();
            console.log('创建了第', i + 1, '个樱花');
        }, i * 500);
    }
}

// 手动启动樱花效果（用于调试）
function startSakuraEffect() {
    console.log('手动启动樱花效果');
    initializeSakuraEffect();
}

// 添加祝福消息功能
function addMessage() {
    const messageInput = document.getElementById('blessMessage');
    const messagesList = document.getElementById('messagesList');
    
    if (messageInput && messageInput.value.trim()) {
        const messageText = messageInput.value.trim();
        
        // 创建新的消息元素
        const messageItem = document.createElement('div');
        messageItem.className = 'message-item';
        messageItem.innerHTML = `
            <div class="message-text">"${messageText}"</div>
            <div class="message-author">- 您</div>
        `;
        
        // 添加到消息列表
        if (messagesList) {
            messagesList.appendChild(messageItem);
        }
        
        // 清空输入框
        messageInput.value = '';
        
        // 添加淡入动画
        messageItem.style.opacity = '0';
        messageItem.style.transform = 'translateY(20px)';
        setTimeout(() => {
            messageItem.style.transition = 'all 0.3s ease';
            messageItem.style.opacity = '1';
            messageItem.style.transform = 'translateY(0)';
        }, 100);
    }
}

