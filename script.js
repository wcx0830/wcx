/**
 * 旅途光影 - 个人旅行摄影博客
 * JavaScript 交互逻辑
 * 
 * 包含功能：
 * 1. 动态时间显示（必做交互①）
 * 2. 随机验证码生成与校验（必做交互②）
 * 3. 图片懒加载 + 淡入动画（自主交互①）
 * 4. 导航栏滚动吸顶 + 毛玻璃效果（自主交互②）
 * 5. 轮播图自动播放与手动切换（新增功能）
 */

// ========================================
// 功能①：动态时间显示
// 格式：今天是****年**月**日 星期*  **时:分:秒
// ========================================
function updateDatetime() {
    // 获取当前日期时间对象
    const now = new Date();
    
    // 提取年、月、日、时、分、秒
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份从0开始，需+1
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    // 中文星期映射数组
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekDay = weekDays[now.getDay()];
    
    // 拼接格式化字符串
    const datetimeString = `今天是${year}年${month}月${day}日 ${weekDay}  ${hours}:${minutes}:${seconds}`;
    
    // 获取datetime容器并更新内容
    const datetimeElement = document.getElementById('datetime');
    if (datetimeElement) {
        datetimeElement.textContent = datetimeString;
    }
}

// 初始化动态时间：立即执行一次，然后每秒刷新
function initDatetime() {
    updateDatetime(); // 页面加载时立即显示
    setInterval(updateDatetime, 1000); // 每秒刷新一次
}

// ========================================
// 功能②：随机验证码生成与校验
// 生成4位纯数字验证码，支持点击刷新
// ========================================
let currentCaptcha = ''; // 存储当前验证码

// 生成4位随机数字验证码
function generateCaptcha() {
    let captcha = '';
    for (let i = 0; i < 4; i++) {
        // 生成0-9的随机数字
        const digit = Math.floor(Math.random() * 10);
        captcha += digit;
    }
    currentCaptcha = captcha;
    return captcha;
}

// 更新验证码显示
function updateCaptchaDisplay() {
    const captchaCodeElement = document.getElementById('captchaCode');
    if (captchaCodeElement) {
        const newCaptcha = generateCaptcha();
        captchaCodeElement.textContent = newCaptcha;
    }
}

// 初始化验证码功能
function initCaptcha() {
    // 检查是否在注册页面
    const captchaDisplay = document.getElementById('captchaDisplay');
    const captchaRefreshBtn = document.getElementById('captchaRefreshBtn');
    const registerForm = document.getElementById('registerForm');
    
    if (!captchaDisplay || !registerForm) {
        return; // 不在注册页则不执行
    }
    
    // 页面加载时生成初始验证码
    updateCaptchaDisplay();
    
    // 绑定验证码区域点击刷新事件
    captchaDisplay.addEventListener('click', function() {
        updateCaptchaDisplay();
    });
    
    // 绑定刷新按钮点击事件
    if (captchaRefreshBtn) {
        captchaRefreshBtn.addEventListener('click', function(e) {
            e.preventDefault(); // 防止表单提交
            updateCaptchaDisplay();
        });
    }
    
    // 绑定表单提交事件
    registerForm.addEventListener('submit', function(event) {
        // 拦截默认提交行为
        event.preventDefault();
        
        // 获取用户输入的验证码
        const captchaInput = document.getElementById('captcha');
        const userInput = captchaInput.value.trim();
        
        // 校验验证码
        if (userInput !== currentCaptcha) {
            // 验证码不一致，提示错误并清空输入框
            alert('验证码错误，请重新输入！');
            captchaInput.value = '';
            updateCaptchaDisplay(); // 刷新验证码
            return;
        }
        
        // 验证码正确，进行其他字段验证
        const nickname = document.getElementById('nickname').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const travelPlace = document.getElementById('travelPlace').value;
        
        // 验证昵称
        if (!nickname) {
            alert('请输入昵称！');
            return;
        }
        
        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('请输入有效的邮箱地址！');
            return;
        }
        
        // 验证密码长度
        if (password.length < 6) {
            alert('密码长度不能少于6位！');
            return;
        }
        
        // 验证两次密码是否一致
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致！');
            return;
        }
        
        // 验证旅行地选择
        if (!travelPlace) {
            alert('请选择最常去的旅行地！');
            return;
        }
        
        // 所有验证通过，提示成功并跳转主页
        alert('注册成功！即将跳转到首页...');
        location.href = 'index.html';
    });
}

