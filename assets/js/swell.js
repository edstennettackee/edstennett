// The moving parts of one post: _posts/2026-12-28-the-swell-against-the-headland.md
// The post loads this file itself, so no other page pays for it. Styles are in assets/css/swell.css.
//
// 1. Swell: wave lines that break into little squares towards the right. The hero, and every divider.
// 2. Poll: 100 circles on wave lines, one per lawyer in every hundred.
// 3. Forest: a mixed forest, the spruce that replaced it, and what came next.
// Colours for 2 and 3 are the page's own sunburst rings, --ring-1 to --ring-8.
// 4. Recording: plays while it is on screen.
// 5. Last line: types itself out.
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
    var RING = ['#bfbf54', '#abb254', '#91a853', '#699b56', '#508676', '#3d6b7d', '#2c5685', '#1e4687'].map(function (colour, i) {
        return token('--ring-' + (i + 1), colour);
    });

    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var mix = function (a, b, t) { return a + (b - a) * t; };
    var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

    // The same three numbers always give the same value from 0 to 1, so the pieces never flicker.
    var hash = function (a, b, c) {
        var n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
        return n - Math.floor(n);
    };

    // Size a canvas to its box. Returns the size in CSS pixels.
    var fit = function (canvas) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
        return { w: w, h: h };
    };

    // Redraw a canvas every frame while it is on screen. With reduced motion, draw it once per size.
    var animate = function (canvas, draw) {
        var visible = false;
        var running = false;
        var frame = function (now) {
            var box = fit(canvas);
            if (box.w && box.h) draw(canvas.getContext('2d'), box.w, box.h, still.matches ? 0 : now / 1000);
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
        return kick;
    };

    // ------------------------------------------------------------------ 1. Swell

    // Same recipe as the site's waves in site.js: a = swing and l = wavelength, both in line thicknesses,
    // p = shift from one edge to the next, w = speed.
    var TERMS = [
        { a: 3.0, l: 104, p: 0.05, w: 0.2 },
        { a: 1.3, l: 47, p: 0.16, w: -0.29 },
        { a: 0.5, l: 23, p: 0.28, w: 0.37 }
    ];

    // o.lines, o.s (thickness), o.top, o.amp
    // o.lift   how far the lines rise towards the right
    // o.from   where the lines start to break, as a share of the width
    // o.to     where nothing is left
    // o.throw  how far the pieces fly
    // o.colour a function of the piece's wear (0 to 1) and a random number
    // o.settle how much calmer the lowest line is than the top one, 0 to 1
    // o.sink   how much less the lowest line rises than the top one, 0 to 1
    // o.even     true keeps a line the same thickness all the way along
    // o.stretch  how much longer the waves are than the site's, 1 by default
    var swell = function (ctx, w, h, t, o) {
        var s = o.s;
        var edges = o.lines * 2;

        var edgeY = function (e, x) {
            var y = 0;
            for (var i = 0; i < TERMS.length; i++) {
                var term = TERMS[i];
                y += term.a * Math.sin(TAU * x / (term.l * s * (o.stretch || 1)) + (o.even ? 0 : e * term.p) + t * term.w + (o.seed || 0) * (i + 1));
            }
            var rise = o.lift * smooth(0.3, 1, x / w) * (1 + 0.1 * Math.sin(t * 0.35));
            return o.top + e * s + y * o.amp * s * (1 - (o.settle || 0) * e / edges) - rise * (1 - (o.even ? 0 : (o.sink || 0.62) * e / edges));
        };

        // The break surges back and forth, like water on a shore.
        var surge = 0.022 * Math.sin(t * 0.5) + 0.012 * Math.sin(t * 0.83 + 1);

        for (var n = 0; n < o.lines; n++) {
            var own = n + (o.seed || 0) * 17; // so no two drawings break the same way
            var from = (o.from + surge + 0.05 * (hash(own, 3, 1) - 0.5)) * w;
            var to = o.to * w;
            var first = Math.max(-1, Math.floor(from / s));
            var solid = Math.min(w + s, first * s);
            var x, k;

            // The part still in one piece
            if (solid > 0) {
                var step = Math.max(4, s / 2);
                ctx.fillStyle = o.colour(0, 0);
                ctx.beginPath();
                ctx.moveTo(-step, edgeY(2 * n, -step));
                for (x = 0; x < solid; x += step) ctx.lineTo(x, edgeY(2 * n, x));
                ctx.lineTo(solid, edgeY(2 * n, solid));
                ctx.lineTo(solid, edgeY(2 * n + 1, solid));
                for (x = solid - step; x > -step; x -= step) ctx.lineTo(x, edgeY(2 * n + 1, x));
                ctx.lineTo(-step, edgeY(2 * n + 1, -step));
                ctx.closePath();
                ctx.fill();
            }

            // The part breaking up: little squares that thin out, split, and fly off
            for (k = first; k * s < w + 8 * s; k++) {
                var cx = (k + 0.5) * s;
                var r1 = hash(own, k, 1);
                var r2 = hash(own, k, 2);
                var r3 = hash(own, k, 3);
                var r4 = hash(own, k, 4);
                var wear = clamp((cx - from) / (to - from));
                var turn = smooth(0, 0.2, wear);
                var loose = smooth(0.22 + 0.2 * r1, 1, wear);
                var left = clamp((r4 - (wear - 0.3) * 1.35) * 5 + 0.5);
                if (left <= 0) continue;

                var y0 = edgeY(2 * n, cx);
                var y1 = edgeY(2 * n + 1, cx);
                var size = (y1 - y0) * mix(1.1, 0.84, turn) * mix(1, 0.55 + 0.5 * r2, loose) * left;
                if (size < 0.6) continue;
                var px = cx + loose * (r2 - 0.35) * o.throw * 0.7 + loose * Math.sin(t * 0.6 + r1 * TAU) * s * 0.35;
                var py = (y0 + y1) / 2 - loose * loose * (r3 * 1.15 - 0.25) * o.throw + loose * Math.cos(t * 0.5 + r2 * TAU) * s * 0.45;
                var slope = Math.atan2(edgeY(2 * n, cx + s / 2) - edgeY(2 * n, cx - s / 2), s);
                var angle = slope + turn * (r3 - 0.5) * 0.5 + loose * (r1 - 0.5) * 1.8 + loose * Math.sin(t * 0.4 + r4 * TAU) * 0.2;
                var kind = hash(own, k, 5);
                ctx.fillStyle = o.colour(wear, r1);
                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(angle);
                ctx.beginPath();
                if (kind < 0.1) {
                    // One in ten shrinks and rounds off into a small circle, well after it has come away
                    var dot = smooth(0.3, 0.6, wear);
                    size *= mix(1, 0.42, dot);
                    ctx.roundRect(-size / 2, -size / 2, size, size, size / 2 * dot);
                } else if (kind < 0.55 && loose > 0) {
                    // About half split into four smaller squares, which drift apart and shrink at their own pace
                    var apart = size * (0.25 + 0.5 * loose);
                    for (var q = 0; q < 4; q++) {
                        var part = size / 2 * mix(1, 0.35 + 0.65 * hash(own + q, k, 6), loose);
                        var qx = (q % 2 ? 1 : -1) * apart * mix(1, 0.5 + hash(own + q, k, 7), loose);
                        var qy = (q < 2 ? -1 : 1) * apart * mix(1, 0.5 + hash(own + q, k, 8), loose);
                        ctx.rect(qx - part / 2, qy - part / 2, part, part);
                    }
                } else {
                    ctx.rect(-size / 2, -size / 2, size, size);
                }
                ctx.fill();
                ctx.restore();
            }
        }
    };

    // The hero: cream lines on blue rings that get deeper to the right.
    var RINGS = ['#5b98c6', '#4685b8', '#3472a8', '#255f97', '#194c84', '#103a6f', '#0a2958', '#061a40'];

    var drawHero = function (ctx, w, h, t) {
        var cx = 0.9 * w;
        var cy = 0.6 * h;
        var i;
        ctx.fillStyle = RINGS[0];
        ctx.fillRect(0, 0, w, h);
        for (i = 1; i < RINGS.length; i++) {
            var r = (RINGS.length - i) * 0.121 * w * (1 + 0.018 * Math.sin(t * 0.45 - i * 0.55));
            ctx.fillStyle = RINGS[i];
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, TAU);
            ctx.fill();
        }
        var s = h / 37;
        swell(ctx, w, h, t, {
            lines: 16, s: s, top: h * 0.515, amp: 1.2, settle: 0.3, seed: 2.2, // enough lines to run off the bottom
            lift: h * 0.3, sink: 0.8, from: 0.4, to: 1.14, throw: h * 0.4,
            colour: function (wear, r) {
                if (wear > 0.12 && r > 0.95) return '#e3c95a';
                if (wear > 0.42 && r < 0.42) return '#9cc7e6';
                return PAPER;
            }
        });
    };

    // The thumbnail is a still of this drawing at t = 4 seconds. This is here so it can be drawn again.
    window.drawSwellHero = drawHero;

    var hero = document.querySelector('.post .article-hero');
    if (hero && !still.matches) {
        var layHero = function () {
            var canvas = document.createElement('canvas');
            canvas.className = 'swell-hero';
            canvas.setAttribute('aria-hidden', 'true');
            hero.insertAdjacentElement('afterend', canvas);
            var began = null;
            animate(canvas, function (ctx, w, h, t) {
                if (began === null) began = t;
                drawHero(ctx, w, h, t - began + 4); // starts on the same frame as the still image
                canvas.style.clipPath = hero.style.clipPath; // the photo's drifting edge, set by site.js
            });
        };
        // site.js runs after this file and puts the photo in its frame. Wait for that, then join it there.
        document.addEventListener('DOMContentLoaded', function () {
            if (hero.complete) layHero(); else hero.addEventListener('load', layHero, { once: true });
        });
    }

    // Dividers: one line each. The first is whole, and every one after it has worn away a little more.
    var rules = document.querySelectorAll('.post .prose > hr');
    rules.forEach(function (rule, index) {
        var worn = rules.length > 2 ? (index - 1) / (rules.length - 2) : 0;
        var holder = document.createElement('div');
        var canvas = document.createElement('canvas');
        holder.className = 'swell-rule';
        holder.setAttribute('role', 'separator');
        holder.appendChild(canvas);
        rule.replaceWith(holder);
        animate(canvas, function (ctx, w, h, t) {
            ctx.clearRect(0, 0, w, h);
            swell(ctx, w, h, t, {
                lines: 1, s: 4, even: true, stretch: 2.2, top: h * 0.5, amp: 1, // 4px, the same as the line round the images
                seed: index * 1.3,
                lift: h * 0.1, from: index ? mix(0.84, -0.25, worn) : 3, to: index ? mix(1.25, 0.7, worn) : 4, throw: h * 0.5,
                colour: function () { return INK; }
            });
        });
    });

    // ------------------------------------------------------------------- 2. Poll

    document.querySelectorAll('[data-poll]').forEach(function (poll) {
        var canvas = poll.querySelector('canvas');
        var number = poll.querySelector('.poll-number');
        var label = poll.querySelector('.poll-label');
        var buttons = poll.querySelectorAll('button[data-value]');
        var gone = new Float32Array(100); // 0 is on the line, 1 has come away
        var goal = 100;
        var shown = 100;
        var raf = 0;
        var last = 0;
        poll.classList.add('is-live');

        var draw = function (ctx, w, h, t) {
            var rows = w < 520 ? 10 : 5;
            var cols = 100 / rows;
            var pitch = w / cols;
            var gap = (h - pitch * 0.4) / rows;
            var step = Math.min(0.05, Math.max(0, t - last));
            last = t;
            ctx.clearRect(0, 0, w, h);

            var waveY = function (row, x) {
                return pitch * 0.2 + (row + 0.5) * gap + gap * (0.17 * Math.sin(x / w * TAU * 1.6 + t * 0.5 + row * 0.35) + 0.07 * Math.sin(x / w * TAU * 3.7 - t * 0.7 + row * 0.8));
            };

            for (var n = 0; n < 100; n++) {
                var to = n >= goal ? 1 : 0;
                if (still.matches) gone[n] = to;
                else gone[n] += (to - gone[n]) * Math.min(1, step * mix(2.5, 6, hash(n, 1, 9)));
            }

            for (var row = 0; row < rows; row++) {
                var col, i, x;

                // The line runs as far as the last circle still on it
                var end = 0;
                for (col = 0; col < cols; col++) end += 1 - gone[col * rows + row];
                end *= pitch;
                ctx.beginPath();
                for (x = 0; x <= end; x += 3) ctx.lineTo(x, waveY(row, x));
                ctx.lineWidth = pitch * 0.17;
                ctx.strokeStyle = INK;
                ctx.stroke();

                for (col = 0; col < cols; col++) {
                    i = col * rows + row; // a column at a time, so the gap opens on the right
                    var g = gone[i];
                    var size = pitch * mix(0.74, 0.2, g);
                    x = (col + 0.5) * pitch;
                    var px = x + g * (hash(i, 2, 9) - 0.4) * pitch * 0.8 + g * Math.sin(t * 0.6 + i) * 2;
                    var py = waveY(row, x) + g * (hash(i, 3, 9) - 0.55) * gap * 0.9 + g * Math.cos(t * 0.5 + i) * 2;
                    ctx.save();
                    ctx.translate(px, py);
                    ctx.rotate(g * (hash(i, 4, 9) - 0.5) * 2);
                    ctx.fillStyle = g > 0.6 ? INK : RING[Math.min(7, Math.floor(col / cols * 8))];
                    ctx.beginPath();
                    // Nearly all the pieces that come away turn into squares
                    ctx.roundRect(-size / 2, -size / 2, size, size, size / 2 * (hash(i, 5, 9) < 0.9 ? 1 - g : 1));
                    ctx.fill();
                    ctx.restore();
                }
            }
        };

        var kick = animate(canvas, draw);

        var count = function (to) {
            cancelAnimationFrame(raf);
            if (still.matches) { shown = to; number.textContent = to + '%'; return; }
            var from = shown;
            var begin = performance.now();
            var tick = function (now) {
                var p = clamp((now - begin) / 700);
                shown = Math.round(mix(from, to, 1 - Math.pow(1 - p, 3)));
                number.textContent = shown + '%';
                if (p < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
        };

        var show = function (button) {
            goal = +button.getAttribute('data-value');
            buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
            label.textContent = button.getAttribute('data-label');
            count(goal);
            kick();
        };

        buttons.forEach(function (button) {
            button.addEventListener('click', function () { show(button); });
        });

        // Start full, and wear down to the first answer when the chart comes into view.
        number.textContent = '100%';
        var seen = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            seen.disconnect();
            show(poll.querySelector('button[aria-pressed="true"]') || buttons[0]);
        }, { threshold: 0.45 });
        seen.observe(poll);
    });

    // ----------------------------------------------------------------- 3. Forest

    // Flat shapes that darken where they overlap, over a block of black lines, like _includes/shape.html.
    // The lines change with the trees: wavy, then ruled straight like a ledger, then breaking up.
    document.querySelectorAll('[data-forest]').forEach(function (forest) {
        var canvas = forest.querySelector('canvas');
        var buttons = forest.querySelectorAll('button[data-stage]');
        var CHANGE = 1.6; // seconds from the first tree to the last
        var stage = 0;
        var before = 0;
        var changed = -100;
        var i;

        // The old forest, placed by hand. x and height are shares of the box, c is a ring.
        var OLD = [
            { x: 0.05, h: 0.5, w: 0.13, c: 6, kind: 'triangle' },
            { x: 0.13, h: 0.72, w: 0.15, c: 2, kind: 'circle' },
            { x: 0.215, h: 0.42, w: 0.11, c: 7, kind: 'dome' },
            { x: 0.29, h: 0.82, w: 0.1, c: 4, kind: 'arch' },
            { x: 0.365, h: 0.56, w: 0.15, c: 1, kind: 'triangle' },
            { x: 0.44, h: 0.74, w: 0.12, c: 6, kind: 'pair', c2: 3 },
            { x: 0.53, h: 0.46, w: 0.17, c: 5, kind: 'dome' },
            { x: 0.6, h: 0.84, w: 0.13, c: 7, kind: 'triangle' },
            { x: 0.68, h: 0.62, w: 0.16, c: 2, kind: 'circle' },
            { x: 0.755, h: 0.4, w: 0.09, c: 8, kind: 'square' },
            { x: 0.82, h: 0.76, w: 0.13, c: 5, kind: 'circle' },
            { x: 0.89, h: 0.52, w: 0.15, c: 3, kind: 'triangle' },
            { x: 0.96, h: 0.66, w: 0.09, c: 7, kind: 'arch' }
        ];

        // The spruce: 13 across and two deep, all the same. The next generation stands in the same places.
        var ROWS = [];
        for (i = 0; i < 25; i++) {
            var back = i >= 13;
            ROWS.push({ x: back ? (i - 13 + 1) / 13 : (i + 0.5) / 13, back: back, r: [hash(i, 0, 5), hash(i, 1, 5), hash(i, 2, 5), hash(i, 3, 5)] });
        }

        var trunk = function (ctx, height, unit) {
            ctx.fillStyle = INK;
            ctx.fillRect(-unit / 2, -height, unit, height + unit * 3); // down into the ground, so no trunk floats
        };
        var triangle = function (ctx, width, bottom, top) {
            ctx.beginPath();
            ctx.moveTo(0, -top);
            ctx.lineTo(width / 2, -bottom);
            ctx.lineTo(-width / 2, -bottom);
            ctx.closePath();
            ctx.fill();
        };
        var disc = function (ctx, y, radius, from, to) {
            ctx.beginPath();
            ctx.arc(0, -y, radius, from, to);
            ctx.fill();
        };

        var oldTree = function (ctx, one, w, h, unit) {
            var width = one.w * w;
            var height = one.h * h;
            var radius = width / 2;
            trunk(ctx, height - radius, unit);
            ctx.fillStyle = RING[one.c - 1];
            if (one.kind === 'circle') disc(ctx, height - radius, radius, 0, TAU);
            if (one.kind === 'dome') disc(ctx, height - radius, radius, Math.PI, 0);
            if (one.kind === 'triangle') triangle(ctx, width, height * 0.22, height);
            if (one.kind === 'square') ctx.fillRect(-radius, -height, width, width);
            if (one.kind === 'arch') {
                ctx.beginPath();
                ctx.roundRect(-radius, -height, width, height * 0.72, [radius, radius, 0, 0]);
                ctx.fill();
            }
            if (one.kind === 'pair') {
                disc(ctx, height - radius, radius, 0, TAU);
                ctx.fillStyle = RING[one.c2 - 1];
                disc(ctx, height - radius * 2.2, radius, 0, TAU);
            }
        };

        var spruce = function (ctx, one, w, h, unit) {
            var height = h * (one.back ? 0.8 : 0.62);
            trunk(ctx, height * 0.3, unit);
            ctx.fillStyle = RING[one.back ? 3 : 5];
            triangle(ctx, w / 13 * 1.12, height * 0.16, height);
        };

        var sickSpruce = function (ctx, one, w, h, unit) {
            var height = h * (one.back ? 0.8 : 0.62) * mix(0.62, 0.95, one.r[0]);
            ctx.rotate((one.r[1] - 0.5) * 0.34);
            trunk(ctx, height * 0.94, unit * 0.6);
            if (one.r[2] < 0.3) return; // nothing left on it
            ctx.fillStyle = RING[one.back ? 0 : 1];
            triangle(ctx, w / 13 * mix(0.3, 0.55, one.r[3]), height * mix(0.2, 0.45, one.r[3]), height);
        };

        var STAGES = [
            { trees: OLD, tree: oldTree, amp: 0.8, from: 3, to: 4 },
            { trees: ROWS, tree: spruce, amp: 0, from: 3, to: 4 },
            { trees: ROWS, tree: sickSpruce, amp: 0.45, from: 0.12, to: 1.15 }
        ];

        var draw = function (ctx, w, h, t) {
            var since = still.matches ? 100 : performance.now() / 1000 - changed;
            var a = STAGES[before];
            var b = STAGES[stage];
            var k = smooth(0, CHANGE, since);
            var unit = Math.max(3, h * 0.018);
            var ground = h * 0.8;
            ctx.clearRect(0, 0, w, h);

            swell(ctx, w, h, t, {
                lines: 8, s: h * 0.021, top: h * 0.775, amp: mix(a.amp, b.amp, k), lift: 0,
                from: mix(Math.min(a.from, 1.3), Math.min(b.from, 1.3), k), to: mix(Math.min(a.to, 2.3), Math.min(b.to, 2.3), k), throw: h * 0.12,
                colour: function () { return INK; }
            });

            // Felled from left to right, then planted in the same order
            var plant = function (set, growing) {
                set.trees.forEach(function (one, n) {
                    var p = clamp((since - one.x * CHANGE * 0.55 - (growing ? CHANGE * 0.25 : 0)) / (CHANGE * 0.4));
                    var grow = growing ? 1 - Math.pow(1 - p, 3) : 1 - p * p;
                    if (before === stage) grow = growing ? 1 : 0;
                    if (grow < 0.01) return;
                    ctx.save();
                    ctx.translate(one.x * w, ground);
                    if (set !== STAGES[1]) ctx.rotate(Math.sin(t * 0.6 + n * 1.7) * 0.012);
                    ctx.scale(1, grow);
                    set.tree(ctx, one, w, ground * 0.98, unit);
                    ctx.restore();
                });
            };
            ctx.globalCompositeOperation = 'multiply';
            if (since < CHANGE) plant(a, false);
            plant(b, true);
            ctx.globalCompositeOperation = 'source-over';
        };

        var kick = animate(canvas, draw);

        buttons.forEach(function (button) {
            button.addEventListener('click', function () {
                var next = +button.getAttribute('data-stage');
                if (next === stage) return;
                before = stage;
                stage = next;
                changed = performance.now() / 1000;
                buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
                kick();
            });
        });
    });

    // -------------------------------------------------------------- 4. Recording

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

    // -------------------------------------------------------------- 5. Last line

    document.querySelectorAll('[data-type]').forEach(function (line) {
        if (still.matches) return;
        // The words that are still to come are there but clear, so nothing moves and screen readers get the lot.
        var text = line.textContent;
        var done = document.createElement('span');
        var rest = document.createElement('span');
        rest.className = 'type-rest';
        done.className = 'type-done';
        rest.textContent = text;
        line.textContent = '';
        line.append(done, rest);

        var seen = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            seen.disconnect();
            var n = 0;
            var next = function () {
                n++;
                done.textContent = text.slice(0, n);
                rest.textContent = text.slice(n);
                if (n < text.length) setTimeout(next, text[n - 1] === ',' ? 420 : 55 + Math.random() * 80);
            };
            setTimeout(next, 900);
        }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
        seen.observe(line);
    });
})();
