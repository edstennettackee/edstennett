// The moving parts of one post: _posts/2026-12-30-monoculture-of-content.md
// The post loads this file itself, so no other page pays for it. Styles are in assets/css/monoculture.css.
//
// 1. Hero: a grid of grey sunbursts, and a purple one.
// 2. Wall: the gallery of websites, opened a bit at a time by a turd.
// 3. Fields: cows, cows with a purple one, and purple cows.
// 4. Quote boxes: the line round them drifts, like the photos.
// 5. Recording: plays while it is on screen.
//
// Everything holds still with reduced motion, and the post reads in full without this script.
(function () {
    'use strict';

    var TAU = Math.PI * 2;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var root = getComputedStyle(document.documentElement);
    var token = function (name, fallback) { return root.getPropertyValue(name).trim() || fallback; };
    var INK = token('--ink', '#11110f');
    var PAPER = token('--paper', '#e0d8c8');
    var WHITE = token('--off-white', '#f7f3ea');
    var RING = ['#bfbf54', '#abb254', '#91a853', '#699b56', '#508676', '#3d6b7d', '#2c5685', '#1e4687'].map(function (colour, i) {
        return token('--ring-' + (i + 1), colour);
    });
    // Both run from the outside of a sunburst to its centre.
    var GREY = ['#65635e', '#74726c', '#83817a', '#929089', '#a19f97', '#b1aea6', '#c1beb5', '#d1cec4'];
    var PURPLE = ['#3f1478', '#57209c', '#7031bd', '#8a49d6', '#a468e6', '#bf8cf2', '#d9b3fb', '#f0d9ff'];
    var PINK = '#e8a5a0';

    var disc = function (ctx, x, y, r, colour) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0, r), 0, TAU);
        ctx.fill();
    };
    var box = function (ctx, x, y, w, h, colour) {
        ctx.fillStyle = colour;
        ctx.fillRect(x, y, w, h);
    };
    var poly = function (ctx, points, colour) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        for (var i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
        ctx.closePath();
        ctx.fill();
    };

    // Redraw a canvas every frame while it is on screen. With reduced motion, draw it once per size.
    var animate = function (canvas, draw) {
        var ctx = canvas.getContext('2d');
        var visible = false;
        var running = false;
        var frame = function (now) {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            var w = canvas.clientWidth;
            var h = canvas.clientHeight;
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (w && h) draw(ctx, w, h, still.matches ? 1 : now / 1000);
            running = visible && !still.matches;
            if (running) requestAnimationFrame(frame);
        };
        var kick = function () {
            if (running) return;
            running = true;
            requestAnimationFrame(frame);
        };
        new IntersectionObserver(function (entries) {
            visible = entries[entries.length - 1].isIntersecting;
            if (visible) kick();
        }, { rootMargin: '80px 0px' }).observe(canvas);
        new ResizeObserver(kick).observe(canvas);
        still.addEventListener('change', kick);
    };

    // ------------------------------------------------------------------- 1. Hero

    // 9 by 5 squares of 150 with gaps of 25 fill 1600 by 900 exactly.
    var drawHero = function (ctx, w, h, t) {
        var k = w / 1600;
        box(ctx, 0, 0, w, h, PAPER);
        for (var row = 0; row < 5; row++) {
            for (var col = 0; col < 9; col++) {
                var odd = col === 6 && row === 1;
                var set = odd ? PURPLE : GREY;
                var x = (25 + col * 175) * k;
                var y = (25 + row * 175) * k;
                var s = 150 * k;
                ctx.save();
                ctx.beginPath();
                ctx.rect(x, y, s, s);
                ctx.clip();
                box(ctx, x, y, s, s, set[0]);
                for (var i = 1; i < 8; i++) {
                    // The grey ones all breathe together. The purple one keeps its own time.
                    var pulse = odd ? 1 + 0.09 * Math.sin(t * 1.7 - i * 0.6) : 1 + 0.03 * Math.sin(t * 0.6 - i * 0.5);
                    disc(ctx, x + s * 0.66, y + s * 0.7, (8 - i) * s * 0.125 * pulse, set[i]);
                }
                ctx.restore();
            }
        }
    };

    // The thumbnail is a still of this drawing at t = 4 seconds. This is here so it can be drawn again.
    window.drawMonoHero = drawHero;

    var hero = document.querySelector('.post .article-hero');
    if (hero && !still.matches) {
        var layHero = function () {
            var canvas = document.createElement('canvas');
            var began = null;
            canvas.className = 'mono-hero';
            canvas.setAttribute('aria-hidden', 'true');
            hero.insertAdjacentElement('afterend', canvas);
            animate(canvas, function (ctx, w, h, t) {
                if (began === null) began = t;
                drawHero(ctx, w, h, t - began + 4);
                canvas.style.clipPath = hero.style.clipPath; // the photo's drifting edge, set by site.js
            });
        };
        // site.js runs after this file and puts the image in its frame. Wait for that, then join it there.
        document.addEventListener('DOMContentLoaded', function () {
            if (hero.complete) layHero(); else hero.addEventListener('load', layHero, { once: true });
        });
    }

    // ------------------------------------------------------------------- 2. Wall

    document.querySelectorAll('[data-wall]').forEach(function (wall) {
        var view = wall.querySelector('.wall-view');
        var cols = wall.querySelector('.wall-cols');
        var button = wall.querySelector('.wall-more');
        var STEPS = 4;     // presses to see the lot
        var FIRST = 2.75;  // rows on show before the first press
        var step = 0;
        var width = 0;

        var size = function () {
            var full = cols.offsetHeight;
            var row = cols.firstElementChild.offsetWidth * 446 / 1316; // one row of a sheet, as it is on the page
            var first = Math.min(full, Math.max(row * FIRST, 420));
            view.style.height = Math.round(first + (full - first) * step / STEPS) + 'px';
        };

        var show = function () {
            var full = step === STEPS;
            wall.classList.toggle('is-full', full); // the button goes once everything is on show
            button.setAttribute('aria-expanded', String(full));
            size();
        };

        button.addEventListener('click', function () {
            step++;
            show();
            if (step === STEPS) view.focus({ preventScroll: true }); // the focused button has just gone
        });

        view.tabIndex = -1;
        wall.classList.add('is-live');
        show();
        new ResizeObserver(function () {
            if (cols.offsetWidth === width) return;
            width = cols.offsetWidth;
            size();
        }).observe(cols);
    });

    // ----------------------------------------------------------------- 3. Fields

    // A cow from squares, circles and triangles. x is her middle, y is the ground, u is the height of her body.
    var cow = function (ctx, x, y, u, t, phase, purple, left) {
        var coat = purple ? PURPLE[4] : WHITE;
        var patch = purple ? PURPLE[1] : INK;
        // She grazes most of the time, and looks up now and then
        var graze = Math.min(1, Math.max(0, 0.5 + 1.6 * Math.sin(t * 0.45 + phase * 2.1)));
        var chew = Math.sin(t * 5 + phase) * 0.02 * u * graze;

        ctx.save();
        ctx.translate(x, y);
        if (left) ctx.scale(-1, 1);

        // Tail
        ctx.strokeStyle = patch;
        ctx.lineWidth = u * 0.07;
        ctx.beginPath();
        ctx.moveTo(-0.85 * u, -1.4 * u);
        var swish = Math.sin(t * 1.8 + phase) * 0.14 * u;
        ctx.quadraticCurveTo(-1.08 * u, -1.2 * u, -1.02 * u + swish, -0.8 * u);
        ctx.stroke();
        disc(ctx, -1.02 * u + swish, -0.76 * u, 0.09 * u, patch);

        // Legs
        [-0.8, -0.5, 0.36, 0.66].forEach(function (leg) {
            box(ctx, leg * u, -0.6 * u, 0.16 * u, 0.6 * u, coat);
            box(ctx, leg * u, -0.13 * u, 0.16 * u, 0.13 * u, INK);
        });
        disc(ctx, -0.2 * u, -0.54 * u, 0.17 * u, PINK);

        // Body and patches
        ctx.save();
        ctx.beginPath();
        ctx.rect(-0.86 * u, -1.5 * u, 1.72 * u, 0.98 * u);
        ctx.clip();
        box(ctx, -0.86 * u, -1.5 * u, 1.72 * u, 0.98 * u, coat);
        disc(ctx, -0.42 * u, -1.5 * u, 0.42 * u, patch);
        disc(ctx, 0.36 * u, -0.78 * u, 0.3 * u, patch);
        poly(ctx, [-0.86 * u, -0.52 * u, -0.86 * u, -0.92 * u, -0.46 * u, -0.52 * u], patch);
        ctx.restore();

        // Neck and head, which swing down to the grass together
        ctx.translate(0.78 * u, -1.3 * u);
        ctx.rotate(graze * 0.95);
        box(ctx, -0.12 * u, -0.2 * u, 0.5 * u, 0.36 * u, coat);
        ctx.translate(0.4 * u, -0.08 * u);
        ctx.rotate(graze * 0.2);
        poly(ctx, [-0.16 * u, -0.26 * u, -0.38 * u, -0.38 * u, -0.1 * u, -0.06 * u], patch);
        poly(ctx, [0.02 * u, -0.26 * u, 0.1 * u, -0.48 * u, 0.18 * u, -0.26 * u], PAPER);
        box(ctx, -0.16 * u, -0.28 * u, 0.44 * u, 0.5 * u, coat);
        box(ctx, -0.16 * u, -0.28 * u, 0.2 * u, 0.26 * u, patch);
        box(ctx, 0.2 * u, -0.08 * u + chew, 0.24 * u, 0.3 * u, PINK);
        disc(ctx, 0.14 * u, -0.12 * u, 0.045 * u, INK);
        ctx.restore();
    };

    // Someone with a phone. They face right, towards the cow, unless left is true.
    var influencer = function (ctx, x, y, u, t, phase, colour, hair, left) {
        var lean = Math.sin(t * 1.1 + phase) * 0.05;
        ctx.save();
        ctx.translate(x, y);
        if (left) ctx.scale(-1, 1);
        box(ctx, -0.2 * u, -0.8 * u, 0.15 * u, 0.8 * u, INK);
        box(ctx, 0.06 * u, -0.8 * u, 0.15 * u, 0.8 * u, INK);
        ctx.translate(0, -0.7 * u);
        ctx.rotate(lean);
        poly(ctx, [-0.18 * u, -0.95 * u, 0.18 * u, -0.95 * u, 0.36 * u, 0.1 * u, -0.36 * u, 0.1 * u], colour);
        disc(ctx, -0.05 * u, -1.26 * u, 0.29 * u, hair);
        disc(ctx, 0.03 * u, -1.2 * u, 0.23 * u, '#d9a77f');
        ctx.strokeStyle = '#d9a77f';
        ctx.lineWidth = 0.11 * u;
        ctx.beginPath();
        ctx.moveTo(0.08 * u, -0.78 * u);
        ctx.lineTo(0.66 * u, -1.14 * u);
        ctx.stroke();
        box(ctx, 0.6 * u, -1.42 * u, 0.14 * u, 0.38 * u, INK);

        // The flash, for a moment every couple of seconds
        var beat = (t * 0.55 + phase) % 1;
        if (beat < 0.14 && !still.matches) {
            var size = Math.sin(beat / 0.14 * Math.PI) * 0.62 * u;
            var star = [];
            for (var i = 0; i < 16; i++) {
                var r = i % 2 ? size * 0.36 : size;
                star.push(0.78 * u + r * Math.cos(i / 16 * TAU), -1.3 * u + r * Math.sin(i / 16 * TAU));
            }
            poly(ctx, star, '#fff6c9');
        }
        ctx.restore();

        // Likes float up from the phone
        for (var n = 0; n < 3; n++) {
            var life = (t * 0.28 + phase + n / 3) % 1;
            var s = 0.13 * u;
            var hx = x + (left ? -1 : 1) * 0.7 * u + Math.sin(life * 7 + n * 2) * 0.16 * u;
            var hy = y - 2.35 * u - life * 1.3 * u;
            ctx.globalAlpha = Math.sin(life * Math.PI);
            disc(ctx, hx - s * 0.5, hy, s * 0.56, '#d8434e');
            disc(ctx, hx + s * 0.5, hy, s * 0.56, '#d8434e');
            poly(ctx, [hx - s, hy + s * 0.22, hx + s, hy + s * 0.22, hx, hy + s * 1.35], '#d8434e');
            ctx.globalAlpha = 1;
        }
    };

    var landscape = function (ctx, w, h, t) {
        var i;
        box(ctx, 0, 0, w, h, PAPER);
        for (i = 0; i < 5; i++) {
            disc(ctx, w * 0.76, h * 0.42, h * (0.4 - i * 0.075) * (1 + 0.025 * Math.sin(t * 0.7 - i * 0.6)), ['#dcc98e', '#e0c475', '#e3bd5c', '#e6b545', '#e8ab30'][i]);
        }
        disc(ctx, w * 0.2, h * 2.02, h * 1.6, RING[4]);
        disc(ctx, w * 0.85, h * 2.4, h * 1.92, RING[3]);
        box(ctx, 0, h * 0.62, w, h * 0.38, RING[2]);
    };

    // Black lines in the foreground, the site's waves
    var grass = function (ctx, w, h, t) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = h * 0.014;
        for (var n = 0; n < 4; n++) {
            ctx.beginPath();
            for (var x = -4; x <= w + 4; x += 4) {
                ctx.lineTo(x, h * (0.915 + n * 0.028) + h * 0.01 * Math.sin(x / h * 5 + t * 0.8 + n * 0.35));
            }
            ctx.stroke();
        }
    };

    // The herd drifts past, as it would from a car. Distances are in heights, so a phone sees fewer cows.
    var herd = function (ctx, w, h, t, purple) {
        var line = function (count, gap, y, u, speed, seed) {
            var span = count * gap;
            for (var i = 0; i < count; i++) {
                var at = (((i * gap - t * speed) % span) + span) % span - gap / 2;
                cow(ctx, at * h, y * h, u * h, t, i * 1.7 + seed, purple, (i + seed) % 3 === 0);
            }
        };
        line(8, 0.4, 0.68, 0.085, 0.018, 1);
        line(5, 0.74, 0.9, 0.165, 0.045, 0);
    };

    document.querySelectorAll('[data-field]').forEach(function (field) {
        var kind = field.getAttribute('data-field');
        animate(field.querySelector('canvas'), function (ctx, w, h, t) {
            landscape(ctx, w, h, t);
            if (kind === 'one') {
                [-0.88, -0.66, 0.79, 0.98].forEach(function (at, i) {
                    cow(ctx, w / 2 + at * h, h * 0.68, h * 0.085, t, i * 1.9, false, at > 0);
                });
                cow(ctx, w / 2 + 0.02 * h, h * 0.9, h * 0.2, t, 0.8, true, false);
                influencer(ctx, w / 2 - 0.47 * h, h * 0.92, h * 0.17, t, 0.1, RING[7], INK, false);
                influencer(ctx, w / 2 + 0.56 * h, h * 0.92, h * 0.16, t, 0.55, '#d8734e', '#e3bd5c', true);
            } else {
                herd(ctx, w, h, t, kind === 'purple');
            }
            grass(ctx, w, h, t);
        });
    });

    // ------------------------------------------------------------ 4. Quote boxes

    // The same drift as the photos in site.js, which only handles images.
    document.querySelectorAll('[data-wobble]').forEach(function (el, index) {
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        var path = document.createElementNS(NS, 'path');
        var phase = index * 2.3 + 4;
        var visible = false;
        var running = false;
        svg.setAttribute('class', 'frame-line');
        svg.setAttribute('aria-hidden', 'true');
        path.setAttribute('stroke-width', 4);
        svg.appendChild(path);
        el.appendChild(svg);
        el.classList.add('is-live');

        var draw = function (now) {
            var w = el.offsetWidth;
            var h = el.offsetHeight;
            var t = now / 1000;
            var a = still.matches ? 0 : 2;
            var d = '';
            var add = function (x, y) {
                var dx = a * (0.6 * Math.sin(1.3 * TAU * y / h + t * 0.25 + phase) + 0.4 * Math.sin(2.1 * TAU * x / w - t * 0.17 + phase * 2));
                var dy = a * (0.6 * Math.sin(1.1 * TAU * x / w + t * 0.2 + phase * 3) + 0.4 * Math.sin(1.9 * TAU * y / h - t * 0.23 + phase));
                d += (d ? 'L' : 'M') + (x + dx).toFixed(1) + ' ' + (y + dy).toFixed(1);
            };
            var i;
            for (i = 0; i < 20; i++) add(4 + (w - 8) * i / 20, 4);
            for (i = 0; i < 20; i++) add(w - 4, 4 + (h - 8) * i / 20);
            for (i = 0; i < 20; i++) add(w - 4 - (w - 8) * i / 20, h - 4);
            for (i = 0; i < 20; i++) add(4, h - 4 - (h - 8) * i / 20);
            svg.setAttribute('width', w);
            svg.setAttribute('height', h);
            path.setAttribute('d', d + 'Z');
            running = visible && !still.matches;
            if (running) requestAnimationFrame(draw);
        };
        var kick = function () {
            if (running) return;
            running = true;
            requestAnimationFrame(draw);
        };
        new IntersectionObserver(function (entries) {
            visible = entries[entries.length - 1].isIntersecting;
            if (visible) kick();
        }).observe(el);
        new ResizeObserver(kick).observe(el);
        still.addEventListener('change', kick);
    });

    // -------------------------------------------------------------- 5. Recording

    document.querySelectorAll('video[data-play-in-view]').forEach(function (video) {
        var paused = false; // true once the reader pauses it, so scrolling back does not restart it
        var ours = false;
        video.addEventListener('pause', function () { if (!ours) paused = true; ours = false; });
        video.addEventListener('play', function () { paused = false; });
        new IntersectionObserver(function (entries) {
            var visible = entries[entries.length - 1].isIntersecting;
            if (visible && !paused && !still.matches) {
                var started = video.play();
                if (started) started.catch(function () {});
            } else if (!visible && !video.paused) {
                ours = true;
                video.pause();
            }
        }, { threshold: 0.4 }).observe(video);
    });
})();
