// =========================================================
// 蓝莓😼 · 玩具实验室
// =========================================================

(function () {
    'use strict';

    /* ============ TOY-01 波形发生器 ============ */
    var canvas = document.getElementById('scope');
    var freqInput = document.getElementById('freq');
    var freqVal = document.getElementById('freqVal');
    var wave = 'sine';

    var waveBtns = Array.prototype.slice.call(document.querySelectorAll('.wave-btns button'));
    waveBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            waveBtns.forEach(function (b) { b.classList.remove('on'); });
            btn.classList.add('on');
            wave = btn.getAttribute('data-wave');
        });
    });

    function waveValue(p) {
        var frac = p - Math.floor(p);
        switch (wave) {
            case 'square': return Math.sin(p * 2 * Math.PI) >= 0 ? 1 : -1;
            case 'triangle': return 4 * Math.abs(frac - 0.5) - 1;
            case 'sawtooth': return 2 * frac - 1;
            default: return Math.sin(p * 2 * Math.PI);
        }
    }

    if (canvas && canvas.getContext) {
        var ctx = canvas.getContext('2d');
        var W = canvas.width, H = canvas.height;
        var phase = 0, last = performance.now();

        function drawScope() {
            var now = performance.now();
            var dt = (now - last) / 1000;
            last = now;
            var freq = parseFloat(freqInput.value) || 1;
            phase = (phase + dt * freq) % 1;

            ctx.clearRect(0, 0, W, H);

            // 网格
            ctx.strokeStyle = 'rgba(24,30,40,0.07)';
            ctx.lineWidth = 1;
            var gx, gy;
            for (gx = 0; gx <= W; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
            for (gy = 0; gy <= H; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

            // 中线
            ctx.strokeStyle = 'rgba(24,30,40,0.14)';
            ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

            // 波形
            var cycles = freq;
            ctx.strokeStyle = '#1d4f8f';
            ctx.lineWidth = 1.8;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            var N = 200, i, t, v, x, y;
            for (i = 0; i <= N; i++) {
                t = i / N;
                v = waveValue(phase + t * cycles);
                x = t * W;
                y = H / 2 - v * (H / 2 - 16);
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();

            requestAnimationFrame(drawScope);
        }

        if (freqInput) {
            freqInput.addEventListener('input', function () {
                if (freqVal) freqVal.textContent = (parseFloat(freqInput.value) || 0).toFixed(1) + ' Hz';
            });
        }
        requestAnimationFrame(drawScope);
    }

    /* ============ TOY-02 数码管时钟 ============ */
    var segClock = document.getElementById('segClock');
    var SEGS = {
        a: 'M14 2 L32 2 L38 5 L32 8 L14 8 L8 5 Z',
        b: 'M41 8 L44 14 L44 36 L41 42 L38 36 L38 14 Z',
        c: 'M41 46 L44 52 L44 74 L41 80 L38 74 L38 52 Z',
        d: 'M14 80 L32 80 L38 83 L32 86 L14 86 L8 83 Z',
        e: 'M5 46 L8 52 L8 74 L5 80 L2 74 L2 52 Z',
        f: 'M5 8 L8 14 L8 36 L5 42 L2 36 L2 14 Z',
        g: 'M14 41 L32 41 L38 44 L32 47 L14 47 L8 44 Z'
    };
    var DIGITS = {
        '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
        '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd'
    };

    function digitSVG(d) {
        var active = DIGITS[d] || '';
        var paths = '';
        ['a', 'b', 'c', 'd', 'e', 'f', 'g'].forEach(function (seg) {
            var on = active.indexOf(seg) !== -1;
            paths += '<path class="seg' + (on ? ' on' : '') + '" d="' + SEGS[seg] + '"/>';
        });
        return '<svg class="seg-digit" viewBox="0 0 46 88" aria-hidden="true">' + paths + '</svg>';
    }

    function pad2(n) { return (n < 10 ? '0' : '') + n; }

    function updateClock() {
        if (!segClock) return;
        var d = new Date();
        var str = pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
        var html = '';
        for (var i = 0; i < 6; i++) {
            html += digitSVG(str.charAt(i));
            if (i === 1 || i === 3) html += '<span class="seg-colon" aria-hidden="true"></span>';
        }
        segClock.innerHTML = html;
    }
    setInterval(updateClock, 1000);
    updateClock();

    /* ============ TOY-03 电阻色环 ============ */
    var COLORS = [
        { name: '黑', hex: '#1a1a1a', v: 0 },
        { name: '棕', hex: '#7a4a21', v: 1 },
        { name: '红', hex: '#d03a2b', v: 2 },
        { name: '橙', hex: '#e8841f', v: 3 },
        { name: '黄', hex: '#e0b520', v: 4 },
        { name: '绿', hex: '#3f9b3f', v: 5 },
        { name: '蓝', hex: '#2f6fd6', v: 6 },
        { name: '紫', hex: '#7b3fc9', v: 7 },
        { name: '灰', hex: '#8a8a8a', v: 8 },
        { name: '白', hex: '#f0eee6', v: 9 }
    ];
    var MULT = [
        { name: '黑', hex: '#1a1a1a', m: 1 },
        { name: '棕', hex: '#7a4a21', m: 10 },
        { name: '红', hex: '#d03a2b', m: 100 },
        { name: '橙', hex: '#e8841f', m: 1e3 },
        { name: '黄', hex: '#e0b520', m: 1e4 },
        { name: '绿', hex: '#3f9b3f', m: 1e5 },
        { name: '蓝', hex: '#2f6fd6', m: 1e6 },
        { name: '紫', hex: '#7b3fc9', m: 1e7 },
        { name: '金', hex: '#d4af37', m: 0.1 },
        { name: '银', hex: '#c0c0c0', m: 0.01 }
    ];
    var TOL = [
        { name: '棕', hex: '#7a4a21', t: '±1%' },
        { name: '红', hex: '#d03a2b', t: '±2%' },
        { name: '金', hex: '#d4af37', t: '±5%' },
        { name: '银', hex: '#c0c0c0', t: '±10%' }
    ];
    // 默认：黄 紫 红(×100) 金(±5%) = 4700Ω = 4.7kΩ
    var state = [4, 7, 2, 2];

    function formatOhms(v) {
        function trim(x) { return String(Math.round(x * 10) / 10); }
        if (v >= 1e6) return trim(v / 1e6) + ' MΩ';
        if (v >= 1e3) return trim(v / 1e3) + ' kΩ';
        return trim(v) + ' Ω';
    }

    function renderResistor() {
        var d1 = COLORS[state[0]].v;
        var d2 = COLORS[state[1]].v;
        var m = MULT[state[2]].m;
        var t = TOL[state[3]].t;
        var val = (d1 * 10 + d2) * m;

        document.querySelectorAll('.res-band').forEach(function (b) {
            var bi = parseInt(b.getAttribute('data-band'), 10);
            var color;
            if (bi === 0) color = COLORS[state[0]].hex;
            else if (bi === 1) color = COLORS[state[1]].hex;
            else if (bi === 2) color = MULT[state[2]].hex;
            else color = TOL[state[3]].hex;
            b.style.background = color;
        });
        var rv = document.getElementById('resValue');
        if (rv) rv.textContent = formatOhms(val) + ' ' + t;
    }

    function buildPickers() {
        var box = document.getElementById('colorPickers');
        if (!box) return;
        var defs = [
            { label: '第1环', list: COLORS, idx: 0 },
            { label: '第2环', list: COLORS, idx: 1 },
            { label: '倍率', list: MULT, idx: 2 },
            { label: '误差', list: TOL, idx: 3 }
        ];
        var html = '';
        defs.forEach(function (d) {
            html += '<div class="color-row"><span class="color-row-label">' + d.label + '</span>';
            d.list.forEach(function (c, i) {
                html += '<button type="button" class="swatch' + (state[d.idx] === i ? ' on' : '') + '" data-row="' + d.idx + '" data-i="' + i + '" style="background:' + c.hex + '" title="' + c.name + '"></button>';
            });
            html += '</div>';
        });
        box.innerHTML = html;
        box.querySelectorAll('.swatch').forEach(function (sw) {
            sw.addEventListener('click', function () {
                var row = parseInt(sw.getAttribute('data-row'), 10);
                var i = parseInt(sw.getAttribute('data-i'), 10);
                state[row] = i;
                box.querySelectorAll('.swatch[data-row="' + row + '"]').forEach(function (s) { s.classList.remove('on'); });
                sw.classList.add('on');
                renderResistor();
            });
        });
    }

    /* ============ TOY-04 逻辑门 ============ */
    var GATES = [
        { name: 'AND', fn: function (a, b) { return a && b ? 1 : 0; }, rows: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] },
        { name: 'OR', fn: function (a, b) { return a || b ? 1 : 0; }, rows: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]] },
        { name: 'XOR', fn: function (a, b) { return (a !== b) ? 1 : 0; }, rows: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]] },
        { name: 'NAND', fn: function (a, b) { return (a && b) ? 0 : 1; }, rows: [[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]] }
    ];

    function buildGates() {
        var box = document.getElementById('gates');
        if (!box) return;
        var html = '';
        GATES.forEach(function (g, gi) {
            html += '<div class="gate" data-gate="' + gi + '">'
                + '<div class="gate-name mono">' + g.name + '</div>'
                + '<div class="gate-io">'
                + '<button type="button" class="sw" data-in="a">A 0</button>'
                + '<button type="button" class="sw" data-in="b">B 0</button>'
                + '<span class="led" data-led></span>'
                + '<span class="gate-out mono">Y 0</span>'
                + '</div>'
                + '<table class="tt mono"><thead><tr><th>A</th><th>B</th><th>Y</th></tr></thead><tbody>';
            g.rows.forEach(function (r) {
                html += '<tr data-ab="' + r[0] + r[1] + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>';
            });
            html += '</tbody></table></div>';
        });
        box.innerHTML = html;

        box.querySelectorAll('.gate').forEach(function (gateEl) {
            var gi = parseInt(gateEl.getAttribute('data-gate'), 10);
            var gstate = { a: 0, b: 0 };
            var swA = gateEl.querySelector('[data-in="a"]');
            var swB = gateEl.querySelector('[data-in="b"]');
            var led = gateEl.querySelector('[data-led]');
            var out = gateEl.querySelector('.gate-out');

            function update() {
                var y = GATES[gi].fn(gstate.a, gstate.b);
                swA.textContent = 'A ' + gstate.a;
                swA.classList.toggle('on', gstate.a === 1);
                swB.textContent = 'B ' + gstate.b;
                swB.classList.toggle('on', gstate.b === 1);
                led.classList.toggle('lit', y === 1);
                out.textContent = 'Y ' + y;
                gateEl.querySelectorAll('tr[data-ab]').forEach(function (tr) {
                    tr.classList.toggle('active', tr.getAttribute('data-ab') === String(gstate.a) + String(gstate.b));
                });
            }
            swA.addEventListener('click', function () { gstate.a = gstate.a ? 0 : 1; update(); });
            swB.addEventListener('click', function () { gstate.b = gstate.b ? 0 : 1; update(); });
            update();
        });
    }

    /* ============ 初始化 ============ */
    buildPickers();
    renderResistor();
    buildGates();
})();