// ========================================
// 功能③：图片懒加载 + 淡入动画
// 使用IntersectionObserver API监听视口
// ========================================
function initLazyLoad() {
    // 检查浏览器是否支持IntersectionObserver
    if (!('IntersectionObserver' in window)) {
        // 不支持则直接加载所有图片
        const images = document.querySelectorAll('.lazy-image');
        images.forEach(function(img) {
            img.src = img.getAttribute('data-src');
            img.classList.add('loaded');
        });
        return;
    }
    
    // 创建IntersectionObserver实例
    const imageObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(function(entry) {
            // 当图片进入视口时
            if (entry.isIntersecting) {
                const img = entry.target;
                const dataSrc = img.getAttribute('data-src');
                
                // 替换src属性为真实图片URL
                img.src = dataSrc;
                
                // 图片加载完成后添加loaded类触发淡入动画
                img.onload = function() {
                    img.classList.add('loaded');
                };
                
                // 停止观察该图片
                observer.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px 0px', // 提前50px开始加载
        threshold: 0.01 // 1%可见时触发
    });
    
    // 观察所有懒加载图片
    const lazyImages = document.querySelectorAll('.lazy-image');
    lazyImages.forEach(function(img) {
        imageObserver.observe(img);
    });
}

// ========================================
// 功能④：导航栏滚动吸顶 + 毛玻璃效果
// 滚动超过100px时固定顶部并添加毛玻璃背景
// ========================================
function initStickyNavbar() {
    const navbar = document.getElementById('navbar');
    
    if (!navbar) {
        return;
    }
    
    // 监听窗口滚动事件
    window.addEventListener('scroll', function() {
        const scrollY = window.scrollY;
        
        // 判断滚动距离是否超过100px
        if (scrollY > 100) {
            // 添加sticky类，触发固定定位和毛玻璃效果
            navbar.classList.add('sticky');
        } else {
            // 移除sticky类，恢复初始状态
            navbar.classList.remove('sticky');
        }
    });
}

// ========================================
// 功能⑤：轮播图自动播放与手动切换
// 支持自动播放、左右按钮切换、指示器点击
// ========================================
let currentSlide = 0; // 当前幻灯片索引
let slideCount = 0; // 幻灯片总数
let carouselTimer = null; // 自动播放定时器
let autoPlayInterval = 5000; // 自动播放间隔（5秒）

// 初始化轮播图
function initCarousel() {
    const carouselTrack = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicatorsContainer = document.getElementById('indicators');
    
    // 检查是否在主页（存在轮播图元素）
    if (!carouselTrack || !indicatorsContainer) {
        return; // 不在主页则不执行
    }
    
    // 获取所有幻灯片
    const slides = carouselTrack.querySelectorAll('.carousel-slide');
    slideCount = slides.length;
    
    if (slideCount === 0) {
        return;
    }
    
    // 创建指示器
    createIndicators(indicatorsContainer, slideCount);
    
    // 绑定左右按钮事件
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            goToSlide(currentSlide - 1);
            resetAutoPlay();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            goToSlide(currentSlide + 1);
            resetAutoPlay();
        });
    }
    
    // 启动自动播放
    startAutoPlay();
}

// 创建指示器
function createIndicators(container, count) {
    container.innerHTML = ''; // 清空容器
    
    for (let i = 0; i < count; i++) {
        const indicator = document.createElement('div');
        indicator.classList.add('indicator');
        if (i === 0) {
            indicator.classList.add('active');
        }
        
        // 绑定点击事件
        indicator.addEventListener('click', function() {
            goToSlide(i);
            resetAutoPlay();
        });
        
        container.appendChild(indicator);
    }
}

// 切换到指定幻灯片
function goToSlide(index) {
    const carouselTrack = document.getElementById('carouselTrack');
    const indicators = document.querySelectorAll('.carousel-indicators .indicator');
    
    // 处理循环逻辑
    if (index < 0) {
        index = slideCount - 1;
    } else if (index >= slideCount) {
        index = 0;
    }
    
    currentSlide = index;
    
    // 移动轨道
    carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // 更新指示器状态
    indicators.forEach(function(indicator, i) {
        if (i === currentSlide) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

// 下一张幻灯片
function nextSlide() {
    goToSlide(currentSlide + 1);
}

// 启动自动播放
function startAutoPlay() {
    carouselTimer = setInterval(nextSlide, autoPlayInterval);
}

// 重置自动播放
function resetAutoPlay() {
    if (carouselTimer) {
        clearInterval(carouselTimer);
    }
    startAutoPlay();
}

// ========================================
// 页面加载完成后初始化所有功能
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    // 初始化动态时间显示
    initDatetime();
    
    // 初始化验证码功能
    initCaptcha();
    
    // 初始化图片懒加载
    initLazyLoad();
    
    // 初始化导航栏吸顶效果
    initStickyNavbar();
    
    // 初始化轮播图
    initCarousel();
});
