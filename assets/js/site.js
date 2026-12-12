// Small enhancements: mobile menu, video dialog, header colours and the moving waves. No dependencies.
(function () {
    'use strict';

    // Copyright year. The build sets it, and this keeps it right if the site is not rebuilt after New Year.
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = String(new Date().getFullYear());
    });

    // Mobile menu
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');

    if (toggle && nav) {
        var setOpen = function (open) {
            toggle.setAttribute('aria-expanded', String(open));
            if (open) {
                nav.setAttribute('data-open', '');
            } else {
                nav.removeAttribute('data-open');
            }
        };

        toggle.addEventListener('click', function () {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });

        nav.addEventListener('click', function (e) {
            if (e.target.closest('a')) setOpen(false);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    // Video dialog: any link with class "play-video" opens its href in a modal
    var links = document.querySelectorAll('a.play-video');

    if (links.length && typeof HTMLDialogElement === 'function') {
        var dialog = document.createElement('dialog');
        dialog.className = 'video-dialog';
        dialog.setAttribute('aria-label', 'Video');
        dialog.innerHTML =
            '<button class="close" type="button" aria-label="Close video">&times;</button>' +
            '<div class="frame"></div>';
        document.body.appendChild(dialog);

        var frame = dialog.querySelector('.frame');

        var close = function () {
            if (dialog.open) dialog.close();
        };

        dialog.querySelector('.close').addEventListener('click', close);

        // Click on the backdrop closes the dialog
        dialog.addEventListener('click', function (e) {
            if (e.target === dialog) close();
        });

        // Remove the iframe on close so the video stops playing
        dialog.addEventListener('close', function () {
            frame.innerHTML = '';
        });

        links.forEach(function (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                var url = new URL(link.href);
                url.searchParams.set('autoplay', '1');
                var iframe = document.createElement('iframe');
                iframe.src = url.toString();
                iframe.title = 'Video player';
                iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
                iframe.allowFullscreen = true;
                frame.appendChild(iframe);
                dialog.showModal();
            });
        });
    }

    // Header: clear with off-white text over the sunburst at the top of the page.
    // It turns solid paper as soon as the page scrolls.
    var header = document.querySelector('.site-header');

    if (header) {
        // The stroke along the header's bottom edge. Over a 20 second cycle the amplitude
        // runs from 0 (straight) up to STROKE_AMP at 10 seconds and back to 0. Shown only once scrolled.
        var STROKE_WIDTH = 3;   // px
        var STROKE_AMP = 3;     // px, at the waviest point
        var STROKE_LEN = 240;   // px, wavelength
        var STROKE_CYCLE = 20;  // seconds
        var STROKE_DRIFT = 12;  // px per second, sideways

        var strokeCanvas = document.createElement('canvas');
        strokeCanvas.className = 'header-stroke';
        strokeCanvas.setAttribute('aria-hidden', 'true');
        header.appendChild(strokeCanvas);

        var strokeCtx = strokeCanvas.getContext('2d');
        var strokeStill = window.matchMedia('(prefers-reduced-motion: reduce)');
        var strokeStart = 0;
        var strokeRaf = 0;
        var strokeInk = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#11110f';

        var sizeStroke = function () {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            strokeCanvas.width = Math.round(strokeCanvas.clientWidth * dpr);
            strokeCanvas.height = Math.round(strokeCanvas.clientHeight * dpr);
            strokeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        var drawStroke = function (now) {
            var w = strokeCanvas.clientWidth;
            var h = strokeCanvas.clientHeight;
            var t = (now - strokeStart) / 1000;
            var amp = strokeStill.matches ? 0 : STROKE_AMP * (1 - Math.cos(Math.PI * 2 * t / STROKE_CYCLE)) / 2;
            var shift = strokeStill.matches ? 0 : t * STROKE_DRIFT;

            strokeCtx.clearRect(0, 0, w, h);
            strokeCtx.beginPath();
            for (var x = -2; x <= w + 2; x += 4) {
                var y = h / 2 + amp * Math.sin((x - shift) / STROKE_LEN * Math.PI * 2);
                if (x === -2) { strokeCtx.moveTo(x, y); } else { strokeCtx.lineTo(x, y); }
            }
            strokeCtx.lineWidth = STROKE_WIDTH;
            strokeCtx.lineJoin = 'round';
            strokeCtx.strokeStyle = strokeInk;
            strokeCtx.stroke();
        };

        var tickStroke = function (now) {
            drawStroke(now);
            strokeRaf = requestAnimationFrame(tickStroke);
        };

        var syncHeader = function () {
            var solid = window.scrollY > 8;
            if (solid === header.classList.contains('is-solid')) { return; }
            header.classList.toggle('is-solid', solid);

            if (solid) {
                strokeStart = performance.now();
                sizeStroke();
                if (strokeStill.matches) { drawStroke(strokeStart); } else { strokeRaf = requestAnimationFrame(tickStroke); }
            } else {
                cancelAnimationFrame(strokeRaf);
            }
        };

        syncHeader();
        window.addEventListener('scroll', syncHeader, { passive: true });
        window.addEventListener('resize', function () {
            if (!header.classList.contains('is-solid')) { return; }
            sizeStroke();
            if (strokeStill.matches) { drawStroke(performance.now()); }
        });
    }

    // Waves: every [data-waves] element gets a canvas of slowly moving black lines.
    // Sizes come from CSS (.waves): --lines, --amp, --fill, --wave-ink, --wave-paper.
    var waveEls = document.querySelectorAll('[data-waves]');

    if (waveEls.length) {
        // Each line edge is a sum of three sine waves. Per term:
        // a = swing, in line thicknesses. l = wavelength, in line thicknesses.
        // p = how far the wave shifts from one edge to the next, which makes lines swell and pinch.
        // w = speed, in radians per second. Negative runs right to left.
        // Keep the sum of a * p under 1, or neighbouring lines can cross.
        var TERMS = [
            { a: 3.0, l: 104, p: 0.05, w: 0.2 },
            { a: 1.3, l: 47, p: 0.16, w: -0.29 },
            { a: 0.5, l: 23, p: 0.28, w: 0.37 }
        ];
        var SWING = 4.8; // total of a, the space kept clear above and below the lines
        var TAU = Math.PI * 2;

        var still = window.matchMedia('(prefers-reduced-motion: reduce)');
        var waves = [];
        var running = false;

        var measure = function (wave) {
            var el = wave.el;
            var css = getComputedStyle(el);
            var dpr = Math.min(window.devicePixelRatio || 1, 2);

            wave.w = el.clientWidth;
            wave.h = el.clientHeight;
            wave.lines = parseInt(css.getPropertyValue('--lines'), 10) || 4;
            wave.amp = parseFloat(css.getPropertyValue('--amp')) || 1;
            wave.fill = parseFloat(css.getPropertyValue('--fill')) === 0;
            wave.ink = css.getPropertyValue('--wave-ink').trim() || '#000';
            wave.paper = css.getPropertyValue('--wave-paper').trim() || '#fff';
            wave.base = css.getPropertyValue('--wave-base').trim() || wave.paper;

            // Edges: two per line, plus the top of the paper when the wave is filled
            wave.edges = wave.lines * 2 + (wave.fill ? 1 : 0);
            wave.s = wave.h / (wave.edges - 1 + 2 * SWING * wave.amp);

            wave.canvas.width = Math.round(wave.w * dpr);
            wave.canvas.height = Math.round(wave.h * dpr);
            wave.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        var draw = function (wave, t) {
            var ctx = wave.ctx;
            var s = wave.s;
            if (!wave.w || !wave.h || !s) return;

            var step = Math.max(4, s / 2);
            var cols = Math.ceil(wave.w / step) + 2;
            var top = SWING * wave.amp * s;
            var e, c, i;

            // Reuse the same arrays every frame. Rebuild them only when the size changes.
            if (!wave.ys || wave.ys.length !== wave.edges || wave.ys[0].length !== cols) {
                wave.ys = [];
                for (e = 0; e < wave.edges; e++) wave.ys.push(new Float32Array(cols));
            }
            var ys = wave.ys;

            for (e = 0; e < wave.edges; e++) {
                var row = ys[e];
                for (c = 0; c < cols; c++) {
                    var x = (c - 1) * step;
                    var y = 0;
                    for (i = 0; i < TERMS.length; i++) {
                        var term = TERMS[i];
                        y += term.a * Math.sin(TAU * x / (term.l * s) + e * term.p + t * term.w + wave.seed * (i + 1));
                    }
                    row[c] = top + e * s + y * wave.amp * s;
                }
            }

            var trace = function (row, forward) {
                for (var n = 0; n < cols; n++) {
                    var k = forward ? n : cols - 1 - n;
                    ctx.lineTo((k - 1) * step, row[k]);
                }
            };

            ctx.clearRect(0, 0, wave.w, wave.h);

            var first = 0;
            if (wave.fill) {
                // Paper from the top edge down, covering the sunburst behind
                ctx.beginPath();
                ctx.moveTo(-step, wave.h + 1);
                trace(ys[0], true);
                ctx.lineTo(wave.w + step, wave.h + 1);
                ctx.closePath();
                ctx.fillStyle = wave.paper;
                ctx.fill();

                // Solid base under the lowest line, which can differ from the paper (black above the footer)
                ctx.beginPath();
                ctx.moveTo(-step, wave.h + 1);
                trace(ys[wave.edges - 1], true);
                ctx.lineTo(wave.w + step, wave.h + 1);
                ctx.closePath();
                ctx.fillStyle = wave.base;
                ctx.fill();
                first = 1;
            }

            ctx.fillStyle = wave.ink;
            for (e = first; e + 1 < wave.edges; e += 2) {
                ctx.beginPath();
                ctx.moveTo(-step, ys[e][0]);
                trace(ys[e], true);
                trace(ys[e + 1], false);
                ctx.closePath();
                ctx.fill();
            }
        };

        var paint = function (now) {
            var any = false;
            for (var i = 0; i < waves.length; i++) {
                if (waves[i].visible) {
                    draw(waves[i], now / 1000);
                    any = true;
                }
            }
            running = any && !still.matches;
            if (running) requestAnimationFrame(paint);
        };

        var kick = function () {
            if (!running) {
                running = true;
                requestAnimationFrame(paint);
            }
        };

        var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                entry.target.wave.visible = entry.isIntersecting;
            });
            kick();
        }, { rootMargin: '100px 0px' }) : null;

        var sized = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
            entries.forEach(function (entry) {
                measure(entry.target.wave);
                draw(entry.target.wave, performance.now() / 1000);
            });
        }) : null;

        waveEls.forEach(function (el, index) {
            var canvas = document.createElement('canvas');
            el.appendChild(canvas);
            var wave = {
                el: el,
                canvas: canvas,
                ctx: canvas.getContext('2d'),
                seed: index * 1.7,
                visible: !seen
            };
            el.wave = wave;
            waves.push(wave);
            measure(wave);
            draw(wave, performance.now() / 1000);
            if (seen) seen.observe(el);
            if (sized) sized.observe(el);
        });

        still.addEventListener('change', kick);
        kick();
    }

    // Shapes: the black lines in each [data-shape] graphic go from straight to wavy and back.
    // The markup has them straight, so that is what shows without this script or with reduced motion.
    var shapeEls = document.querySelectorAll('[data-shape]');

    if (shapeEls.length && 'IntersectionObserver' in window) {
        var CYCLE = 12;      // seconds from straight, to wavy, to straight again
        var SWELL = 7;       // how far a line bends at its waviest, in viewBox units
        var LENGTH = 170;    // wavelength, in viewBox units
        var DRIFT = 0.8;     // how fast the wave travels along the line, in radians per second
        var SHIFT = 0.5;     // how far each line lags the one before it, in radians
        var STEP = 6;

        var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
        var shapes = [];
        var moving = false;

        shapeEls.forEach(function (svg, index) {
            var lines = [];
            svg.querySelectorAll('.lines path').forEach(function (path) {
                var m = /M\s*([\d.]+)[\s,]+([\d.]+)\s*H\s*([\d.]+)/.exec(path.getAttribute('d'));
                if (m) lines.push({ path: path, x1: +m[1], y: +m[2], x2: +m[3], straight: path.getAttribute('d') });
            });
            if (lines.length) shapes.push({ el: svg, lines: lines, offset: index * 4.3, visible: false });
        });

        var bend = function (shape, t) {
            var swell = SWELL * Math.pow(Math.sin(Math.PI * (t + shape.offset) / CYCLE), 2);
            shape.lines.forEach(function (line, n) {
                if (swell < 0.05) {
                    line.path.setAttribute('d', line.straight);
                    return;
                }
                var d = '';
                for (var x = line.x1; x < line.x2 + STEP; x += STEP) {
                    var px = Math.min(x, line.x2);
                    var py = line.y + swell * Math.sin(Math.PI * 2 * px / LENGTH + t * DRIFT + n * SHIFT);
                    d += (d ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
                }
                line.path.setAttribute('d', d);
            });
        };

        var settle = function () {
            shapes.forEach(function (shape) {
                shape.lines.forEach(function (line) {
                    line.path.setAttribute('d', line.straight);
                });
            });
        };

        var tick = function (now) {
            var any = false;
            if (!calm.matches) {
                shapes.forEach(function (shape) {
                    if (shape.visible) {
                        bend(shape, now / 1000);
                        any = true;
                    }
                });
            }
            moving = any;
            if (moving) requestAnimationFrame(tick);
        };

        var nudge = function () {
            if (calm.matches) {
                settle();
            } else if (!moving) {
                moving = true;
                requestAnimationFrame(tick);
            }
        };

        var watching = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                shapes.forEach(function (shape) {
                    if (shape.el === entry.target) shape.visible = entry.isIntersecting;
                });
            });
            nudge();
        });

        shapes.forEach(function (shape) {
            watching.observe(shape.el);
        });

        calm.addEventListener('change', nudge);
    }

    // Portrait frame: the line around the [data-frame] photo goes from a square to a loose shape and back.
    // The markup has it square, so that is what shows without this script or with reduced motion.
    // The cream fill and the photo's clip follow the line.
    var frameEls = document.querySelectorAll('[data-frame]');

    if (frameEls.length && 'IntersectionObserver' in window) {
        var FRAME_CYCLE = 28;   // seconds from square, to loose, to square again
        var FRAME_POINTS = 240; // points around each line. A multiple of 8 keeps the corners.
        var ROUND = 0.2;        // how far the corners round off at the loosest, 0 to 1
        var LAG = 0.2;          // how far each line trails the one outside it, in radians
        // Per term: a = bulge in viewBox units, n = bumps around the line, w = speed in radians per second.
        var BULGES = [
            { a: 6, n: 2, w: 0.15 },
            { a: 4, n: 3, w: -0.2 },
            { a: 2, n: 5, w: 0.3 }
        ];

        var still2 = window.matchMedia('(prefers-reduced-motion: reduce)');
        var frames = [];
        var framing = false;

        frameEls.forEach(function (svg, index) {
            var lines = [];
            svg.querySelectorAll('[data-frame-line]').forEach(function (path) {
                lines.push({ path: path, half: +path.getAttribute('data-frame-line'), square: path.getAttribute('d') });
            });
            if (!lines.length) return;
            var fill = svg.querySelector('[data-frame-fill]');
            var clip = svg.querySelector('[data-frame-clip]');
            frames.push({
                el: svg, lines: lines, fill: fill, clip: clip,
                fillSquare: fill && fill.getAttribute('d'),
                clipSquare: clip && clip.getAttribute('d'),
                offset: index * 5, visible: false
            });
        });

        var outline = function (half, k, t, lag) {
            var d = '';
            for (var i = 0; i < FRAME_POINTS; i++) {
                var angle = Math.PI * 2 * i / FRAME_POINTS - Math.PI * 3 / 4;
                var c = Math.cos(angle);
                var s = Math.sin(angle);
                var square = half / Math.max(Math.abs(c), Math.abs(s));
                var r = square + (half - square) * ROUND * k;
                for (var j = 0; j < BULGES.length; j++) {
                    var term = BULGES[j];
                    r += k * term.a * Math.sin(term.n * angle + t * term.w + lag * (j + 1));
                }
                d += (i ? 'L' : 'M') + (200 + r * c).toFixed(1) + ' ' + (200 + r * s).toFixed(1);
            }
            return d + 'Z';
        };

        var reshape = function (frame, t) {
            var k = Math.pow(Math.sin(Math.PI * (t + frame.offset) / FRAME_CYCLE), 2);
            if (k < 0.002) {
                frame.lines.forEach(function (line) { line.path.setAttribute('d', line.square); });
                if (frame.fill) frame.fill.setAttribute('d', frame.fillSquare);
                if (frame.clip) frame.clip.setAttribute('d', frame.clipSquare);
                return;
            }
            frame.lines.forEach(function (line, n) {
                line.path.setAttribute('d', outline(line.half, k, t, n * LAG));
            });
            var outer = frame.lines[0];
            var inner = frame.lines[frame.lines.length - 1];
            if (frame.fill) frame.fill.setAttribute('d', outline(outer.half, k, t, 0));
            if (frame.clip) frame.clip.setAttribute('d', outline(inner.half, k, t, (frame.lines.length - 1) * LAG));
        };

        var flatten = function () {
            frames.forEach(function (frame) { reshape(frame, -frame.offset); });
        };

        var turnFrames = function (now) {
            var any = false;
            if (!still2.matches) {
                frames.forEach(function (frame) {
                    if (frame.visible) {
                        reshape(frame, now / 1000);
                        any = true;
                    }
                });
            }
            framing = any;
            if (framing) requestAnimationFrame(turnFrames);
        };

        var startFrames = function () {
            if (still2.matches) {
                flatten();
            } else if (!framing) {
                framing = true;
                requestAnimationFrame(turnFrames);
            }
        };

        var frameSeen = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                frames.forEach(function (frame) {
                    if (frame.el === entry.target) frame.visible = entry.isIntersecting;
                });
            });
            startFrames();
        });

        frames.forEach(function (frame) { frameSeen.observe(frame.el); });
        still2.addEventListener('change', startFrames);
    }

    // Post images, and the Mia screenshots: each image gets a black line and a square that drifts a few pixels.
    // Without this script, or without ResizeObserver, the CSS border stays. With reduced motion the square holds still.
    var picEls = document.querySelectorAll('.post .prose img, .post .article-hero, .post .article-meta img, .post .author-bio img, .shots .panel-art img');

    if (picEls.length && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
        var PIC_LINE = 4;     // line width in px
        var PIC_LINE_HERO = 2; // matches the border on the blog cards
        var PIC_DRIFT = 0.004; // how far the edges move, as a share of the shorter side
        var PIC_MIN = 1;      // smallest and largest drift in px
        var PIC_MAX = 2;
        var PIC_STEPS = 20;   // points along each edge
        var SVG_NS = 'http://www.w3.org/2000/svg';

        var stillPics = window.matchMedia('(prefers-reduced-motion: reduce)');
        var pics = [];
        var drifting = false;

        picEls.forEach(function (img, index) {
            if (img.closest('.frame')) return;
            var wrap = document.createElement('span');
            wrap.className = 'frame' +
                (img.classList.contains('article-hero') ? ' frame--hero' : '') +
                (img.classList.contains('larger-image') ? ' frame--wide' : '') +
                (img.closest('.article-meta, .author-bio') ? ' frame--avatar' : '');
            var svg = document.createElementNS(SVG_NS, 'svg');
            var path = document.createElementNS(SVG_NS, 'path');
            svg.setAttribute('class', 'frame-line');
            svg.setAttribute('aria-hidden', 'true');
            svg.appendChild(path);
            img.parentNode.insertBefore(wrap, img);
            wrap.appendChild(img);
            wrap.appendChild(svg);
            // An image can set its own line width and drift in data-line and data-drift.
            var line = +img.getAttribute('data-line') || (img.classList.contains('article-hero') ? PIC_LINE_HERO : PIC_LINE);
            var drift = +img.getAttribute('data-drift') || PIC_DRIFT;
            path.setAttribute('stroke-width', line);
            pics.push({ wrap: wrap, img: img, svg: svg, path: path, line: line, drift: drift, w: 0, h: 0, phase: index * 2.3 + 1, visible: false });

            // Wide landscape images stick out past the text on large screens (.frame--out).
            // Portrait and small images stay in the column. Pairs are widened as a pair.
            var widen = function () {
                if (img.closest('.img-pair')) return;
                var big = img.naturalWidth >= 800 && img.naturalWidth / img.naturalHeight >= 1.2;
                wrap.classList.toggle('frame--out', big);
            };
            if (img.complete) widen(); else img.addEventListener('load', widen);
        });

        var driftOf = function (pic) {
            return Math.min(PIC_MAX, Math.max(PIC_MIN, Math.min(pic.w, pic.h) * pic.drift));
        };

        var drawPic = function (pic, t) {
            if (!pic.w || !pic.h) return;
            var max = driftOf(pic);
            var a = stillPics.matches ? 0 : max;
            var inset = max + pic.line / 2;
            var left = inset;
            var top = inset;
            var width = pic.w - 2 * inset;
            var height = pic.h - 2 * inset;
            var p = pic.phase;
            var PI2 = Math.PI * 2;
            var pts = [];
            var add = function (x, y) {
                var dx = a * (0.6 * Math.sin(1.3 * PI2 * y / pic.h + t * 0.25 + p) + 0.4 * Math.sin(2.1 * PI2 * x / pic.w - t * 0.17 + p * 2));
                var dy = a * (0.6 * Math.sin(1.1 * PI2 * x / pic.w + t * 0.2 + p * 3) + 0.4 * Math.sin(1.9 * PI2 * y / pic.h - t * 0.23 + p));
                pts.push([x + dx, y + dy]);
            };
            for (var i = 0; i < PIC_STEPS; i++) add(left + width * i / PIC_STEPS, top);
            for (i = 0; i < PIC_STEPS; i++) add(left + width, top + height * i / PIC_STEPS);
            for (i = 0; i < PIC_STEPS; i++) add(left + width * (1 - i / PIC_STEPS), top + height);
            for (i = 0; i < PIC_STEPS; i++) add(left, top + height * (1 - i / PIC_STEPS));

            var d = '';
            var clip = '';
            pts.forEach(function (pt, n) {
                var x = pt[0].toFixed(1);
                var y = pt[1].toFixed(1);
                d += (n ? 'L' : 'M') + x + ' ' + y;
                clip += (n ? ',' : '') + x + 'px ' + y + 'px';
            });
            pic.path.setAttribute('d', d + 'Z');
            pic.img.style.clipPath = 'polygon(' + clip + ')';
        };

        var sizePic = function (pic) {
            pic.w = pic.wrap.clientWidth;
            pic.h = pic.wrap.clientHeight;
            pic.svg.setAttribute('width', pic.w);
            pic.svg.setAttribute('height', pic.h);
            pic.svg.setAttribute('viewBox', '0 0 ' + pic.w + ' ' + pic.h);
        };

        var turnPics = function (now) {
            var any = false;
            if (!stillPics.matches) {
                pics.forEach(function (pic) {
                    if (pic.visible) {
                        drawPic(pic, now / 1000);
                        any = true;
                    }
                });
            }
            drifting = any;
            if (drifting) requestAnimationFrame(turnPics);
        };

        var startPics = function () {
            var now = performance.now() / 1000;
            pics.forEach(function (pic) { drawPic(pic, now); });
            if (!stillPics.matches && !drifting) {
                drifting = true;
                requestAnimationFrame(turnPics);
            }
        };

        var picSeen = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                pics.forEach(function (pic) {
                    if (pic.wrap === entry.target) pic.visible = entry.isIntersecting;
                });
            });
            startPics();
        });

        var picSized = new ResizeObserver(function (entries) {
            entries.forEach(function (entry) {
                pics.forEach(function (pic) {
                    if (pic.wrap === entry.target) {
                        sizePic(pic);
                        drawPic(pic, performance.now() / 1000);
                    }
                });
            });
        });

        pics.forEach(function (pic) {
            sizePic(pic);
            picSeen.observe(pic.wrap);
            picSized.observe(pic.wrap);
        });
        stillPics.addEventListener('change', startPics);
    }

    // Rings: the circles around the showreel's play button ripple like the hero's waves.
    // Each [data-ring] path starts as a circle of that radius. With reduced motion they are drawn once and held.
    var ringSvgs = document.querySelectorAll('[data-rings]');

    if (ringSvgs.length && 'IntersectionObserver' in window) {
        // Per term: a = swing in viewBox units, n = bumps around the ring,
        // p = lag from one ring to the next, w = speed in radians per second.
        var RIPPLES = [
            { a: 9, n: 3, p: 0.5, w: 0.3 },
            { a: 5, n: 5, p: 0.9, w: -0.42 }
        ];
        var POINTS = 120;

        var quiet = window.matchMedia('(prefers-reduced-motion: reduce)');
        var groups = [];
        var rippling = false;

        ringSvgs.forEach(function (svg) {
            var box = svg.viewBox.baseVal;
            var rings = [];
            svg.querySelectorAll('[data-ring]').forEach(function (path) {
                rings.push({ path: path, r: +path.getAttribute('data-ring') });
            });
            if (rings.length) groups.push({ el: svg, rings: rings, cx: box.x + box.width / 2, cy: box.y + box.height / 2, visible: false });
        });

        var ripple = function (group, t) {
            group.rings.forEach(function (ring, k) {
                var d = '';
                for (var i = 0; i < POINTS; i++) {
                    var angle = Math.PI * 2 * i / POINTS;
                    var r = ring.r;
                    for (var j = 0; j < RIPPLES.length; j++) {
                        var term = RIPPLES[j];
                        r += term.a * Math.sin(term.n * angle + k * term.p + t * term.w);
                    }
                    d += (i ? 'L' : 'M') + (group.cx + r * Math.cos(angle)).toFixed(1) + ' ' + (group.cy + r * Math.sin(angle)).toFixed(1);
                }
                ring.path.setAttribute('d', d + 'Z');
            });
        };

        var turn = function (now) {
            var any = false;
            groups.forEach(function (group) {
                if (group.visible) {
                    ripple(group, now / 1000);
                    any = true;
                }
            });
            rippling = any && !quiet.matches;
            if (rippling) requestAnimationFrame(turn);
        };

        var start = function () {
            if (!rippling) {
                rippling = true;
                requestAnimationFrame(turn);
            }
        };

        var inView = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                groups.forEach(function (group) {
                    if (group.el === entry.target) group.visible = entry.isIntersecting;
                });
            });
            start();
        });

        groups.forEach(function (group) {
            inView.observe(group.el);
        });

        quiet.addEventListener('change', start);
    }

    // Follow card: hover a [data-follow] word and the card with that id trails the cursor.
    // Keyboard focus and touch pin the card under the word instead.
    // The card's shape, with its thick black border, bends a little. With reduced motion it stays square.
    var followTriggers = document.querySelectorAll('[data-follow]');

    followTriggers.forEach(function (trigger) {
        var card = document.getElementById(trigger.getAttribute('data-follow'));
        var svg = card && card.querySelector('.follow-card-shape');
        if (!svg) return;

        var fillPath = svg.querySelector('[data-card-fill]');
        var edge = parseFloat(getComputedStyle(card).getPropertyValue('--edge')) || 12;
        var CORNER_STEP = 8;  // px between points along an edge
        // Per term: a = bulge in px, n = bumps around the card, w = speed in radians per second.
        var WOBBLE = [
            { a: 2.2, n: 2, w: 0.7 },
            { a: 1.4, n: 3, w: -0.9 },
            { a: 0.8, n: 5, w: 1.3 }
        ];
        var EASE = 0.22;      // how far the card moves toward the cursor each frame
        var OFFSET_X = 18;    // card sits down and to the right of the cursor
        var OFFSET_Y = 22;

        var calmCard = window.matchMedia('(prefers-reduced-motion: reduce)');
        var width = 0;
        var height = 0;
        var x = 0;
        var y = 0;
        var goalX = 0;
        var goalY = 0;
        var shown = false;
        var running = false;

        // Points around a rectangle with half sizes a and b. Each moves along the outward normal.
        var outline = function (a, b, lag, t) {
            var perimeter = 4 * (a + b);
            var corners = [[-a, -b], [a, -b], [a, b], [-a, b]];
            var d = '';
            var run = 0;
            for (var side = 0; side < 4; side++) {
                var from = corners[side];
                var to = corners[(side + 1) % 4];
                var len = Math.hypot(to[0] - from[0], to[1] - from[1]);
                var steps = Math.max(1, Math.ceil(len / CORNER_STEP));
                for (var i = 0; i < steps; i++) {
                    var f = i / steps;
                    var px = from[0] + (to[0] - from[0]) * f;
                    var py = from[1] + (to[1] - from[1]) * f;
                    var push = 0;
                    if (!calmCard.matches) {
                        var u = (run + len * f) / perimeter;
                        for (var j = 0; j < WOBBLE.length; j++) {
                            push += WOBBLE[j].a * Math.sin(Math.PI * 2 * WOBBLE[j].n * u + t * WOBBLE[j].w + lag * (j + 1));
                        }
                    }
                    var nx = Math.pow(px / a, 3) / a;
                    var ny = Math.pow(py / b, 3) / b;
                    var norm = Math.hypot(nx, ny) || 1;
                    d += (d ? 'L' : 'M') + (width / 2 + edge + px + push * nx / norm).toFixed(1) + ' ' + (height / 2 + edge + py + push * ny / norm).toFixed(1);
                }
                run += len;
            }
            return d + 'Z';
        };

        var shape = function (t) {
            if (!width || !height) return;
            svg.setAttribute('viewBox', '0 0 ' + (width + 2 * edge) + ' ' + (height + 2 * edge));
            fillPath.setAttribute('d', outline(width / 2, height / 2, 0, t));
        };

        var measureCard = function () {
            width = card.offsetWidth;
            height = card.offsetHeight;
            shape(performance.now() / 1000);
        };

        var place = function () {
            card.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        };

        var frame = function (now) {
            if (!shown) {
                running = false;
                return;
            }
            if (calmCard.matches) {
                x = goalX;
                y = goalY;
            } else {
                x += (goalX - x) * EASE;
                y += (goalY - y) * EASE;
            }
            place();
            shape(now / 1000);
            requestAnimationFrame(frame);
        };

        // Keep the card on screen: flip to the other side of the cursor near an edge
        var aim = function (px, py) {
            var gx = px + OFFSET_X;
            var gy = py + OFFSET_Y;
            if (gx + width + edge > window.innerWidth) gx = px - OFFSET_X - width;
            if (gy + height + edge > window.innerHeight) gy = py - OFFSET_Y - height;
            goalX = Math.max(edge, gx);
            goalY = Math.max(edge, gy);
        };

        var show = function (px, py) {
            measureCard();
            aim(px, py);
            if (!shown) {
                x = goalX;
                y = goalY;
                place();
            }
            shown = true;
            card.classList.add('is-visible');
            trigger.setAttribute('aria-expanded', 'true');
            if (!running) {
                running = true;
                requestAnimationFrame(frame);
            }
        };

        var hide = function () {
            shown = false;
            card.classList.remove('is-visible');
            trigger.removeAttribute('aria-expanded');
        };

        var pin = function () {
            var box = trigger.getBoundingClientRect();
            show(box.left, box.bottom - OFFSET_Y + 8);
        };

        trigger.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'touch') show(e.clientX, e.clientY);
        });
        trigger.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            if (shown) aim(e.clientX, e.clientY);
        });
        trigger.addEventListener('pointerleave', function (e) {
            if (e.pointerType !== 'touch' && !trigger.matches(':focus-visible')) hide();
        });
        trigger.addEventListener('focus', function () {
            if (!trigger.matches(':hover')) pin();
        });
        trigger.addEventListener('blur', hide);
        trigger.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') hide();
        });
        window.addEventListener('scroll', function () {
            if (shown && document.activeElement === trigger && !trigger.matches(':hover')) pin();
        }, { passive: true });

        if ('ResizeObserver' in window) {
            new ResizeObserver(function () {
                if (shown) measureCard();
            }).observe(card);
        }
    });

    // Wave demo: sliders in a post that change the demo's lines, swing and colour.
    // They set CSS variables on the stage. The waves redraw themselves when their height changes.
    document.querySelectorAll('[data-wave-demo]').forEach(function (demo) {
        var stage = demo.querySelector('.wave-demo-stage');
        if (!stage) return;

        demo.querySelectorAll('input[data-wave-var]').forEach(function (input) {
            input.addEventListener('input', function () {
                stage.style.setProperty(input.getAttribute('data-wave-var'), input.value);
            });
        });

        // The colour slider turns the hue of the accent, and the sunburst is built from it (.has-accent).
        var hue = demo.querySelector('input[data-wave-hue]');
        if (hue) {
            hue.addEventListener('input', function () {
                stage.classList.add('has-accent');
                stage.style.setProperty('--accent', 'oklch(0.58 0.075 ' + hue.value + ')');
            });
        }
    });
})();
