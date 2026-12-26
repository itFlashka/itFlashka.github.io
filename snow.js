// snow.js
// Падающий снег. Управляется флагом SNOW_ENABLED из script.js

(function () {
    'use strict';

    // Если снег отключён глобальной переменной — ничего не делаем
    if (typeof window.SNOW_ENABLED === 'undefined' || !window.SNOW_ENABLED) {
        return;
    }

    const CONFIG = {
        flakeCount: 70,          // количество снежинок
        minSize: 2,              // минимальный размер, px
        maxSize: 6,              // максимальный размер, px
        minSpeed: 0.5,           // минимальная скорость падения, px/кадр
        maxSpeed: 1.8,           // максимальная скорость падения, px/кадр
        wind: 0.3,               // горизонтальный снос
        opacityMin: 0.4,
        opacityMax: 0.9,
        color: '255, 255, 255'
    };

    let canvas, ctx, flakes = [];
    let width = 0, height = 0;
    let rafId = null;

    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    function createFlake() {
        return {
            x: Math.random() * width,
            y: Math.random() * height - height, // стартуют выше экрана
            r: rand(CONFIG.minSize, CONFIG.maxSize),
            speed: rand(CONFIG.minSpeed, CONFIG.maxSpeed),
            drift: rand(-CONFIG.wind, CONFIG.wind),
            opacity: rand(CONFIG.opacityMin, CONFIG.opacityMax),
            phase: Math.random() * Math.PI * 2,   // фаза для покачивания
            swing: rand(0.2, 0.8)                  // амплитуда покачивания
        };
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        // Пересоздаём снежинки под новый размер
        flakes = Array.from({ length: CONFIG.flakeCount }, createFlake);
        // Распределяем по всей высоте, чтобы не было пустого экрана
        flakes.forEach(f => { f.y = Math.random() * height; });
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
            // Покачивание по горизонтали
            f.phase += 0.01;
            const sway = Math.sin(f.phase) * f.swing;

            ctx.beginPath();
            ctx.arc(f.x + sway, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${CONFIG.color}, ${f.opacity})`;
            ctx.fill();

            // Движение вниз + снос
            f.y += f.speed;
            f.x += f.drift;

            // Респаун при выходе за нижнюю границу
            if (f.y - f.r > height) {
                f.y = -f.r * 2;
                f.x = Math.random() * width;
            }
            // Заворачиваем по горизонтали
            if (f.x < -f.r) f.x = width + f.r;
            if (f.x > width + f.r) f.x = -f.r;
        }

        rafId = requestAnimationFrame(draw);
    }

    function init() {
        canvas = document.createElement('canvas');
        canvas.id = 'snow-canvas';
        canvas.style.cssText = [
            'position: fixed',
            'top: 0',
            'left: 0',
            'width: 100%',
            'height: 100%',
            'pointer-events: none',
            'z-index: 9999'
        ].join(';');
        document.body.appendChild(canvas);

        ctx = canvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);

        // Уважаем prefers-reduced-motion
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Просто рисуем статичный слой один раз
            drawOnce();
            return;
        }

        rafId = requestAnimationFrame(draw);
    }

    function drawOnce() {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${CONFIG.color}, ${f.opacity})`;
            ctx.fill();
        }
    }

    // Запуск после загрузки DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();