// =========================================================
// 蓝莓😼 · 个人主页 脚本
// =========================================================

(function () {
    'use strict';

    // 1. 平滑滚动（带 sticky 导航高度补偿）
    var nav = document.querySelector('.nav');
    var navH = nav ? nav.offsetHeight : 0;

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            var id = this.getAttribute('href');
            if (id.length <= 1) return;
            var target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            var top = target.getBoundingClientRect().top + window.pageYOffset - navH - 12;
            window.scrollTo({ top: top, behavior: 'smooth' });
            closeMenu();
        });
    });

    // 2. 移动端菜单
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    function closeMenu() {
        if (links) {
            links.classList.remove('open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
    }
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) {
            if (!links.contains(e.target) && !toggle.contains(e.target)) closeMenu();
        });
    }

    // 3. 滚动高亮当前导航项
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));

    function highlightNav() {
        var currentId = '';
        var probe = navH + 80;
        sections.forEach(function (s) {
            if (s.getBoundingClientRect().top <= probe) currentId = s.id;
        });
        navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
        });
    }

    // 4. 浮现动画
    var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealEls.forEach(function (el) { io.observe(el); });

        var sio = new IntersectionObserver(highlightNav, { threshold: 0 });
        sections.forEach(function (s) { sio.observe(s); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    window.addEventListener('scroll', highlightNav, { passive: true });
    highlightNav();

    // 5. 页脚年份自动更新
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    // 6. 隐藏彩蛋：连点 logo 5 次，触发示波器扫描线
    var logo = document.querySelector('.nav-logo');
    var eggOverlay = document.getElementById('eggOverlay');
    var eggMsg = eggOverlay ? eggOverlay.querySelector('.egg-msg') : null;
    var eggClicks = 0;
    var eggTimer = null;

    function showEgg() {
        if (!eggOverlay) return;
        eggOverlay.classList.add('on');
        if (eggMsg) {
            eggMsg.classList.remove('show');
            setTimeout(function () { eggMsg.classList.add('show'); }, 1500);
        }
    }
    function hideEgg() {
        if (!eggOverlay) return;
        eggOverlay.classList.remove('on');
        if (eggMsg) eggMsg.classList.remove('show');
    }

    if (logo) {
        logo.addEventListener('click', function () {
            eggClicks++;
            clearTimeout(eggTimer);
            eggTimer = setTimeout(function () { eggClicks = 0; }, 2500);
            if (eggClicks >= 5) {
                eggClicks = 0;
                clearTimeout(eggTimer);
                showEgg();
            }
        });
    }
    if (eggOverlay) {
        eggOverlay.addEventListener('click', hideEgg);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') hideEgg();
        });
    }
})();
