(function() {
    'use strict';

    // ====== Check for Reduced Motion ======
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    document.addEventListener('DOMContentLoaded', function() {
        // Initialize Core Functions
        initScrollAnimations();
        initParallax();
        initNavbar();
        initSmoothScroll();
        initProjectLinks();
        initHashRouting();
        loadAboutMeData(); // Load dynamic About Me content
        
        // Initialize Hero Effects
        if (!prefersReducedMotion) {
            initStarfield();
            initMouseInteraction();
            initRoleRotation();
            initScrollParallax();
            initExtraSparkle();
        }
        
        console.log('🎨 Lilima Portfolio loaded! Vanilla JS Version.');
    });

    // ====== Scroll Animations (Apple Style) ======
    function initScrollAnimations() {
        const elements = document.querySelectorAll('.wow');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const delay = el.getAttribute('data-wow-delay') || '0s';
                    el.style.animationDelay = delay;
                    el.style.animation = `appleReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) ${delay} forwards`;
                    el.style.opacity = '1'; // Ensure it stays visible
                    observer.unobserve(el);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach(el => {
            el.style.opacity = '0';
            observer.observe(el);
        });
    }

    // ====== Parallax Effect ======
    function initParallax() {
        if (prefersReducedMotion) return;
        
        window.addEventListener('scroll', function() {
            const scrolled = window.scrollY;
            const parallaxElements = document.querySelectorAll('.parallax');
            
            parallaxElements.forEach(el => {
                const speed = parseFloat(el.getAttribute('data-speed')) || 0.5;
                el.style.transform = `translateY(${scrolled * speed}px)`;
            });
        });
    }

    // ====== Navbar Scroll Effect ======
    function initNavbar() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;
        
        window.addEventListener('scroll', function() {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // ====== Smooth Scroll ======
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Skip project detail links
                if (href.startsWith('#/project/')) {
                    return;
                }
                
                // For section links
                if (href.startsWith('#/') && href.length > 3) {
                    e.preventDefault();
                    const sectionId = href.replace('#/', '');
                    const target = document.getElementById(sectionId);
                    
                    if (target) {
                        target.scrollIntoView({
                            behavior: prefersReducedMotion ? 'auto' : 'smooth',
                            block: 'start'
                        });
                    }
                }
            });
        });
    }

    // ====== Project Detail Links ======
    function initProjectLinks() {
        const projectLinks = document.querySelectorAll('.project-link');
        
        projectLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const href = this.getAttribute('href');
                window.location.hash = href;
            });
        });
    }

    // ====== Hash Routing ======
    function initHashRouting() {
        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
    }

    function handleHashChange() {
        const hash = window.location.hash;
        
        if (hash.startsWith('#/project/')) {
            const projectId = hash.replace('#/project/', '');
            openProject(projectId);
        } else if (hash === '' || hash === '#/' || hash === '#') {
            closeProject();
        }
    }
    function initHashRouting() {
        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
    }

    function handleHashChange() {
        const hash = window.location.hash;
        
        if (hash.startsWith('#/project/')) {
            const projectId = hash.replace('#/project/', '');
            openProject(projectId);
        } else if (hash === '' || hash === '#/' || hash === '#') {
            closeProject();
        }
    }

    // ====== Load Dynamic About Me Data ======
    async function loadAboutMeData() {
        const container = document.getElementById('about-content-mount');
        if (!container) return;

        try {
            // 添加时间戳防止浏览器缓存 JSON 数据
            const timestamp = new Date().getTime();
            const response = await fetch(`./data/about.json?t=${timestamp}`);
            if (!response.ok) throw new Error('Failed to fetch about data');
            const data = await response.json();

            let html = `<h2 id="about-title">${data.title}</h2>`;

            // Render Text Paragraphs
            if (data.paragraphs) {
                data.paragraphs.forEach(p => {
                    html += `<p class="about-text">${p}</p>`;
                });
            }

            // Render Details Grid
            if (data.details && data.details.length > 0) {
                html += `<div class="about-details-grid">`;
                data.details.forEach(item => {
                    if (item.isTimeline && Array.isArray(item.content)) {
                        // Render Timeline format
                        html += `
                            <div class="about-detail-item">
                                <span class="detail-label">${item.label}</span>
                                <div class="timeline-container">
                        `;
                        item.content.forEach(tl => {
                            const currentClass = tl.isCurrent ? 'current' : '';
                            html += `
                                    <div class="timeline-item ${currentClass}">
                                        <div class="timeline-time">${tl.duration}</div>
                                        <div class="timeline-content">
                                            <h4 class="timeline-name">${tl.name}</h4>
                                            <p class="timeline-desc">${tl.desc}</p>
                                        </div>
                                    </div>
                            `;
                        });
                        html += `
                                </div>
                            </div>
                        `;
                    } else {
                        // Render normal format
                        html += `
                            <div class="about-detail-item">
                                <span class="detail-label">${item.label}</span>
                                <div class="detail-content">${item.content}</div>
                            </div>
                        `;
                    }
                });
                html += `</div>`;
            }

            // Render Tags
            if (data.tags && data.tags.length > 0) {
                html += `<div class="about-tags">`;
                data.tags.forEach(tag => {
                    html += `<span class="tag">${tag}</span>`;
                });
                html += `</div>`;
            }

            // Render Media (Photos & Videos)
            if (data.media && data.media.length > 0) {
                html += `<div class="about-media-gallery">`;
                data.media.forEach(item => {
                    if (item.type === 'image') {
                        html += `
                            <div class="media-item">
                                <img src="${item.url}" alt="${item.alt}" loading="lazy">
                            </div>`;
                    } else if (item.type === 'video') {
                        html += `
                            <div class="media-item">
                                <video src="${item.url}" ${item.poster ? `poster="${item.poster}"` : ''} controls muted loop playsinline></video>
                            </div>`;
                    }
                });
                html += `</div>`;
            }

            container.innerHTML = html;

        } catch (error) {
            console.error('Error loading about section:', error);
            container.innerHTML = `
                <h2 id="about-title">About Me</h2>
                <p class="about-text">内容加载失败，请稍后重试。</p>
            `;
        }
    }

    // ====== Modal Logic ======
    function openProject(projectId) {
        const modal = document.getElementById('project-modal');
        const modalBody = document.getElementById('modal-body');
        if (!modal || !modalBody) return;
        
        let projectContent = '';
        if (projectId === 'openviking-cloud') {
            currentProjectData = openVikingPageData;
            projectContent = generateOpenVikingContent();
        } else if (projectId === 'minecontext') {
            currentProjectData = mineContextPageData;
            projectContent = generateMineContextContent();
        } else if (projectId === 'team') {
            currentProjectData = []; // Using inline images instead of gallery
            projectContent = generateTeamContent();
        } else {
            currentProjectData = [];
            projectContent = generatePlaceholderContent(projectId);
        }
        
        modalBody.innerHTML = projectContent;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Re-initialize animations for new content
        setTimeout(() => {
            initScrollAnimations();
            if (projectId === 'openviking-cloud' || projectId === 'minecontext') {
                initProjectTabs();
            }
        }, 100);
    }

    window.closeProject = function() {
        const modal = document.getElementById('project-modal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // Clear hash without scroll
        history.pushState('', document.title, window.location.pathname + window.location.search);
    };

    // Close modal on backdrop click or Escape
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-backdrop')) {
            closeProject();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeProject();
            if (document.getElementById('image-viewer')?.classList.contains('active')) {
                closeImageViewer();
            }
        }
    });

    // ====== Hero Interactive Enhancements ======
    function initStarfield() {
        const starfield = document.getElementById('starfield');
        if (!starfield) return;

        const starCount = isMobile ? 40 : 80;
        
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            
            const size = Math.random() * 2 + 1;
            star.style.width = size + 'px';
            star.style.height = size + 'px';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.opacity = Math.random() * 0.5 + 0.2;
            star.dataset.speed = Math.random() * 0.3 + 0.1;
            
            starfield.appendChild(star);
        }
    }

    function initMouseInteraction() {
        const hero = document.getElementById('hero');
        const glowOrb = document.getElementById('glowOrb');
        const heroTitle = document.getElementById('heroTitle');
        const heroTitleGlow = document.getElementById('heroTitleGlow');
        const stars = document.querySelectorAll('.star');
        
        if (!hero || !heroTitle) return;

        let mouseX = 0, mouseY = 0;
        let orbX = 0, orbY = 0;

        hero.addEventListener('mousemove', function(e) {
            const rect = hero.getBoundingClientRect();
            mouseX = e.clientX - rect.left - 200;
            mouseY = e.clientY - rect.top - 200;
            
            const titleRect = heroTitle.getBoundingClientRect();
            const titleCenterX = titleRect.left + titleRect.width / 2;
            const titleCenterY = titleRect.top + titleRect.height / 2;
            const dist = Math.hypot(e.clientX - titleCenterX, e.clientY - titleCenterY);
            
            const maxDist = 300;
            const glowIntensity = Math.max(0, 1 - dist / maxDist);
            
            if (heroTitleGlow) {
                heroTitleGlow.style.opacity = glowIntensity;
            }
            
            const roleText = heroTitle.querySelector('.title-role');
            if (roleText) {
                roleText.style.textShadow = `0 0 ${glowIntensity * 50}px rgba(102, 126, 234, ${glowIntensity * 0.6})`;
            }
        });

        hero.addEventListener('mouseleave', function() {
            if (heroTitleGlow) heroTitleGlow.style.opacity = '0';
            const roleText = heroTitle.querySelector('.title-role');
            if (roleText) roleText.style.textShadow = 'none';
        });

        function animate() {
            orbX += (mouseX - orbX) * 0.08;
            orbY += (mouseY - orbY) * 0.08;
            
            if (glowOrb) {
                glowOrb.style.transform = `translate(${orbX}px, ${orbY}px)`;
            }

            if (!isMobile) {
                stars.forEach(function(star) {
                    const speed = parseFloat(star.dataset.speed || 0.1);
                    const offsetX = (mouseX / window.innerWidth) * speed * 30;
                    const offsetY = (mouseY / window.innerHeight) * speed * 30;
                    star.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
                });
            }

            requestAnimationFrame(animate);
        }
        animate();
    }

    const roleWords = ['Lilima', 'UX Designer', 'Product Designer'];
    let currentRoleIndex = 0;
    let isRolePaused = false;
    let roleTimer = null;

    function scrambleText(element, oldText, newText, callback) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        const length = Math.max(oldText.length, newText.length);
        let frame = 0;
        const totalFrames = 15;
        const glowElement = document.querySelector('.hero-title-glow .title-role');

        function animate() {
            frame++;
            let result = '';
            
            for (let i = 0; i < length; i++) {
                const progress = frame / totalFrames;
                const charProgress = i / length;
                
                if (progress > charProgress * 0.6 && i < newText.length) {
                    result += newText[i];
                } else if (i < oldText.length && progress < 0.5) {
                    result += oldText[i];
                } else {
                    if (Math.random() > 0.5) {
                        result += chars[Math.floor(Math.random() * chars.length)];
                    } else {
                        result += ' ';
                    }
                }
            }
            
            if (element) element.textContent = result;
            if (glowElement) glowElement.textContent = result;
            
            if (frame < totalFrames) {
                requestAnimationFrame(animate);
            } else {
                if (element) element.textContent = newText;
                if (glowElement) glowElement.textContent = newText;
                if (callback) callback();
            }
        }
        
        animate();
    }

    function initRoleRotation() {
        const roleText = document.getElementById('titleRole');
        const roleWrap = document.getElementById('titleWrap');
        if (!roleText || !roleWrap) return;

        function rotateRole() {
            if (isRolePaused) return;
            const nextIndex = (currentRoleIndex + 1) % roleWords.length;
            const currentWord = roleWords[currentRoleIndex];
            const nextWord = roleWords[nextIndex];
            
            scrambleText(roleText, currentWord, nextWord, function() {
                currentRoleIndex = nextIndex;
            });
        }

        function startTimer() {
            const delay = 2500 + Math.random() * 1500;
            roleTimer = setTimeout(function() {
                rotateRole();
                startTimer();
            }, delay);
        }

        startTimer();

        roleWrap.addEventListener('mouseenter', () => isRolePaused = true);
        roleWrap.addEventListener('mouseleave', () => isRolePaused = false);
        roleWrap.addEventListener('click', (e) => {
            e.preventDefault();
            clearTimeout(roleTimer);
            rotateRole();
            startTimer();
        });
    }

    function initScrollParallax() {
        const heroTitle = document.getElementById('heroTitle');
        if (!heroTitle) return;

        window.addEventListener('scroll', function() {
            const scrollY = window.scrollY;
            const hero = document.getElementById('hero');
            if(!hero) return;
            
            const rect = hero.getBoundingClientRect();
            if (rect.bottom > 0) {
                heroTitle.style.transform = `translateY(${scrollY * 0.15}px)`;
            }
        });
    }

    function initExtraSparkle() {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 1}px;
                height: ${Math.random() * 4 + 1}px;
                background: rgba(102, 126, 234, ${Math.random() * 0.5 + 0.2});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: floatParticle ${Math.random() * 10 + 10}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            hero.appendChild(particle);
        }
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes floatParticle {
                0%, 100% { transform: translateY(0) translateX(0); opacity: 0; }
                10% { opacity: 1; }
                90% { opacity: 1; }
                50% { transform: translateY(-100px) translateX(${Math.random() * 50 - 25}px); }
            }
        `;
        document.head.appendChild(style);
    }

    window.toggleWechat = function() {
        const qrcode = document.getElementById('wechat-qrcode');
        if (!qrcode) return;
        
        qrcode.classList.toggle('active');
        if (qrcode.classList.contains('active')) {
            setTimeout(() => {
                document.addEventListener('click', function closeQr(e) {
                    if (!e.target.closest('.wechat-link')) {
                        qrcode.classList.remove('active');
                        document.removeEventListener('click', closeQr);
                    }
                });
            }, 100);
        }
    };

    // ====== Real Page Data ======
    const openVikingPageData = [
        { id: 1, category: 'landing', title: '产品落地页', image: './OpenViking Cloud/landing page-default.png', description: '' },
        { id: 2, category: 'agent', title: '接入引导', image: './images/openviking/接入Agent/接入引导.png', description: '用户首次进入时的 Agent 接入引导页面，清晰展示接入步骤。' },
        { id: 3, category: 'agent', title: '接入Agent-插件接入', image: './images/openviking/接入Agent/接入Agent-插件接入.png', description: '插件接入的详细配置页面，包含参数说明和验证方式。' },
        { id: 4, category: 'agent', title: '多个 Agent 接入后', image: './images/openviking/接入Agent/多个 Agent 接入后.png', description: '展示已接入的所有 Agent 列表，支持管理和切换。' },
        { id: 5, category: 'agent', title: '检测链接状态', image: './images/openviking/接入Agent/Agent 接入 - 检测链接状态.png', description: '实时检测 Agent 的连接状态，快速定位连接问题。' },
        { id: 6, category: 'agent', title: '接入成功', image: './images/openviking/接入Agent/Agent 接入 - 接入成功.png', description: 'Agent 接入成功的反馈页面，引导用户下一步操作。' },
        { id: 7, category: 'agent', title: '重启 OpenClaw', image: './images/openviking/接入Agent/Agent 接入 - 重启OpenClaw.png', description: '提示用户重启 OpenClaw 以应用配置变更。' },
        { id: 8, category: 'agent', title: 'Agent 管理 - SDK', image: './images/openviking/接入Agent/Agent 管理 - SDK.png', description: 'SDK 接入的详细文档和示例代码。' },
        { id: 9, category: 'library', title: '创建库', image: './images/openviking/创建库/创建库.png', description: '创建知识库的主界面，包含名称、描述等基础配置。' },
        { id: 10, category: 'library', title: '创建库-版本对比', image: './images/openviking/创建库/创建库-版本对比.png', description: '不同版本的功能对比表格，帮助用户选择合适版本。' },
        { id: 11, category: 'library', title: '创建库-未授权', image: './images/openviking/创建库/创建库-未授权.png', description: '用户未获得授权时的提示页面，引导联系管理员。' },
        { id: 12, category: 'library', title: 'hover 账单与退订', image: './images/openviking/创建库/hover 账单与退订.png', description: 'hover 显示账单与退订的详细说明。' },
        { id: 13, category: 'library', title: '无7天免费权益-常规退订', image: './images/openviking/创建库/无7 天免费权益。常规退订.png', description: '针对无7天免费权益的用户，显示常规退订政策。' },
        { id: 14, category: 'library', title: '开通后-无库', image: './images/openviking/创建库/开通后，无库.png', description: '首次开通后没有知识库时的空状态引导。' },
        { id: 15, category: 'context', title: '上下文管理-预览md', image: './images/openviking/上下文管理/上下文管理-预览md.png', description: 'Markdown 格式的上下文预览界面。' },
        { id: 16, category: 'context', title: '上下文管理-预览配图', image: './images/openviking/上下文管理/上下文管理-预览配图.png', description: '包含配图的上下文预览，展示富媒体内容。' },
        { id: 17, category: 'crawl', title: '目录递归测试-default', image: './images/openviking/目录递归检索/目录递归测试-default.png', description: '目录递归检索的配置页面，设置爬取范围和深度。' },
        { id: 18, category: 'crawl', title: '文档详情-均分宽度', image: './images/openviking/目录递归检索/文档详情，均分宽度.png', description: '爬取到的文档详情展示，采用均分宽度的布局。' },
        { id: 19, category: 'crawl', title: '调整参数-返回数量', image: './images/openviking/目录递归检索/调整参数—返回数量.png', description: '调整检索返回结果数量的参数配置面板。' },
        { id: 20, category: 'crawl', title: '输入 query 后', image: './images/openviking/目录递归检索/输入 query 后.png', description: '用户输入检索关键词后的即时反馈界面。' },
        { id: 21, category: 'crawl', title: '检索有结果-default', image: './images/openviking/目录递归检索/检索有结果-default.png', description: '检索成功有结果时的列表展示。' },
        { id: 22, category: 'crawl', title: '检索中 loading-skeleton', image: './images/openviking/目录递归检索/检索中 loading—skeleton.png', description: '检索过程中的骨架屏加载状态，提升用户体验。' },
        { id: 23, category: 'crawl', title: '检索无结果', image: './images/openviking/目录递归检索/检索无结果.png', description: '检索无结果时的空状态设计和优化建议。' },
        { id: 24, category: 'info', title: '库信息 Nav-more button', image: './images/openviking/库信息/库信息 Nav—more button.png', description: '库信息页面的更多操作按钮设计。' },
        { id: 25, category: 'info', title: '续费|退订入口-全局入口', image: './images/openviking/库信息/续费｜退订入—全局入口.png', description: '全局的续费和退订入口设计，方便用户找到。' },
        { id: 26, category: 'usage', title: '用量概览-正常使用时', image: './images/openviking/用量概览/用量概览-正常使用时.png', description: '用量概览仪表盘，展示 Token 消耗、记忆使用量等核心指标。' }
    ];

    const mineContextPageData = [
        { id: 1, category: 'home', title: 'Home - Default', image: './MineContext/Home/Home-default.png', description: '主页默认状态，以卡片形式结构化展示捕获的上下文片段。' },
        { id: 2, category: 'home', title: 'Home - Loading', image: './MineContext/Home/Home-Loading.png', description: '内容加载中的状态反馈。' },
        { id: 3, category: 'monitor', title: 'Recording', image: './MineContext/Screen Monitor/Recording.png', description: '无感捕获屏幕状态，支持一键录制。' },
        { id: 4, category: 'monitor', title: 'Setting', image: './MineContext/Screen Monitor/Setting.png', description: '屏幕监控的全局设置，自定义监控范围和敏感词过滤。' },
        { id: 5, category: 'emotion', title: 'Chat with AI - No Chats', image: './MineContext/情感化设计/Home-Chat with AI-Nochats.png', description: '无对话记录时的情感化空状态引导。' },
        { id: 6, category: 'emotion', title: 'With Chats', image: './MineContext/情感化设计/with chats.png', description: '已有对话记录时的对话流展示。' },
        { id: 7, category: 'emotion', title: '通知详情', image: './MineContext/情感化设计/通知详情.png', description: '优雅的系统通知气泡和详情展示，降低打扰。' },
        { id: 8, category: 'emotion', title: '暂无历史', image: './MineContext/情感化设计/暂无历史.png', description: '无历史记录时的占位图。' },
        { id: 9, category: 'highlight', title: '设计亮点 1', image: './MineContext/设计亮点/Insight1.png', description: '' },
        { id: 10, category: 'highlight', title: '设计亮点 2', image: './MineContext/设计亮点/Insight2.png', description: '' },
        { id: 11, category: 'highlight', title: '设计亮点 3', image: './MineContext/设计亮点/Insight3.png', description: '' },
        { id: 12, category: 'highlight', title: '设计亮点 4', image: './MineContext/设计亮点/Insight4.png', description: '' },
        { id: 13, category: 'highlight', title: '设计亮点 5', image: './MineContext/设计亮点/Insight5.png', description: '' },
        { id: 14, category: 'highlight', title: '设计亮点 6', image: './MineContext/设计亮点/Insight6.png', description: '' }
    ];

    let currentImageIndex = 0;
    let currentProjectData = [];

    function initProjectTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                this.classList.add('active');
                document.getElementById('tab-' + tabId).classList.add('active');
            });
        });
        
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                filterGallery(filter);
            });
        });
        
        loadGalleryImages();
    }

    function filterGallery(category) {
        const items = document.querySelectorAll('.gallery-item');
        items.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            if (category === 'all' || itemCategory === category) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 50);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
                setTimeout(() => { item.style.display = 'none'; }, 300);
            }
        });
    }

    function loadGalleryImages() {
        const gallery = document.getElementById('pages-gallery');
        if (!gallery) return;
        
        gallery.innerHTML = '';
        currentProjectData.forEach((page, index) => {
            if (page.category === 'highlight') return; // 亮点图片不在“全部页面”展示
            
            const item = document.createElement('div');
            item.className = 'gallery-item wow fadeIn';
            item.setAttribute('data-category', page.category);
            item.setAttribute('data-index', index);
            item.innerHTML = `
                <img src="${page.image}" alt="${page.title}" loading="lazy">
                <div class="gallery-item-caption">${page.title}</div>
            `;
            item.addEventListener('click', () => openImageViewer(index));
            gallery.appendChild(item);
        });
        
        initScrollAnimations();
    }

    window.openImageViewer = function(index) {
        currentImageIndex = index;
        const viewer = document.getElementById('image-viewer');
        const content = document.getElementById('viewer-content');
        const counter = document.getElementById('viewer-counter');
        if (!viewer || !content) return;
        
        const page = currentProjectData[index];
        const hasDescription = page.description && page.description.length > 0;
        
        content.className = 'viewer-content has-description';
        content.innerHTML = `
            <div class="viewer-image-wrapper">
                <img src="${page.image}" alt="${page.title}" class="viewer-image">
            </div>
            <div class="viewer-info">
                <div class="viewer-header">
                    <h3 class="viewer-title">${page.title}</h3>
                </div>
                <div class="viewer-description-wrapper">
                    <button class="edit-btn" onclick="toggleEditDescription(${index})" title="编辑说明">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                    <p class="viewer-description" id="desc-display">${hasDescription ? page.description : '暂无说明'}</p>
                    <textarea class="editor-textarea hidden" id="desc-editor" rows="5">${page.description}</textarea>
                </div>
                <div class="editor-actions hidden" id="editor-actions">
                    <button class="btn-secondary" onclick="cancelEdit()">取消</button>
                    <button class="btn-primary" onclick="saveDescription(${index})">保存</button>
                </div>
            </div>
        `;
        
        counter.textContent = `${index + 1} / ${currentProjectData.length}`;
        viewer.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    window.toggleEditDescription = function() {
        const display = document.getElementById('desc-display');
        const editor = document.getElementById('desc-editor');
        const actions = document.getElementById('editor-actions');
        const editBtn = document.querySelector('.edit-btn');
        
        if (!editor.classList.contains('hidden')) {
            window.cancelEdit();
        } else {
            display.classList.add('hidden');
            editor.classList.remove('hidden');
            actions.classList.remove('hidden');
            editBtn.classList.add('active');
            editor.focus();
        }
    };

    window.cancelEdit = function() {
        const display = document.getElementById('desc-display');
        const editor = document.getElementById('desc-editor');
        const actions = document.getElementById('editor-actions');
        const editBtn = document.querySelector('.edit-btn');
        
        display.classList.remove('hidden');
        editor.classList.add('hidden');
        actions.classList.add('hidden');
        editBtn.classList.remove('active');
        editor.value = currentProjectData[currentImageIndex].description;
    };

    window.saveDescription = function(index) {
        const editor = document.getElementById('desc-editor');
        currentProjectData[index].description = editor.value.trim();
        
        const display = document.getElementById('desc-display');
        display.textContent = currentProjectData[index].description || '暂无说明，点击编辑按钮添加';
        
        window.cancelEdit();
        
        const btn = document.querySelector('.btn-primary');
        const originalText = btn.textContent;
        btn.textContent = '✓ 已保存';
        setTimeout(() => btn.textContent = originalText, 1000);
    };

    window.closeImageViewer = function() {
        const viewer = document.getElementById('image-viewer');
        if(viewer) viewer.classList.remove('active');
        document.body.style.overflow = 'hidden'; // Keep body hidden for project modal
    };

    window.prevImage = function() {
        currentImageIndex = currentImageIndex - 1 < 0 ? currentProjectData.length - 1 : currentImageIndex - 1;
        openImageViewer(currentImageIndex);
    };

    window.nextImage = function() {
        currentImageIndex = currentImageIndex + 1 >= currentProjectData.length ? 0 : currentImageIndex + 1;
        openImageViewer(currentImageIndex);
    };

    // Keyboard navigation for image viewer
    document.addEventListener('keydown', function(e) {
        const viewer = document.getElementById('image-viewer');
        if (viewer && viewer.classList.contains('active')) {
            if (e.key === 'ArrowLeft') {
                window.prevImage();
            } else if (e.key === 'ArrowRight') {
                window.nextImage();
            } else if (e.key === 'Escape') {
                window.closeImageViewer();
            }
        }
    });

    function generateOpenVikingContent() {
        return `
            <div class="detail-header wow fadeIn">
                <div class="detail-logo">
                    <div class="logo-icon">
                        <img src="./images/openviking/logo.png" alt="OpenViking Cloud Logo">
                    </div>
                </div>
                <h1 class="detail-title">OpenViking Cloud</h1>
                <p class="detail-subtitle">为 Agent Developer 打造的企业级 AI 记忆平台</p>
                <div class="detail-meta">
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">类别</span>
                        <span class="detail-meta-value">AI SaaS 平台</span>
                    </div>
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">项目时间</span>
                        <span class="detail-meta-value">2026年4月</span>
                    </div>
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">设计工具</span>
                        <span class="detail-meta-value">AI、Figma</span>
                    </div>
                </div>
            </div>
            
            <div class="tabs-nav">
                <button class="tab-btn active" data-tab="pages">全部页面</button>
                <button class="tab-btn" data-tab="background">设计背景</button>
                <button class="tab-btn" data-tab="highlights">设计亮点</button>
            </div>

            <div class="tab-content active" id="tab-pages">
                <div class="filter-bar">
                    <button class="filter-btn active" data-filter="all">全部</button>
                    <button class="filter-btn" data-filter="landing">落地页</button>
                    <button class="filter-btn" data-filter="library">创建库</button>
                    <button class="filter-btn" data-filter="context">上下文管理</button>
                    <button class="filter-btn" data-filter="crawl">目录递归检索</button>
                    <button class="filter-btn" data-filter="agent">接入Agent</button>
                    <button class="filter-btn" data-filter="usage">用量概览</button>
                    <button class="filter-btn" data-filter="info">库信息</button>
                </div>
                <div class="pages-gallery" id="pages-gallery"></div>
            </div>

            <div class="tab-content" id="tab-background">
                <div class="bg-section">
                    <h4 class="bg-section-label">项目概览</h4>
                    <h3 class="bg-section-title">OpenViking Cloud</h3>
                    <p class="bg-section-desc">字节跳动火山引擎基于开源项目 OpenViking 推进的商业化 MVP。面向 Agent Developer 提供上下文管理、分层检索与长期记忆能力，帮助 Agent 降低 Token 消耗并持续理解用户。</p>
                </div>
            </div>

            <div class="tab-content" id="tab-highlights">
                <div class="tab-placeholder">
                    <p>设计亮点内容整理中...</p>
                </div>
            </div>

            <div class="image-viewer" id="image-viewer">
                <div class="viewer-backdrop" onclick="closeImageViewer()"></div>
                <button class="viewer-close" onclick="closeImageViewer()" aria-label="Close">×</button>
                <button class="viewer-nav prev" onclick="prevImage()" aria-label="Previous">&lt;</button>
                <button class="viewer-nav next" onclick="nextImage()" aria-label="Next">&gt;</button>
                <div class="viewer-content" id="viewer-content"></div>
                <div class="viewer-counter" id="viewer-counter">1 / 26</div>
            </div>
        `;
    }

    function generateTeamContent() {
        return `
            <div class="detail-header wow fadeIn">
                <h1 class="detail-title">For Design team growing together</h1>
                <p class="detail-subtitle">组织建设与横向工作</p>
                <div class="detail-meta">
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">类别</span>
                        <span class="detail-meta-value">团队横向 · 运营建设</span>
                    </div>
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">时间</span>
                        <span class="detail-meta-value">2023 - 2024</span>
                    </div>
                </div>
            </div>

            <div class="team-work-list">
                
                <!-- Card 1: WOW 6th -->
                <div class="team-card wow fadeInUp" data-wow-delay="0.1s">
                    <div class="team-card-visual">
                        <img src="./Team/WOW 6th/Cover.gif" onerror="this.src='./Team/V-see/Cover.png'" alt="WOW 6th 核心组织与筹备" class="team-cover">
                    </div>
                    <div class="team-card-content">
                        <h3 class="team-card-title">WOW 6th 核心组织与筹备</h3>
                        <p class="team-card-desc">作为核心成员参与 WOW 6th 组织筹备，统筹规划活动全流程与核心体验。</p>
                    </div>
                </div>

                <!-- Card 2: AI YOU -->
                <div class="team-card wow fadeInUp" data-wow-delay="0.2s">
                    <div class="team-card-visual">
                        <img src="./Team/AI YOU/Cover.gif" alt="AI YOU 抖音设计周展出方案" class="team-cover">
                    </div>
                    <div class="team-card-content">
                        <div class="team-card-org">抖音设计中心</div>
                        <h3 class="team-card-title">抖音设计周 - 展出方案 AI YOU</h3>
                        <p class="team-card-desc">和@王硕 共同负责智能应用组展出方案—「AI YOU」：策划展出方案、协调研发资源、保障互动效果；</p>
                        <p class="team-card-desc">通过结合前沿的技术能力，让用户互动中感受设计和 AI 技术的能力和趣味，在公司范围传达设计创新力。</p>
                    </div>
                </div>

                <!-- Card 3: Design Snack -->
                <div class="team-card wow fadeInUp" data-wow-delay="0.3s">
                    <div class="team-card-visual">
                        <img src="./Team/Design Snack/Cover.gif" alt="Design Snack" class="team-cover">
                    </div>
                    <div class="team-card-content">
                        <div class="team-card-org">VED 火山引擎设计组</div>
                        <h3 class="team-card-title">Design Snack运营 &《行业新动向》趋势分享</h3>
                        <ul class="team-card-list-items">
                            <li>《Design Snack企业设计资讯》核心成员</li>
                            <li>分享《行业新动向》，为火山引擎设计师提供行业新知，分享内容和效果获得好评</li>
                        </ul>
                        <div class="team-card-actions">
                            <a href="./Team/Design Snack/（分享版）VED Snack VIEW- Q2 (1).pdf" target="_blank" class="btn-primary">在线预览 PDF</a>
                            <a href="./Team/Design Snack/（分享版）VED Snack VIEW- Q2 (1).pdf" download class="btn-secondary">下载 PDF</a>
                        </div>
                    </div>
                </div>

                <!-- Card 4: V-see -->
                <div class="team-card wow fadeInUp" data-wow-delay="0.4s">
                    <div class="team-card-visual">
                        <img src="./Team/V-see/Cover.png" alt="V-see 分享会" class="team-cover">
                    </div>
                    <div class="team-card-content">
                        <div class="team-card-org">VED 火山引擎设计组</div>
                        <h3 class="team-card-title">「V-see 分享会」主理人</h3>
                        <p class="team-card-desc">和@丁晓涵 主理 2023 1/2 双月 V-see 分享会，推进 7 场分享，运行效果：</p>
                        <ol class="team-card-list-items ordered">
                            <li>提升平均参与度 55% 提高至 60%；</li>
                            <li>建立双向评价，完善评价与归档机制；</li>
                            <li>分享人对 V-see 运营满意度 100%；</li>
                        </ol>
                    </div>
                </div>

            </div>

            <!-- Thoughts Section -->
            <div class="thoughts-section wow fadeInUp" data-wow-delay="0.5s">
                <h2 class="thoughts-title">项目沉淀与思考</h2>
                <div class="thoughts-grid">
                    <div class="thought-card">
                        <div class="thought-number">01</div>
                        <h3 class="thought-heading">决策力的背后是清楚的知道项目的关键因素和现实情况</h3>
                        <p class="thought-desc">不管是设计 owner 还是项目 owner，最难也是最重要的就是做决策，在一些有分歧、拿不定主意的时候，只要清楚的知道项目的关键因素和现实情况，综合考虑后的决策可能就是当下最好的决策；</p>
                    </div>
                    
                    <div class="thought-card">
                        <div class="thought-number">02</div>
                        <h3 class="thought-heading">完整清晰的执行流程和 Playbook，机制自运转</h3>
                        <p class="thought-desc">一篇完整、清晰的 Playbook 说明项目的背景、目标、机制、规划、负责人、周期、QA 等，可以让参与项目的同学清晰了解项目信息，特别适合长期&周期性的项目；</p>
                    </div>
                    
                    <div class="thought-card">
                        <div class="thought-number">03</div>
                        <h3 class="thought-heading">提供情绪价值和正向反馈，项目有效进行</h3>
                        <p class="thought-desc">在 WOW 6th 项目中，一些合作同学是临时协调的资源，有时配合意愿度较低。我们可以积极主动的给到情绪价值和鼓励，比如正向的用户和数据反馈及时同步，可以有效促进项目的合作和团队氛围。</p>
                    </div>
                </div>
            </div>
        `;
    }

    function generateMineContextContent() {
        return `
            <div class="detail-header wow fadeIn">
                <div class="detail-logo">
                    <div class="logo-icon">
                        <img src="./MineContext/Logo.png" alt="MineContext Logo" style="object-fit: cover;">
                    </div>
                </div>
                <h1 class="detail-title">MineContext</h1>
                <p class="detail-subtitle">个人 AI 上下文管理工具，让 AI 更懂你</p>
                <div class="detail-meta">
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">类别</span>
                        <span class="detail-meta-value">AI 工具 · 效率</span>
                    </div>
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">项目时间</span>
                        <span class="detail-meta-value">2026年</span>
                    </div>
                    <div class="detail-meta-item">
                        <span class="detail-meta-label">设计工具</span>
                        <span class="detail-meta-value">Figma</span>
                    </div>
                </div>
            </div>
            
            <div class="tabs-nav">
                <button class="tab-btn active" data-tab="pages">全部页面</button>
                <button class="tab-btn" data-tab="background">设计背景</button>
                <button class="tab-btn" data-tab="highlights">设计亮点</button>
            </div>

            <div class="tab-content active" id="tab-pages">
                <div class="filter-bar">
                    <button class="filter-btn active" data-filter="all">全部</button>
                    <button class="filter-btn" data-filter="home">核心主页</button>
                    <button class="filter-btn" data-filter="monitor">屏幕监控</button>
                    <button class="filter-btn" data-filter="emotion">情感化设计</button>
                </div>
                <div class="pages-gallery" id="pages-gallery"></div>
            </div>

            <div class="tab-content" id="tab-background">
                <div class="bg-section">
                    <h4 class="bg-section-label">项目概览</h4>
                    <h3 class="bg-section-title">MineContext</h3>
                    <p class="bg-section-desc">在与 AI 交互的过程中，我们经常需要反复提供相同的背景信息。MineContext 旨在打造一个个人专属的上下文管理库，帮助用户结构化地管理和复用这些记忆片段，从而提升与 AI 协作的效率。</p>
                </div>
            </div>

            <div class="tab-content" id="tab-highlights">
                <div class="highlights-gallery-container">
                    <div class="highlight-img-item wow fadeInUp" onclick="openImageViewer(8)">
                        <img src="./MineContext/设计亮点/Insight1.png" alt="设计亮点 1" loading="lazy">
                    </div>
                    <div class="highlight-img-item wow fadeInUp" data-wow-delay="0.1s" onclick="openImageViewer(9)">
                        <img src="./MineContext/设计亮点/Insight2.png" alt="设计亮点 2" loading="lazy">
                    </div>
                    <div class="highlight-img-item wow fadeInUp" data-wow-delay="0.2s" onclick="openImageViewer(10)">
                        <img src="./MineContext/设计亮点/Insight3.png" alt="设计亮点 3" loading="lazy">
                    </div>
                    <div class="highlight-img-item wow fadeInUp" data-wow-delay="0.3s" onclick="openImageViewer(11)">
                        <img src="./MineContext/设计亮点/Insight4.png" alt="设计亮点 4" loading="lazy">
                    </div>
                    <div class="highlight-img-item wow fadeInUp" data-wow-delay="0.4s" onclick="openImageViewer(12)">
                        <img src="./MineContext/设计亮点/Insight5.png" alt="设计亮点 5" loading="lazy">
                    </div>
                    <div class="highlight-img-item wow fadeInUp" data-wow-delay="0.5s" onclick="openImageViewer(13)">
                        <img src="./MineContext/设计亮点/Insight6.png" alt="设计亮点 6" loading="lazy">
                    </div>
                </div>
            </div>

            <div class="image-viewer" id="image-viewer">
                <div class="viewer-backdrop" onclick="closeImageViewer()"></div>
                <button class="viewer-close" onclick="closeImageViewer()" aria-label="Close">×</button>
                <button class="viewer-nav prev" onclick="prevImage()" aria-label="Previous">&lt;</button>
                <button class="viewer-nav next" onclick="nextImage()" aria-label="Next">&gt;</button>
                <div class="viewer-content" id="viewer-content"></div>
                <div class="viewer-counter" id="viewer-counter">1 / 1</div>
            </div>
        `;
    }

    function generatePlaceholderContent(projectId) {
        return `
            <div class="project-hero wow fadeIn">
                <h1 class="project-hero-title">${projectId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</h1>
                <p class="project-hero-subtitle">项目整理中，敬请期待...</p>
            </div>
            <div class="project-section wow fadeInUp">
                <h3 class="section-title">更多内容</h3>
                <div class="section-content">
                    <p>这个项目的详情页正在整理中，如果你想了解更多信息，欢迎联系我～</p>
                </div>
            </div>
        `;
    }
})();
