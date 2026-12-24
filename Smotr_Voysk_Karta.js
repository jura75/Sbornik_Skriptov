/**
 * Overwatch by Shinko to Kuma
 * Русская версия + подсчёт по количеству юнитов (цель: 20 000 юнитов)
 */

// Переход на страницу карты, если скрипт запущен с другого экрана
if (window.location.href.indexOf('screen=map') < 0) {
    window.location.assign(game_data.link_base_pure + "map");
}

/**
 * jscolor - JavaScript Color Picker
 *
 * @link    http://jscolor.com
 * @license For open source use: GPLv3
 * @author  Jan Odvarko - East Desire
 * @version 2.5.2
 */
(function (global, factory) {

    'use strict';

    if (typeof module === 'object' && typeof module.exports === 'object') {
        module.exports = global.document ?
            factory(global) :
            function (win) {
                if (!win.document) {
                    throw new Error('jscolor needs a window with document');
                }
                return factory(win);
            };
        return;
    }

    factory(global);

})(typeof window !== 'undefined' ? window : this, function (window) {

    'use strict';

    var jscolor = (function () {
        var jsc = {
            initialized: false,
            instances: [],
            readyQueue: [],
            register: function () {
                if (typeof window !== 'undefined' && window.document) {
                    if (window.document.readyState !== 'loading') {
                        jsc.pub.init();
                    } else {
                        window.document.addEventListener('DOMContentLoaded', jsc.pub.init, false);
                    }
                }
            },
            installBySelector: function (selector, rootNode) {
                rootNode = rootNode ? jsc.node(rootNode) : window.document;
                if (!rootNode) throw new Error('Missing root node');
                var elms = rootNode.querySelectorAll(selector);
                var matchClass = new RegExp('(^|\\s)(' + jsc.pub.lookupClass + ')(\\s*(\\{[^}]*\\})|\\s|$)', 'i');
                for (var i = 0; i < elms.length; i += 1) {
                    if (elms[i].jscolor && elms[i].jscolor instanceof jsc.pub) continue;
                    if (elms[i].type !== undefined && elms[i].type.toLowerCase() == 'color' && jsc.isColorAttrSupported) continue;
                    var dataOpts, m;
                    if ((dataOpts = jsc.getDataAttr(elms[i], 'jscolor')) !== null || (elms[i].className && (m = elms[i].className.match(matchClass)))) {
                        var targetElm = elms[i];
                        var optsStr = dataOpts !== null ? dataOpts : (m && m[4] ? m[4] : '');
                        var opts = null;
                        if (optsStr.trim()) {
                            try { opts = jsc.parseOptionsStr(optsStr); } catch (e) { console.warn(e + '\n' + optsStr); }
                        }
                        try { new jsc.pub(targetElm, opts); } catch (e) { console.warn(e); }
                    }
                }
            },
            parseOptionsStr: function (str) {
                try { return JSON.parse(str); } catch (eParse) {
                    if (!jsc.pub.looseJSON) throw new Error('Could not parse jscolor options as JSON: ' + eParse);
                    try { return (new Function('var opts = (' + str + '); return typeof opts === "object" ? opts : {};'))(); }
                    catch (eEval) { throw new Error('Could not evaluate jscolor options: ' + eEval); }
                }
            },
            getInstances: function () {
                var inst = [];
                for (var i = 0; i < jsc.instances.length; i += 1) {
                    if (jsc.instances[i] && jsc.instances[i].targetElement) inst.push(jsc.instances[i]);
                }
                return inst;
            },
            createEl: function (tagName) {
                var el = window.document.createElement(tagName);
                jsc.setData(el, 'gui', true);
                return el;
            },
            node: function (nodeOrSelector) {
                if (!nodeOrSelector) return null;
                if (typeof nodeOrSelector === 'string') {
                    try { return window.document.querySelector(nodeOrSelector); } catch (e) { return null; }
                }
                return jsc.isNode(nodeOrSelector) ? nodeOrSelector : null;
            },
            isNode: function (val) {
                if (typeof Node === 'object') return val instanceof Node;
                return val && typeof val === 'object' && typeof val.nodeType === 'number' && typeof val.nodeName === 'string';
            },
            nodeName: function (node) { return node && node.nodeName ? node.nodeName.toLowerCase() : false; },
            removeChildren: function (node) { while (node.firstChild) node.removeChild(node.firstChild); },
            isTextInput: function (el) { return el && jsc.nodeName(el) === 'input' && el.type.toLowerCase() === 'text'; },
            isButton: function (el) {
                if (!el) return false;
                var n = jsc.nodeName(el);
                return n === 'button' || (n === 'input' && ['button', 'submit', 'reset'].indexOf(el.type.toLowerCase()) > -1);
            },
            isButtonEmpty: function (el) {
                switch (jsc.nodeName(el)) {
                    case 'input': return (!el.value || el.value.trim() === '');
                    case 'button': return (el.textContent.trim() === '');
                }
                return null;
            },
            isPassiveEventSupported: (function () {
                var supported = false;
                try {
                    var opts = Object.defineProperty({}, 'passive', { get: function () { supported = true; } });
                    window.addEventListener('testPassive', null, opts);
                    window.removeEventListener('testPassive', null, opts);
                } catch (e) {}
                return supported;
            })(),
            isColorAttrSupported: (function () {
                var elm = window.document.createElement('input');
                if (elm.setAttribute) { elm.setAttribute('type', 'color'); if (elm.type.toLowerCase() == 'color') return true; }
                return false;
            })(),
            dataProp: '_data_jscolor',
            setData: function () {
                var obj = arguments[0];
                if (arguments.length === 3) {
                    var data = obj.hasOwnProperty(jsc.dataProp) ? obj[jsc.dataProp] : (obj[jsc.dataProp] = {});
                    data[arguments[1]] = arguments[2];
                    return true;
                } else if (arguments.length === 2 && typeof arguments[1] === 'object') {
                    var data = obj.hasOwnProperty(jsc.dataProp) ? obj[jsc.dataProp] : (obj[jsc.dataProp] = {});
                    for (var prop in arguments[1]) if (arguments[1].hasOwnProperty(prop)) data[prop] = arguments[1][prop];
                    return true;
                }
                throw new Error('Invalid arguments');
            },
            removeData: function () {
                var obj = arguments[0];
                if (!obj.hasOwnProperty(jsc.dataProp)) return true;
                for (var i = 1; i < arguments.length; i += 1) delete obj[jsc.dataProp][arguments[i]];
                return true;
            },
            getData: function (obj, prop, setDefault) {
                if (!obj.hasOwnProperty(jsc.dataProp)) {
                    if (setDefault !== undefined) obj[jsc.dataProp] = {};
                    else return undefined;
                }
                var data = obj[jsc.dataProp];
                if (!data.hasOwnProperty(prop) && setDefault !== undefined) data[prop] = setDefault;
                return data[prop];
            },
            getDataAttr: function (el, name) { return el.getAttribute('data-' + name); },
            setDataAttr: function (el, name, value) { el.setAttribute('data-' + name, value); },
            _attachedGroupEvents: {},
            attachGroupEvent: function (groupName, el, evnt, func) {
                if (!jsc._attachedGroupEvents.hasOwnProperty(groupName)) jsc._attachedGroupEvents[groupName] = [];
                jsc._attachedGroupEvents[groupName].push([el, evnt, func]);
                el.addEventListener(evnt, func, false);
            },
            detachGroupEvents: function (groupName) {
                if (jsc._attachedGroupEvents.hasOwnProperty(groupName)) {
                    for (var i = 0; i < jsc._attachedGroupEvents[groupName].length; i += 1) {
                        var evt = jsc._attachedGroupEvents[groupName][i];
                        evt[0].removeEventListener(evt[1], evt[2], false);
                    }
                    delete jsc._attachedGroupEvents[groupName];
                }
            },
            preventDefault: function (e) { if (e.preventDefault) e.preventDefault(); e.returnValue = false; },
            triggerEvent: function (el, eventName, bubbles, cancelable) {
                if (!el) return;
                var ev = typeof Event === 'function' ? new Event(eventName, { bubbles: bubbles, cancelable: cancelable }) : null;
                if (!ev) return false;
                jsc.setData(ev, 'internal', true);
                el.dispatchEvent(ev);
                return true;
            },
            triggerInputEvent: function (el, eventName, bubbles, cancelable) {
                if (el && jsc.isTextInput(el)) jsc.triggerEvent(el, eventName, bubbles, cancelable);
            },
            eventKey: function (ev) {
                var keys = { 9: 'Tab', 13: 'Enter', 27: 'Escape' };
                if (typeof ev.code === 'string') return ev.code;
                if (ev.keyCode !== undefined && keys.hasOwnProperty(ev.keyCode)) return keys[ev.keyCode];
                return null;
            },
            strList: function (str) { return !str ? [] : str.replace(/^\s+|\s+$/g, '').split(/\s+/); },
            hasClass: function (elm, className) {
                if (!className) return false;
                if (elm.classList !== undefined) return elm.classList.contains(className);
                return -1 != (' ' + elm.className.replace(/\s+/g, ' ') + ' ').indexOf(' ' + className + ' ');
            },
            addClass: function (elm, className) {
                var classNames = jsc.strList(className);
                for (var i = 0; i < classNames.length; i += 1) {
                    if (elm.classList !== undefined) elm.classList.add(classNames[i]);
                    else if (!jsc.hasClass(elm, classNames[i])) elm.className += (elm.className ? ' ' : '') + classNames[i];
                }
            },
            removeClass: function (elm, className) {
                var classNames = jsc.strList(className);
                for (var i = 0; i < classNames.length; i += 1) {
                    if (elm.classList !== undefined) elm.classList.remove(classNames[i]);
                }
            },
            getCompStyle: function (elm) { return window.getComputedStyle ? window.getComputedStyle(elm) : (elm.currentStyle || {}); },
            setStyle: function (elm, styles, important, reversible) {
                var priority = important ? 'important' : '';
                var origStyle = null;
                for (var prop in styles) {
                    if (!styles.hasOwnProperty(prop)) continue;
                    var setVal = null;
                    if (styles[prop] === null) {
                        if (!origStyle) origStyle = jsc.getData(elm, 'origStyle');
                        if (origStyle && origStyle.hasOwnProperty(prop)) setVal = origStyle[prop];
                    } else {
                        if (reversible) {
                            if (!origStyle) origStyle = jsc.getData(elm, 'origStyle', {});
                            if (!origStyle.hasOwnProperty(prop)) origStyle[prop] = elm.style[prop];
                        }
                        setVal = styles[prop];
                    }
                    if (setVal !== null) elm.style.setProperty(prop, setVal, priority);
                }
            },
            appendCss: function (css) {
                var head = document.querySelector('head');
                var style = document.createElement('style');
                style.innerText = css;
                head.appendChild(style);
            },
            appendDefaultCss: function () {
                jsc.appendCss([
                    '.jscolor-wrap, .jscolor-wrap div, .jscolor-wrap canvas { position:static; display:block; visibility:visible; overflow:visible; margin:0; padding:0; border:none; border-radius:0; outline:none; z-index:auto; float:none; width:auto; height:auto; left:auto; right:auto; top:auto; bottom:auto; min-width:0; min-height:0; max-width:none; max-height:none; background:none; clip:auto; opacity:1; transform:none; box-shadow:none; box-sizing:content-box; }',
                    '.jscolor-wrap { clear:both; }',
                    '.jscolor-wrap .jscolor-picker { position:relative; }',
                    '.jscolor-wrap .jscolor-shadow { position:absolute; left:0; top:0; width:100%; height:100%; }',
                    '.jscolor-wrap .jscolor-border { position:relative; }',
                    '.jscolor-wrap .jscolor-palette { position:absolute; }',
                    '.jscolor-wrap .jscolor-palette-sw { position:absolute; display:block; cursor:pointer; }',
                    '.jscolor-wrap .jscolor-btn { position:absolute; overflow:hidden; white-space:nowrap; font:13px sans-serif; text-align:center; cursor:pointer; }'
                ].join('\n'));
            },
            hexColor: function (r, g, b) {
                return '#' + (('0' + Math.round(r).toString(16)).slice(-2) + ('0' + Math.round(g).toString(16)).slice(-2) + ('0' + Math.round(b).toString(16)).slice(-2)).toUpperCase();
            },
            hexaColor: function (r, g, b, a) {
                return '#' + (('0' + Math.round(r).toString(16)).slice(-2) + ('0' + Math.round(g).toString(16)).slice(-2) + ('0' + Math.round(b).toString(16)).slice(-2) + ('0' + Math.round(a * 255).toString(16)).slice(-2)).toUpperCase();
            },
            rgbColor: function (r, g, b) { return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')'; },
            rgbaColor: function (r, g, b, a) { return 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + (Math.round((a === undefined || a === null ? 1 : a) * 100) / 100) + ')'; },
            linearGradient: (function () {
                var helper = window.document.createElement('div');
                var prefixes = ['', '-webkit-', '-moz-', '-o-', '-ms-'], funcName = 'linear-gradient';
                for (var i = 0; i < prefixes.length; i += 1) {
                    helper.style.background = prefixes[i] + 'linear-gradient(to right, rgba(0,0,0,0), rgba(0,0,0,0))';
                    if (helper.style.background) { funcName = prefixes[i] + 'linear-gradient'; break; }
                }
                return function () { return funcName + '(' + Array.prototype.join.call(arguments, ', ') + ')'; };
            })(),
            setBorderRadius: function (elm, value) { jsc.setStyle(elm, { 'border-radius': value || '0' }); },
            setBoxShadow: function (elm, value) { jsc.setStyle(elm, { 'box-shadow': value || 'none' }); },
            getElementPos: function (e, relativeToViewport) {
                var rect = e.getBoundingClientRect(), x = rect.left, y = rect.top;
                if (!relativeToViewport) { var viewPos = jsc.getViewPos(); x += viewPos[0]; y += viewPos[1]; }
                return [x, y];
            },
            getElementSize: function (e) { return [e.offsetWidth, e.offsetHeight]; },
            getAbsPointerPos: function (e) {
                if (typeof e.changedTouches !== 'undefined' && e.changedTouches.length) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
                return { x: typeof e.clientX === 'number' ? e.clientX : 0, y: typeof e.clientY === 'number' ? e.clientY : 0 };
            },
            getRelPointerPos: function (e) {
                var target = e.target || e.srcElement, rect = target.getBoundingClientRect(), abs = jsc.getAbsPointerPos(e);
                return { x: abs.x - rect.left, y: abs.y - rect.top };
            },
            getViewPos: function () {
                var doc = window.document.documentElement;
                return [(window.pageXOffset || doc.scrollLeft) - (doc.clientLeft || 0), (window.pageYOffset || doc.scrollTop) - (doc.clientTop || 0)];
            },
            getViewSize: function () {
                var doc = window.document.documentElement;
                return [(window.innerWidth || doc.clientWidth), (window.innerHeight || doc.clientHeight)];
            },
            RGB_HSV: function (r, g, b) {
                r /= 255; g /= 255; b /= 255;
                var n = Math.min(r, g, b), v = Math.max(r, g, b), m = v - n;
                if (m === 0) return [null, 0, 100 * v];
                var h = r === n ? 3 + (b - g) / m : (g === n ? 5 + (r - b) / m : 1 + (g - r) / m);
                return [60 * (h === 6 ? 0 : h), 100 * (m / v), 100 * v];
            },
            HSV_RGB: function (h, s, v) {
                var u = 255 * (v / 100);
                if (h === null) return [u, u, u];
                h /= 60; s /= 100;
                var i = Math.floor(h), f = i % 2 ? h - i : 1 - (h - i), m = u * (1 - s), n = u * (1 - s * f);
                switch (i) {
                    case 6: case 0: return [u, n, m]; case 1: return [n, u, m]; case 2: return [m, u, n];
                    case 3: return [m, n, u]; case 4: return [n, m, u]; case 5: return [u, m, n];
                }
            },
            parseColorString: function (str) {
                var m;
                if (m = str.match(/^\W*([0-9A-F]{3,8})\W*$/i)) {
                    if (m[1].length === 8) return { format: 'hexa', rgba: [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), parseInt(m[1].slice(6, 8), 16) / 255] };
                    if (m[1].length === 6) return { format: 'hex', rgba: [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), null] };
                    if (m[1].length === 3) return { format: 'hex', rgba: [parseInt(m[1].charAt(0).repeat(2), 16), parseInt(m[1].charAt(1).repeat(2), 16), parseInt(m[1].charAt(2).repeat(2), 16), null] };
                }
                if (m = str.match(/^\W*rgba?\(([^)]*)\)\W*$/i)) {
                    var par = m[1].split(','), re = /^\s*(\d+|\d*\.\d+|\d+\.\d*)\s*$/;
                    if (par.length >= 3 && re.test(par[0]) && re.test(par[1]) && re.test(par[2])) {
                        var hasA = par.length >= 4 && re.test(par[3]);
                        return { format: hasA ? 'rgba' : 'rgb', rgba: [parseFloat(par[0]) || 0, parseFloat(par[1]) || 0, parseFloat(par[2]) || 0, hasA ? (parseFloat(par[3]) || 0) : null] };
                    }
                }
                return false;
            },
            parsePaletteValue: function (mixed) {
                var vals = [], colors = [];
                if (typeof mixed === 'string') mixed.replace(/#[0-9A-F]{3}\b|#[0-9A-F]{6}([0-9A-F]{2})?\b|rgba?\(([^)]*)\)/ig, function (v) { vals.push(v); });
                else if (Array.isArray(mixed)) vals = mixed;
                for (var i = 0; i < vals.length; i++) { var c = jsc.parseColorString(vals[i]); if (c) colors.push(c); }
                return colors;
            },
            containsTranparentColor: function (colors) {
                for (var i = 0; i < colors.length; i++) if (colors[i].rgba[3] !== null && colors[i].rgba[3] < 1.0) return true;
                return false;
            },
            isAlphaFormat: function (f) { return ['hexa', 'rgba'].indexOf(f.toLowerCase()) > -1; },
            scaleCanvasForHighDPR: function (canvas) {
                var dpr = window.devicePixelRatio || 1;
                canvas.width *= dpr; canvas.height *= dpr;
                canvas.getContext('2d').scale(dpr, dpr);
            },
            genColorPreviewCanvas: function (color, separatorPos, specWidth, scaleForHighDPR) {
                var sqSize = jsc.pub.chessboardSize, cWidth = specWidth || sqSize * 2, cHeight = sqSize * 2;
                var canvas = jsc.createEl('canvas'), ctx = canvas.getContext('2d');
                canvas.width = cWidth; canvas.height = cHeight;
                if (scaleForHighDPR) jsc.scaleCanvasForHighDPR(canvas);
                ctx.fillStyle = jsc.pub.chessboardColor1; ctx.fillRect(0, 0, cWidth, cHeight);
                ctx.fillStyle = jsc.pub.chessboardColor2;
                for (var x = 0; x < cWidth; x += sqSize * 2) { ctx.fillRect(x, 0, sqSize, sqSize); ctx.fillRect(x + sqSize, sqSize, sqSize, sqSize); }
                if (color) { ctx.fillStyle = color; ctx.fillRect(0, 0, cWidth, cHeight); }
                return { canvas: canvas, width: cWidth, height: cHeight };
            },
            genColorPreviewGradient: function (color, position, width) {
                if (position && width) return jsc.linearGradient('to ' + (position === 'left' ? 'right' : 'left'), color + ' 0%', color + ' ' + width + 'px', 'rgba(0,0,0,0) ' + (width + 1) + 'px', 'rgba(0,0,0,0) 100%');
                return jsc.linearGradient('to right', color + ' 0%', color + ' 100%');
            },
            redrawPosition: function () {
                if (!jsc.picker || !jsc.picker.owner) return;
                var thisObj = jsc.picker.owner;
                if (thisObj.container !== window.document.body) return jsc._drawPosition(thisObj, 0, 0, 'relative', false);
                var tp = jsc.getElementPos(thisObj.targetElement, thisObj.fixed), vp = thisObj.fixed ? [0, 0] : jsc.getViewPos();
                var ts = jsc.getElementSize(thisObj.targetElement), vs = jsc.getViewSize(), pd = jsc.getPickerDims(thisObj), ps = [pd.borderW, pd.borderH];
                var x = tp[0], y = tp[1] + ts[1];
                if (thisObj.smartPosition) {
                    if (-vp[0] + tp[0] + ps[0] > vs[0] && -vp[0] + tp[0] + ts[0] / 2 > vs[0] / 2 && tp[0] + ts[0] - ps[0] >= 0) x = tp[0] + ts[0] - ps[0];
                    if (-vp[1] + tp[1] + ts[1] + ps[1] > vs[1] && tp[1] - ps[1] >= 0) y = tp[1] - ps[1];
                }
                jsc._drawPosition(thisObj, x, y, thisObj.fixed ? 'fixed' : 'absolute', false);
            },
            _drawPosition: function (thisObj, x, y, positionValue, contractShadow) {
                jsc.picker.wrap.style.position = positionValue;
                jsc.picker.wrap.style.left = x + 'px';
                jsc.picker.wrap.style.top = y + 'px';
                jsc.setBoxShadow(jsc.picker.boxS, thisObj.shadow ? new jsc.BoxShadow(0, contractShadow ? 0 : thisObj.shadowBlur, thisObj.shadowBlur, 0, thisObj.shadowColor) : null);
            },
            getPickerDims: function (thisObj) {
                var w = 2 * thisObj.controlBorderWidth + thisObj.width, h = 2 * thisObj.controlBorderWidth + thisObj.height;
                var sliderSpace = 2 * thisObj.controlBorderWidth + 2 * jsc.getControlPadding(thisObj) + thisObj.sliderSize;
                if (jsc.getSliderChannel(thisObj)) w += sliderSpace;
                if (thisObj.hasAlphaChannel()) w += sliderSpace;
                var pal = jsc.getPaletteDims(thisObj, w);
                if (pal.height) h += pal.height + thisObj.padding;
                if (thisObj.closeButton) h += 2 * thisObj.controlBorderWidth + thisObj.padding + thisObj.buttonHeight;
                var pW = w + 2 * thisObj.padding, pH = h + 2 * thisObj.padding;
                return { contentW: w, contentH: h, paddedW: pW, paddedH: pH, borderW: pW + 2 * thisObj.borderWidth, borderH: pH + 2 * thisObj.borderWidth, palette: pal };
            },
            getPaletteDims: function (thisObj, width) {
                var sampleCount = thisObj._palette ? thisObj._palette.length : 0;
                if (!sampleCount) return { cols: 0, rows: 0, cellW: 0, cellH: 0, width: width, height: 0 };
                var cols = thisObj.paletteCols, rows = Math.ceil(sampleCount / cols);
                var cellW = Math.max(1, Math.floor((width - (cols - 1) * thisObj.paletteSpacing) / cols));
                var cellH = thisObj.paletteHeight ? Math.min(thisObj.paletteHeight, cellW) : cellW;
                return { cols: cols, rows: rows, cellW: cellW, cellH: cellH, width: width, height: rows * cellH + (rows - 1) * thisObj.paletteSpacing };
            },
            getControlPadding: function (thisObj) {
                return Math.max(thisObj.padding / 2, (2 * thisObj.pointerBorderWidth + thisObj.pointerThickness) - thisObj.controlBorderWidth);
            },
            getPadYChannel: function (thisObj) { return thisObj.mode.charAt(1).toLowerCase() === 'v' ? 'v' : 's'; },
            getSliderChannel: function (thisObj) {
                if (thisObj.mode.length > 2) {
                    var c = thisObj.mode.charAt(2).toLowerCase();
                    if (c === 's' || c === 'v') return c;
                }
                return null;
            },
            triggerCallback: function (thisObj, prop) {
                if (!thisObj[prop]) return;
                var callback = typeof thisObj[prop] === 'string' ? new Function(thisObj[prop]) : thisObj[prop];
                if (callback) callback.call(thisObj);
            },
            triggerGlobal: function (eventNames) {
                var inst = jsc.getInstances();
                for (var i = 0; i < inst.length; i += 1) inst[i].trigger(eventNames);
            },
            _pointerMoveEvent: { mouse: 'mousemove', touch: 'touchmove' },
            _pointerEndEvent: { mouse: 'mouseup', touch: 'touchend' },
            _pointerOrigin: null,
            onDocumentKeyUp: function (e) { if (['Tab', 'Escape'].indexOf(jsc.eventKey(e)) !== -1 && jsc.picker && jsc.picker.owner) jsc.picker.owner.tryHide(); },
            onWindowResize: function () { jsc.redrawPosition(); },
            onWindowScroll: function () { jsc.redrawPosition(); },
            onParentScroll: function () { if (jsc.picker && jsc.picker.owner) jsc.picker.owner.tryHide(); },
            onDocumentMouseDown: function (e) {
                var target = e.target || e.srcElement;
                if (target.jscolor && target.jscolor instanceof jsc.pub) { if (target.jscolor.showOnClick && !target.disabled) target.jscolor.show(); }
                else if (jsc.getData(target, 'gui')) { var control = jsc.getData(target, 'control'); if (control) jsc.onControlPointerStart(e, target, control, 'mouse'); }
                else if (jsc.picker && jsc.picker.owner) jsc.picker.owner.tryHide();
            },
            onPickerTouchStart: function (e) {
                var target = e.target || e.srcElement;
                if (jsc.getData(target, 'control')) jsc.onControlPointerStart(e, target, jsc.getData(target, 'control'), 'touch');
            },
            onControlPointerStart: function (e, target, controlName, pointerType) {
                var thisObj = jsc.getData(target, 'instance');
                jsc.preventDefault(e);
                jsc.attachGroupEvent('drag', window.document, jsc._pointerMoveEvent[pointerType], jsc.onDocumentPointerMove(e, target, controlName, pointerType, [0, 0]));
                jsc.attachGroupEvent('drag', window.document, jsc._pointerEndEvent[pointerType], jsc.onDocumentPointerEnd(thisObj));
                var abs = jsc.getAbsPointerPos(e), rel = jsc.getRelPointerPos(e);
                jsc._pointerOrigin = { x: abs.x - rel.x, y: abs.y - rel.y };
                if (controlName === 'pad') jsc.setPad(thisObj, e, 0, 0);
                else if (controlName === 'sld') jsc.setSld(thisObj, e, 0);
                else if (controlName === 'asld') jsc.setASld(thisObj, e, 0);
                thisObj.trigger('input');
            },
            onDocumentPointerMove: function (e, target, controlName, pointerType, offset) {
                return function (ev) {
                    var thisObj = jsc.getData(target, 'instance');
                    if (controlName === 'pad') jsc.setPad(thisObj, ev, offset[0], offset[1]);
                    else if (controlName === 'sld') jsc.setSld(thisObj, ev, offset[1]);
                    else if (controlName === 'asld') jsc.setASld(thisObj, ev, offset[1]);
                    thisObj.trigger('input');
                };
            },
            onDocumentPointerEnd: function (thisObj) {
                return function () { jsc.detachGroupEvents('drag'); thisObj.trigger('input'); thisObj.trigger('change'); };
            },
            onPaletteSampleClick: function (e) {
                var target = e.currentTarget, thisObj = jsc.getData(target, 'instance'), color = jsc.getData(target, 'color');
                thisObj.fromRGBA.apply(thisObj, color.rgba);
                thisObj.trigger('input'); thisObj.trigger('change');
                if (thisObj.hideOnPaletteClick) thisObj.hide();
            },
            setPad: function (thisObj, e, ofsX, ofsY) {
                var p = jsc.getAbsPointerPos(e);
                var x = ofsX + p.x - jsc._pointerOrigin.x - thisObj.padding - thisObj.controlBorderWidth;
                var y = ofsY + p.y - jsc._pointerOrigin.y - thisObj.padding - thisObj.controlBorderWidth;
                var xVal = x * (360 / (thisObj.width - 1)), yVal = 100 - (y * (100 / (thisObj.height - 1)));
                if (jsc.getPadYChannel(thisObj) === 's') thisObj.fromHSVA(xVal, yVal, null, null);
                else thisObj.fromHSVA(xVal, null, yVal, null);
            },
            setSld: function (thisObj, e, ofsY) {
                var p = jsc.getAbsPointerPos(e), y = ofsY + p.y - jsc._pointerOrigin.y - thisObj.padding - thisObj.controlBorderWidth;
                var yVal = 100 - (y * (100 / (thisObj.height - 1)));
                if (jsc.getSliderChannel(thisObj) === 's') thisObj.fromHSVA(null, yVal, null, null);
                else thisObj.fromHSVA(null, null, yVal, null);
            },
            setASld: function (thisObj, e, ofsY) {
                var p = jsc.getAbsPointerPos(e), y = ofsY + p.y - jsc._pointerOrigin.y - thisObj.padding - thisObj.controlBorderWidth;
                thisObj.fromHSVA(null, null, null, 1.0 - (y * (1.0 / (thisObj.height - 1))));
            },
            createPadCanvas: function () {
                var canvas = jsc.createEl('canvas'), ctx = canvas.getContext('2d');
                return {
                    elm: canvas,
                    draw: function (width, height, type) {
                        canvas.width = width; canvas.height = height;
                        var hGrad = ctx.createLinearGradient(0, 0, width, 0);
                        ['#F00', '#FF0', '#0F0', '#0FF', '#00F', '#F0F', '#F00'].forEach((c, i) => hGrad.addColorStop(i / 6, c));
                        ctx.fillStyle = hGrad; ctx.fillRect(0, 0, width, height);
                        var vGrad = ctx.createLinearGradient(0, 0, 0, height);
                        if (type.toLowerCase() === 's') { vGrad.addColorStop(0, 'rgba(255,255,255,0)'); vGrad.addColorStop(1, 'rgba(255,255,255,1)'); }
                        else { vGrad.addColorStop(0, 'rgba(0,0,0,0)'); vGrad.addColorStop(1, 'rgba(0,0,0,1)'); }
                        ctx.fillStyle = vGrad; ctx.fillRect(0, 0, width, height);
                    }
                };
            },
            createSliderGradient: function () {
                var canvas = jsc.createEl('canvas'), ctx = canvas.getContext('2d');
                return {
                    elm: canvas,
                    draw: function (width, height, c1, c2) {
                        canvas.width = width; canvas.height = height;
                        var grad = ctx.createLinearGradient(0, 0, 0, height);
                        grad.addColorStop(0, c1); grad.addColorStop(1, c2);
                        ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);
                    }
                };
            },
            createASliderGradient: function () {
                var canvas = jsc.createEl('canvas'), ctx = canvas.getContext('2d');
                return {
                    elm: canvas,
                    draw: function (width, height, color) {
                        canvas.width = width; canvas.height = height;
                        var grad = ctx.createLinearGradient(0, 0, 0, height);
                        grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
                        ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);
                    }
                };
            },
            BoxShadow: function (h, v, b, s, c, inset) {
                this.hShadow = h; this.vShadow = v; this.blur = b; this.spread = s; this.color = c; this.inset = !!inset;
                this.toString = function () { return [Math.round(h) + 'px', Math.round(v) + 'px', Math.round(b) + 'px', Math.round(s) + 'px', c, this.inset ? 'inset' : ''].join(' ').trim(); };
            },
            flags: { leaveValue: 1, leaveAlpha: 2, leavePreview: 4 },
            enumOpts: { format: ['auto', 'any', 'hex', 'hexa', 'rgb', 'rgba'], previewPosition: ['left', 'right'], mode: ['hsv', 'hvs', 'hs', 'hv'], position: ['left', 'right', 'top', 'bottom'], alphaChannel: ['auto', true, false], paletteSetsAlpha: ['auto', true, false] },
            deprecatedOpts: {},
            docsRef: '',
            pub: function (targetElement, opts) {
                var THIS = this;
                opts = opts || {};
                this.channels = { r: 255, g: 255, b: 255, h: 0, s: 0, v: 100, a: 1.0 };
                this.format = 'auto'; this.value = undefined; this.alpha = undefined; this.random = false; this.onChange = undefined; this.onInput = undefined;
                this.valueElement = undefined; this.alphaElement = undefined; this.previewElement = undefined; this.previewPosition = 'left';
                this.previewSize = 32; this.previewPadding = 8; this.required = true; this.hash = true; this.uppercase = true; this.forceStyle = true;
                this.width = 181; this.height = 101; this.mode = 'HSV'; this.alphaChannel = 'auto'; this.position = 'bottom'; this.smartPosition = true;
                this.showOnClick = true; this.hideOnLeave = true; this.palette = []; this.paletteCols = 10; this.paletteSetsAlpha = 'auto';
                this.paletteHeight = 16; this.paletteSpacing = 4; this.hideOnPaletteClick = false; this.sliderSize = 16; this.crossSize = 8;
                this.closeButton = false; this.closeText = 'Закрыть'; this.buttonColor = 'rgba(0,0,0,1)'; this.buttonHeight = 18; this.padding = 12;
                this.backgroundColor = 'rgba(255,255,255,1)'; this.borderWidth = 1; this.borderColor = 'rgba(187,187,187,1)'; this.borderRadius = 8;
                this.controlBorderWidth = 1; this.controlBorderColor = 'rgba(187,187,187,1)'; this.shadow = true; this.shadowBlur = 15;
                this.shadowColor = 'rgba(0,0,0,0.2)'; this.pointerColor = 'rgba(76,76,76,1)'; this.pointerBorderWidth = 1; this.pointerBorderColor = 'rgba(255,255,255,1)';
                this.pointerThickness = 2; this.zIndex = 5000; this.container = undefined;
                this.minS = 0; this.maxS = 100; this.minV = 0; this.maxV = 100; this.minA = 0; this.maxA = 1;

                this.trigger = function (eventNames) {
                    jsc.strList(eventNames).forEach(ev => {
                        if (ev.toLowerCase() === 'input') jsc.triggerCallback(this, 'onInput');
                        if (ev.toLowerCase() === 'change') jsc.triggerCallback(this, 'onChange');
                        jsc.triggerInputEvent(this.valueElement, ev.toLowerCase(), true, true);
                    });
                };
                this.fromHSVA = function (h, s, v, a, flags) {
                    if (h != null && !isNaN(h)) this.channels.h = Math.max(0, Math.min(360, h));
                    if (s != null && !isNaN(s)) this.channels.s = Math.max(0, Math.min(100, this.maxS, s), this.minS);
                    if (v != null && !isNaN(v)) this.channels.v = Math.max(0, Math.min(100, this.maxV, v), this.minV);
                    if (a != null && !isNaN(a)) this.channels.a = this.hasAlphaChannel() ? Math.max(0, Math.min(1, this.maxA, a), this.minA) : 1.0;
                    var rgb = jsc.HSV_RGB(this.channels.h, this.channels.s, this.channels.v);
                    this.channels.r = rgb[0]; this.channels.g = rgb[1]; this.channels.b = rgb[2];
                    this.exposeColor(flags); return true;
                };
                this.fromRGBA = function (r, g, b, a, flags) {
                    var hsv = jsc.RGB_HSV(r == null ? this.channels.r : r, g == null ? this.channels.g : g, b == null ? this.channels.b : b);
                    if (hsv[0] !== null) this.channels.h = Math.max(0, Math.min(360, hsv[0]));
                    if (hsv[2] !== 0) this.channels.s = Math.max(0, this.minS, Math.min(100, this.maxS, hsv[1]));
                    this.channels.v = Math.max(0, this.minV, Math.min(100, this.maxV, hsv[2]));
                    if (a != null && !isNaN(a)) this.channels.a = this.hasAlphaChannel() ? Math.max(0, Math.min(1, this.maxA, a), this.minA) : 1.0;
                    var rgb = jsc.HSV_RGB(this.channels.h, this.channels.s, this.channels.v);
                    this.channels.r = rgb[0]; this.channels.g = rgb[1]; this.channels.b = rgb[2];
                    this.exposeColor(flags); return true;
                };
                this.fromString = function (str, flags) {
                    var c = jsc.parseColorString(str);
                    if (!c) return false;
                    if (this.format.toLowerCase() === 'any') this._setFormat(c.format);
                    this.fromRGBA(c.rgba[0], c.rgba[1], c.rgba[2], c.rgba[3], flags);
                    return true;
                };
                this.toString = function (format) {
                    format = (format || this.getFormat()).toLowerCase();
                    if (format === 'hexa') return jsc.hexaColor(this.channels.r, this.channels.g, this.channels.b, this.channels.a);
                    if (format === 'rgb') return jsc.rgbColor(this.channels.r, this.channels.g, this.channels.b);
                    if (format === 'rgba') return jsc.rgbaColor(this.channels.r, this.channels.g, this.channels.b, this.channels.a);
                    return jsc.hexColor(this.channels.r, this.channels.g, this.channels.b);
                };
                this.toHEXString = function () { return jsc.hexColor(this.channels.r, this.channels.g, this.channels.b); };
                this.toRGBAString = function () { return jsc.rgbaColor(this.channels.r, this.channels.g, this.channels.b, this.channels.a); };
                this.hide = function () { if (jsc.picker && jsc.picker.owner === THIS && jsc.picker.wrap.parentNode) { jsc.picker.wrap.parentNode.removeChild(jsc.picker.wrap); delete jsc.picker.owner; } };
                this.show = function () { drawPicker(); };
                this.redraw = function () { if (jsc.picker && jsc.picker.owner === THIS) drawPicker(); };
                this.getFormat = function () { return this._currentFormat; };
                this._setFormat = function (f) { this._currentFormat = f.toLowerCase(); };
                this.hasAlphaChannel = function () { return this.alphaChannel === 'auto' ? (this.format.toLowerCase() === 'any' || jsc.isAlphaFormat(this.getFormat()) || this.alpha !== undefined || this.alphaElement !== undefined) : this.alphaChannel; };
                this.processValueInput = function (str) { if (!this.fromString(str)) this.exposeColor(); };
                this.processAlphaInput = function (str) { if (!this.fromHSVA(null, null, null, parseFloat(str))) this.exposeColor(); };
                this.exposeColor = function (flags) {
                    var colorStr = this.toString();
                    jsc.setDataAttr(this.targetElement, 'current-color', colorStr);
                    if (!(flags & jsc.flags.leaveValue) && this.valueElement) {
                        if (!this.uppercase) colorStr = colorStr.toLowerCase();
                        if (!this.hash) colorStr = colorStr.replace(/^#/, '');
                        if (jsc.nodeName(this.valueElement) === 'input') this.valueElement.value = colorStr;
                    }
                    if (!(flags & jsc.flags.leaveAlpha) && this.alphaElement && jsc.nodeName(this.alphaElement) === 'input') {
                        this.alphaElement.value = Math.round(this.channels.a * 100) / 100;
                    }
                    if (!(flags & jsc.flags.leavePreview) && this.previewElement) {
                        jsc.setStyle(this.previewElement, { 'background-image': jsc.genColorPreviewGradient(this.toRGBAString()) }, this.forceStyle);
                    }
                };
                this.set__palette = function (val) { this.palette = val; this._palette = jsc.parsePaletteValue(val); this._paletteHasTransparency = jsc.containsTranparentColor(this._palette); };
                this.tryHide = function () { if (this.hideOnLeave) this.hide(); };

                function setOption(opt, val) {
                    if (typeof THIS['set__' + opt] === 'function') THIS['set__' + opt](val);
                    else if (opt in THIS) THIS[opt] = val;
                }
                function drawPicker() {
                    if (!jsc.picker) {
                        jsc.picker = { wrap: jsc.createEl('div'), box: jsc.createEl('div'), boxS: jsc.createEl('div'), boxB: jsc.createEl('div'), pad: jsc.createEl('div'), padB: jsc.createEl('div'), padM: jsc.createEl('div'), padCanvas: jsc.createPadCanvas(), sld: jsc.createEl('div'), sldB: jsc.createEl('div'), sldM: jsc.createEl('div'), sldGrad: jsc.createSliderGradient(), asld: jsc.createEl('div'), asldB: jsc.createEl('div'), asldM: jsc.createEl('div'), asldGrad: jsc.createASliderGradient(), pal: jsc.createEl('div'), btn: jsc.createEl('div'), btnT: jsc.createEl('div') };
                        jsc.picker.pad.appendChild(jsc.picker.padCanvas.elm); jsc.picker.padB.appendChild(jsc.picker.pad); jsc.picker.box.appendChild(jsc.picker.padB); jsc.picker.box.appendChild(jsc.picker.padM);
                        jsc.picker.sld.appendChild(jsc.picker.sldGrad.elm); jsc.picker.sldB.appendChild(jsc.picker.sld); jsc.picker.box.appendChild(jsc.picker.sldB); jsc.picker.box.appendChild(jsc.picker.sldM);
                        jsc.picker.asld.appendChild(jsc.picker.asldGrad.elm); jsc.picker.asldB.appendChild(jsc.picker.asld); jsc.picker.box.appendChild(jsc.picker.asldB); jsc.picker.box.appendChild(jsc.picker.asldM);
                        jsc.picker.btn.appendChild(jsc.picker.btnT); jsc.picker.box.appendChild(jsc.picker.btn);
                        jsc.picker.boxB.appendChild(jsc.picker.box); jsc.picker.wrap.appendChild(jsc.picker.boxS); jsc.picker.wrap.appendChild(jsc.picker.boxB);
                    }
                    var p = jsc.picker, dims = jsc.getPickerDims(THIS);
                    p.wrap.className = 'jscolor-wrap'; p.wrap.style.width = dims.borderW + 'px'; p.wrap.style.height = dims.borderH + 'px'; p.wrap.style.zIndex = THIS.zIndex;
                    p.boxB.style.background = THIS.backgroundColor; p.padCanvas.draw(THIS.width, THIS.height, jsc.getPadYChannel(THIS));
                    jsc.setData(p.padM, { instance: THIS, control: 'pad' }); jsc.setData(p.sldM, { instance: THIS, control: 'sld' }); jsc.setData(p.asldM, { instance: THIS, control: 'asld' });
                    p.btnT.innerText = THIS.closeText; p.btn.onmousedown = function () { THIS.hide(); };
                    jsc.picker.owner = THIS; jsc.redrawPosition(); THIS.container.appendChild(p.wrap);
                }

                for (var opt in opts) if (opts.hasOwnProperty(opt) && opt !== 'preset') setOption(opt, opts[opt]);
                this.container = this.container ? jsc.node(this.container) : window.document.body;
                this.targetElement = jsc.node(targetElement);
                if (!this.targetElement) return;
                this.targetElement.jscolor = this;
                jsc.addClass(this.targetElement, jsc.pub.className);
                jsc.instances.push(this);
                if (jsc.isTextInput(this.targetElement)) this.valueElement = this.targetElement;
                this.previewElement = this.previewElement === undefined ? this.targetElement : jsc.node(this.previewElement);
                var initValue = this.value !== undefined ? this.value : (this.valueElement ? this.valueElement.value : 'FFFFFF');
                this._currentFormat = (jsc.parseColorString(initValue) || { format: 'hex' }).format;
                this.processValueInput(initValue);
            }
        };
        jsc.pub.className = 'jscolor'; jsc.pub.activeClassName = 'jscolor-active'; jsc.pub.looseJSON = true;
        jsc.pub.presets = { default: {} }; jsc.pub.sliderInnerSpace = 3; jsc.pub.chessboardSize = 8;
        jsc.pub.chessboardColor1 = '#666666'; jsc.pub.chessboardColor2 = '#999999'; jsc.pub.previewSeparator = ['rgba(255,255,255,.65)', 'rgba(128,128,128,.65)'];
        jsc.pub.init = function () {
            if (jsc.initialized) return;
            window.document.addEventListener('mousedown', jsc.onDocumentMouseDown, false);
            window.document.addEventListener('keyup', jsc.onDocumentKeyUp, false);
            window.addEventListener('resize', jsc.onWindowResize, false);
            window.addEventListener('scroll', jsc.onWindowScroll, false);
            jsc.appendDefaultCss(); jsc.pub.install(); jsc.initialized = true;
        };
        jsc.pub.install = function (rootNode) { jsc.installBySelector('[data-jscolor]', rootNode); };
        jsc.register();
        return jsc.pub;
    })();
    if (typeof window.jscolor === 'undefined') window.jscolor = window.JSColor = jscolor;
    return jscolor;
});

/**
 * Начало кода Overwatch
 */
var WATCHTOWER_RADIUS = [1.1, 1.3, 1.5, 1.7, 2, 2.3, 2.6, 3, 3.4, 3.9, 4.4, 5.1, 5.8, 6.7, 7.6, 8.7, 10, 11.5, 13.1, 15];
var DEFAULT_COLORS = [
    { color: "#FF0000", opacity: 0.3 }, { color: "#FF5100", opacity: 0.3 }, { color: "#FFAE00", opacity: 0.3 },
    { color: "#F2FF00", opacity: 0.3 }, { color: "#B7FF00", opacity: 0.3 }, { color: "#62FF00", opacity: 0.3 },
    { color: "#04FF00", opacity: 0.3 }, { color: "#00FF7B", opacity: 0.3 }, { color: "#00FFAE", opacity: 0.3 },
    { color: "#00C8FF", opacity: 0.3 }, { color: "#006AFF", opacity: 0.3 }, { color: "#1500FF", opacity: 0.3 },
    { color: "#4000FF", opacity: 0.3 }, { color: "#8C00FF", opacity: 0.3 }, { color: "#FF00D9", opacity: 0.3 }
];

let options, playerIDs, urls = [], buildingUrls = [], playerData = [];
let mapOverlay = TWMap;
let targetData = [];
let tileWidthX = TWMap.tileSize[0];
let tileWidthY = TWMap.tileSize[1];
let selectedVillages = [];
let currentCoords = "";
let settingsData, unitPopValues, packetSize, minimum, smallStack, mediumStack, bigStack, targetStackSize;

var images = Array.from({ length: 3 }, () => new Image());
images[0].src = "/graphic//map/incoming_attack.webp";
images[1].src = "/graphic/buildings/wall.webp";
images[2].src = "/graphic/buildings/farm.webp";

$("#contentContainer").eq(0).prepend(`<style>
    .overviewWithPadding th, .overviewWithPadding td { padding: 2px 10px; }
    #overwatchNotification {
        visibility: hidden; min-width: 250px; margin-left: -125px; background-color: #f4e4bc; color: #000; border: 1px solid #7d510f; text-align: center; border-radius: 2px; padding: 16px; position: fixed; z-index: 1; left: 50%; top: 50px;
    }
    #overwatchNotification.show { visibility: visible; animation: fadein 0.5s, fadeout 0.5s 2.5s; }
    @keyframes fadein { from { top: 0; opacity: 0; } to { top: 50px; opacity: 1; } }
    @keyframes fadeout { from { top: 50px; opacity: 1; } to { top: 0; opacity: 0; } }
    .middle { position: relative; width: 100%; max-width: 500px; }
    .jscolor-picker-border { background: #f4e4bc !important; border: 1px solid #7d510f !important; }
    .jscolor-picker-border canvas { border: 1px solid #7d510f !important; }
    .slider { position: relative; z-index: 1; height: 10px; margin: 0 15px; }
    .slider > .track { position: absolute; z-index: 1; left: 0; right: 0; top: 0; bottom: 0; border-radius: 5px; background-image: linear-gradient(to right, black, red, yellow, green); }
    .slider > .range { position: absolute; z-index: 2; left: 25%; right: 25%; top: 0; bottom: 0; border-radius: 5px; background-color: #FF0000; }
    .slider > .thumb { position: absolute; z-index: 3; width: 20px !important; height: 20px; border-radius: 50%; box-shadow: 0 0 0 0 rgba(255,255,0,.1); transition: box-shadow .3s ease-in-out; }
    .slider > .thumb.left { background-color: #FF0000 !important; left: 25%; transform: translate(-10px, -5px); }
    .slider > .thumb.right { background-color: #FF0000 !important; right: 25%; transform: translate(10px, -5px); }
    .slider > .thumb.hover { box-shadow: 0 0 0 20px rgba(255,0,0,.1); }
    .slider > .thumb.active { box-shadow: 0 0 0 40px rgba(255,0,0,.2); }
    input[type=range] { position: absolute; pointer-events: none; -webkit-appearance: none; z-index: 2; height: 10px; width: 100%; opacity: 0; }
    input[type=range]::-webkit-slider-thumb { pointer-events: all; width: 30px; height: 30px; border-radius: 0; border: 0 none; background-color: red; -webkit-appearance: none; }
</style>`);

var UIManager = {
    createOverview() {
        $("#overwatchNotification, #tribeLeaderUI").remove();
        const scriptUI = this.buildUI();
        $("#contentContainer").prepend(scriptUI);
        this.setupEventListeners();
        this.setInitialValues();
        $("#tribeLeaderUI").draggable();
    },

    buildUI() {
        return `
            <div id="overwatchNotification">Загрузка...</div>
            <div id="tribeLeaderUI" class="ui-widget-content vis" style="min-width:200px;background:#f4e4bc;position:fixed;cursor:move;z-index:999;">
                <div style="min-height:35px">
                    <h3 id="titleOverwatch" style="display:none;margin:auto;text-align:center;padding-top:6px">Overwatch</h3>
                    <img id="toggleIcon" style="position:absolute;left:20px;top:10px;" class="widget-button" src="graphic/minus.png" />
                    <div id="toggleUi">
                        <center>
                            <table style="margin:30px 20px">
                                <tr>
                                    <td><input type="button" class="btn evt-confirm-btn btn-confirm-yes" id="playerSettingsButton" value="Настройки игроков"/></td>
                                    <td><input type="button" class="btn evt-confirm-btn btn-confirm-yes" id="stackSizeButton" value="Размеры стаков"/></td>
                                    <td><input type="button" class="btn evt-confirm-btn btn-confirm-yes" id="stackListButton" value="Генератор списка"/></td>
                                    <td><input type="button" class="btn evt-confirm-btn btn-confirm-yes" id="importExportButton" value="Импорт / экспорт"/></td>
                                </tr>
                            </table>
                            ${this.buildPlayerSettingsTab()}
                            ${this.buildStackSizeTab()}
                            ${this.buildStackListTab()}
                            ${this.buildImportExportTab()}
                            <div style="margin:20px 20px">
                                <a href="#" class="btn btn-default" id="redrawMapBtn">Перерисовать карту</a>
                                <br><small style="margin-top:10px">Скрипт создан Sass - Shinko to Kuma</small>
                            </div>
                        </center>
                    </div>
                </div>
            </div>
        `;
    },

    buildPlayerSettingsTab() {
        let html = `
            <div id="playerSettings">
                <div style="max-height:600px!important;overflow-y:auto;margin:30px;width:fit-content;">
                    <table class="vis overviewWithPadding" style="border:1px solid #7d510f;min-width:600px;max-width:900px;">
                        <thead><tr>
                            <th>Игрок</th>
                            ${"watchtower" in game_data.village.buildings ? '<th style="width:80px;text-align:center;">Башня (карта)</th><th style="width:80px;text-align:center;">Башня (миникарта)</th>' : ''}
                            <th style="width:80px;text-align:center;">Цвет</th>
                            <th>Входящие атаки</th>
                        </tr></thead>
                        <tbody>
        `;
        playerData.forEach((player, i) => {
            const color = player.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length].color;
            const opacity = player.opacity || DEFAULT_COLORS[i % DEFAULT_COLORS.length].opacity;
            const checkedWT = player.checkedWT || false;
            const checkedWTMini = player.checkedWTMini || false;
            const rowClass = i % 2 === 0 ? "row_b" : "row_a";
            html += `
                <tr class="${rowClass}">
                    <td>${player.playerName}</td>
                    ${"watchtower" in game_data.village.buildings ? `<td><center><input id="checkMapWT${player.playerID.replace(/[\s()]/g, '')}" type="checkbox" ${checkedWT ? 'checked' : ''}></center></td><td><center><input id="checkWTMini${player.playerID.replace(/[\s()]/g, '')}" type="checkbox" ${checkedWTMini ? 'checked' : ''}></center></td>` : ''}
                    <td><center><button class="btn" id="color${player.playerID.replace(/[\s()]/g, '')}" data-jscolor="{valueElement:'#val${player.playerID.replace(/[\s()]/g, '')}', alphaElement:'#alp${player.playerID.replace(/[\s()]/g, '')}'}"></button>
                    <input id="val${player.playerID.replace(/[\s()]/g, '')}" value="${color}" name="color${player.playerName}[value]" type="hidden">
                    <input id="alp${player.playerID.replace(/[\s()]/g, '')}" value="${opacity}" name="color${player.playerName}[alpha]" type="hidden"></center></td>
                    <td>${player.attackCount}</td>
                </tr>
            `;
        });
        html += `
            ${"watchtower" in game_data.village.buildings ? '<tr style="border-top:1px solid black;"><td style="text-align:right">Выбрать всех:</td><td><center><input id="checkAllWT" type="checkbox"></center></td><td><center><input id="checkAllWTMini" type="checkbox"></center></td><td colspan="2"></td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        return html;
    },

    buildStackSizeTab() {
        return `
            <div id="stackSize">
                <table class="vis" style="margin:30px;">
                    <tr><th>Пусто</th><th colspan="2" style="width:400px;text-align:center">Малый — средний стак</th><th>Большой стак (цель)</th></tr>
                    <tr style="height:70px">
                        <td><input type="text" id="emptyStack" name="emptyStack" onchange="minimum=$(this).val();updateStackSizes();"></td>
                        <td colspan="2">
                            <div class="middle">
                                <div class="multi-range-slider">
                                    <input type="range" id="input-left" min="0" max="100" value="25">
                                    <input type="range" id="input-right" min="0" max="100" value="75">
                                    <div class="slider">
                                        <div class="track"></div>
                                        <div class="range"></div>
                                        <div class="thumb left"></div>
                                        <div class="thumb right"></div>
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td><input type="text" id="bigStack" name="bigStack" onchange="bigStack=$(this).val();updateStackSizes();"></td>
                    </tr>
                    <tr>
                        <td></td>
                        <td><label style="text-align:right">Малый стак</label><input type="text" style="margin-left:20px;" onchange="updateSmall(this)" id="smallStack" name="smallStack"></td>
                        <td style="text-align:right;"><label style="margin-left:40px;margin-right:10px;">Средний стак</label><input type="text" style="margin-right:20px;" onchange="updateMedium(this)" id="mediumStack" name="mediumStack"></td>
                        <td></td>
                    </tr>
                </table>
                <table class="vis overviewWithPadding" style="border:1px solid #7d510f;margin:20px;">
                    <thead>
                        <tr>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="spear"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_spear.png" title="Копейщик" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="sword"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_sword.png" title="Мечник" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="axe"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_axe.png" title="Топорщик" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="archer"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_archer.png" title="Лучник" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="spy"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_spy.png" title="Лазутчик" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="light"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_light.png" title="Лёгкий кавалерист" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="marcher"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_marcher.png" title="Конный лучник" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="heavy"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_heavy.png" title="Тяжёлый кавалерист" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="ram"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_ram.png" title="Таран" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="catapult"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_catapult.png" title="Катапульта" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="knight"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_knight.png" title="Паладин" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="snob"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_snob.png" title="Дворянин" alt=""></a></th>
                            <th style="text-align:center" width="35"><a href="#" class="unit_link" data-unit="militia"><img src="https://dsus.innogamescdn.com/asset/a9e85669/graphic/unit/unit_militia.png" title="Ополчение" alt=""></a></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="spear" id="spear" size="2" value="${unitPopValues.spear}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="sword" id="sword" size="2" value="${unitPopValues.sword}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="axe" id="axe" size="2" value="${unitPopValues.axe}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="archer" id="archer" size="2" value="${unitPopValues.archer}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="spy" id="spy" size="2" value="${unitPopValues.spy}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="light" id="light" size="2" value="${unitPopValues.light}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="marcher" id="marcher" size="2" value="${unitPopValues.marcher}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="heavy" id="heavy" size="2" value="${unitPopValues.heavy}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="ram" id="ram" size="2" value="${unitPopValues.ram}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="catapult" id="catapult" size="2" value="${unitPopValues.catapult}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="knight" id="knight" size="2" value="${unitPopValues.knight}"></td>
                            <td align="center"><input type="text" data-pop="0" onchange="SettingsManager.save();" name="snob" id="snob" size="2" value="${unitPopValues.snob}"></td>
                            <td align="center"><input type="text" data-pop="1" onchange="SettingsManager.save();" name="militia" id="militia" size="2" value="${unitPopValues.militia}"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    },

    buildStackListTab() {
        return `
            <div id="stackList">
                <div style="width:600px;margin:30px;">
                    <h1>Выбрано деревень: <span id="countSelectedVillages">0</span></h1>
                    <hr>
                    <p><textarea rows="${Math.max(selectedVillages.length + 1, 10)}" style="width:590px;max-height:155px;overflow-y:auto;" id="villageList" value=""></textarea></p>
                    <hr>
                    <p><textarea rows="${Math.max(selectedVillages.length + 4, 10)}" style="width:590px;max-height:155px;overflow-y:auto;" id="villageListBB" value=""></textarea></p>
                    <br />
                </div>
            </div>
        `;
    },

    buildImportExportTab() {
        return `
            <div id="importExport">
                <div style="width:600px;margin:30px;">
                    <h1>Экспорт данных</h1>
                    <hr>
                    <p><a href="#" class="btn btn-default" id="exportBtn">Экспортировать игроков</a></p>
                    <hr>
                    <h1>Импорт данных</h1>
                    <p><textarea rows="3" style="width:590px;max-height:155px;overflow-y:auto;" id="importData" value=""></textarea></p>
                    <p><a href="#" class="btn btn-default" id="importBtn">Импортировать игроков</a></p>
                    <hr>
                    <br />
                </div>
            </div>
        `;
    },

    setupEventListeners() {
        $("#checkAllWT").click(function () { $('input:checkbox[id^="checkMapWT"]').not(this).prop('checked', this.checked); });
        $("#checkAllWTMini").click(function () { $('input:checkbox[id^="checkWTMini"]').not(this).prop('checked', this.checked); });

        var inputLeft = document.getElementById("input-left");
        var inputRight = document.getElementById("input-right");
        var thumbLeft = document.querySelector(".slider > .thumb.left");
        var thumbRight = document.querySelector(".slider > .thumb.right");
        var range = document.querySelector(".slider > .range");

        function setLeftValue() {
            var _this = inputLeft, min = parseInt(_this.min), max = parseInt(_this.max);
            _this.value = Math.min(parseInt(_this.value), parseInt(inputRight.value) - 1);
            var percent = ((_this.value - min) / (max - min)) * 100;
            thumbLeft.style.left = percent + "%"; range.style.left = percent + "%";
            $(".track").css('background-image', `linear-gradient(to right, #75FFFF, black ${(minimum / bigStack) * 100}%, black ${inputLeft.value - 10}%, red ${inputLeft.value}%, red ${inputRight.value}%, yellow ${parseInt(inputRight.value) + 10}%, yellow 95%, green)`);
            smallStack = Math.round(bigStack * (percent / 100));
            $("#smallStack").val(smallStack);
        }

        function setRightValue() {
            var _this = inputRight, min = parseInt(_this.min), max = parseInt(_this.max);
            _this.value = Math.max(parseInt(_this.value), parseInt(inputLeft.value) + 1);
            var percent = ((_this.value - min) / (max - min)) * 100;
            thumbRight.style.right = (100 - percent) + "%"; range.style.right = (100 - percent) + "%";
            $(".track").css('background-image', `linear-gradient(to right, #75FFFF, black ${(minimum / bigStack) * 100}%, black ${inputLeft.value - 10}%, red ${inputLeft.value}%, red ${inputRight.value}%, yellow ${parseInt(inputRight.value) + 10}%, yellow 95%, green)`);
            mediumStack = Math.round(bigStack * (percent / 100));
            $("#mediumStack").val(mediumStack);
        }

        setLeftValue(); setRightValue();
        inputLeft.addEventListener("input", setLeftValue); inputRight.addEventListener("input", setRightValue);
        inputLeft.addEventListener("mouseover", () => thumbLeft.classList.add("hover"));
        inputLeft.addEventListener("mouseout", () => thumbLeft.classList.remove("hover"));
        inputLeft.addEventListener("mousedown", () => thumbLeft.classList.add("active"));
        inputLeft.addEventListener("mouseup", () => { thumbLeft.classList.remove("active"); SettingsManager.save(); });
        inputRight.addEventListener("mouseover", () => thumbRight.classList.add("hover"));
        inputRight.addEventListener("mouseout", () => thumbRight.classList.remove("hover"));
        inputRight.addEventListener("mousedown", () => thumbRight.classList.add("active"));
        inputRight.addEventListener("mouseup", () => { thumbRight.classList.remove("active"); SettingsManager.save(); });
        $(".multi-range-slider, .slider, input[type=range]").on('mousedown touchstart', (e) => e.stopPropagation());

        $("#toggleIcon").click(() => UIManager.toggleUI());
        $("#playerSettingsButton").click(() => UIManager.displayCategory('playerSettings'));
        $("#stackSizeButton").click(() => UIManager.displayCategory('stackSize'));
        $("#stackListButton").click(() => UIManager.displayCategory('stackList'));
        $("#importExportButton").click(() => UIManager.displayCategory('importExport'));
        $("#redrawMapBtn").click((e) => { e.preventDefault(); saveSettingsAndRedraw(); });
        $(document).on('click', '#exportBtn', (e) => { e.preventDefault(); exportData(); });
        $(document).on('click', '#importBtn', (e) => { e.preventDefault(); importData(); });
    },

    setInitialValues() {
        $("#emptyStack").val(minimum); $("#smallStack").val(smallStack); $("#mediumStack").val(mediumStack); $("#bigStack").val(bigStack);
        $("#input-left").val(Math.floor(smallStack / bigStack * 100));
        $("#input-right").val(Math.floor(mediumStack / bigStack * 100));
        this.displayCategory("playerSettings");
    },

    displayCategory(category) {
        const allCategories = ["stackList", "stackSize", "playerSettings", "importExport"];
        $(`#${category}`).show();
        $(`#${category}Button`).attr("class", "btn evt-cancel-btn btn-confirm-yes");
        allCategories.filter(c => c !== category).forEach(c => {
            $(`#${c}`).hide();
            $(`#${c}Button`).attr("class", "btn evt-confirm-btn btn-confirm-no");
        });
    },

    toggleUI() {
        const icon = $('#toggleIcon');
        icon.attr('src', icon.attr('src').includes('minus.png') ? 'graphic/plus.png' : 'graphic/minus.png');
        $('#toggleUi, #titleOverwatch').toggle();
    }
};

var DataManager = {
    async fetchPlayerIDs() {
        const membersDef = await $.get("/game.php?screen=ally&mode=members_defense");
        options = $(membersDef).find('.input-nicer option:not(:first)');
        playerIDs = options.map((_, option) => option.value).get();
        urls = playerIDs.map(id => `/game.php?screen=ally&mode=members_defense&player_id=${id}`);
    },

    async fetchBuildingIDs() {
        const membersBuildings = await $.get("/game.php?screen=ally&mode=members_buildings");
        const buildingOptions = $(membersBuildings).find('.input-nicer option:not(:first)');
        const playerBuildingIDs = buildingOptions.map((_, option) => option.value).get();
        buildingUrls = playerBuildingIDs.map(id => `/game.php?screen=ally&mode=members_buildings&player_id=${id}`);
    },

    async fetchAllData() {
        const container = $("#contentContainer")[0] ? $("#contentContainer") : $("#mobileHeader");
        const width = container[0].clientWidth;
        container.eq(0).prepend(`
            <div id="progressbar" class="progress-bar progress-bar-alive">
                <span id="count" class="label">0/${urls.length}</span>
                <div id="progress"><span id="count2" class="label" style="width: ${width}px;">0/${urls.length}</span></div>
            </div>`);
        const defenseData = await this.staggeredGetAll(urls, this.processDefenseData.bind(this), 'Войска');
        const buildingData = await this.staggeredGetAll(buildingUrls, this.processBuildingData.bind(this), 'Здания');
        $("#progressbar").remove();
        this.combineData(defenseData, buildingData);
        UIManager.createOverview();
        jscolor.install();
        this.setupMapInterceptors();
        recalculate();
        MapRenderer.makeMap();
    },

    staggeredGetAll(urls, onLoad, label) {
        return new Promise((resolve, reject) => {
            let numDone = 0, lastRequestTime = 0;
            const results = [];
            const loadNext = () => {
                if (numDone === urls.length) return resolve(results);
                const now = Date.now();
                if (now - lastRequestTime < 200) return setTimeout(loadNext, 200 - (now - lastRequestTime));
                $("#progress").css("width", `${(numDone + 1) / urls.length * 100}%`);
                $("#count, #count2").text(`${label}: ${numDone + 1}/${urls.length}`);
                lastRequestTime = now;
                $.get(urls[numDone]).done(data => {
                    try { results[numDone] = onLoad(numDone, data); numDone++; loadNext(); } catch (e) { reject(e); }
                }).fail(reject);
            };
            loadNext();
        });
    },

    processDefenseData(i, data) {
        const playerName = $(data).find(".input-nicer option:selected").text().trim();
        const tribeName = $(data).find("#content_value h2")[0].innerText.split('(')[0].trim();
        const hasIncomings = $(data).find('#ally_content img[src*="unit/att.webp"]').length > 0;
        const attackCount = hasIncomings ? $(data).find(".table-responsive table tr:first th:last")[0].innerText.replace(/[^0-9]/g, '') : "Попроси игрока открыть доступ к атакам";
        const playerVillages = this.parseVillages(data, hasIncomings, attackCount);
        return { playerID: playerIDs[i], tribeName, playerName, attackCount, playerVillages };
    },

    parseVillages(data, hasIncomings, attackCount) {
        const villages = [];
        const table = $(data).find(".table-responsive table tr:not(:first)");
        for (let i = 0; i < table.length / 2; i++) {
            const coordinate = table[i * 2].children[0].innerText.match(/\d+\|\d+/)[0];
            const unitsInVillage = {}, unitsEnroute = {};
            let currentPop = 0, totalPop = 0;
            game_data.units.forEach((unit, j) => {
                unitsInVillage[unit] = table[i * 2].children[j + 3].innerText.trim();
                unitsEnroute[unit] = table[i * 2 + 1].children[j + 1].innerText.trim() === "?" ? 0 : table[i * 2 + 1].children[j + 1].innerText.trim();
                if (table[i * 2 + 1].children[j + 1].innerText.trim() === "?") attackCount = "Не открыты нужные настройки";
                currentPop += unitsInVillage[unit] * unitPopValues[unit];
                totalPop += (unitsInVillage[unit] * unitPopValues[unit]) + (parseInt(unitsEnroute[unit]) * unitPopValues[unit]);
            });
            const attacksToVillage = hasIncomings ? table[i * 2].children[3 + game_data.units.length].innerText.trim() : "---";
            villages.push({ coordinate, currentPop, totalPop, attacksToVillage, unitsInVillage, unitsEnroute });
        }
        return villages;
    },

    processBuildingData(j, buildingTable) {
        const villages = [];
        const hasWT = $(buildingTable).find('#ally_content img[src*="buildings/watchtower.webp"]').length > 0;
        const cellIndex = hasWT ? $(buildingTable).find('#ally_content img[src*="buildings/watchtower.webp"]').parent().index() : -1;
        const wallIndex = hasWT ? $(buildingTable).find('#ally_content img[src*="buildings/wall.webp"]').parent().index() : -1;
        const rows = $(buildingTable).find('#ally_content tr:nth-child(n+2)');
        rows.each((r, row) => {
            const coordinate = $(row).children(0).text().match(/\d+\|\d+/)[0];
            villages.push({
                coordinate,
                watchtower: hasWT ? (parseInt($($(row).find("td")[cellIndex]).text().trim()) || 0) : 0,
                wall: hasWT ? parseInt($($(row).find("td")[wallIndex]).text().trim()) : parseInt($(row).children().last().text().trim())
            });
        });
        return villages;
    },

    combineData(defenseData, buildingData) {
        playerData = defenseData.map((player, i) => {
            const playerSettings = playerData.find(p => p.playerID === player.playerID);
            const buildings = buildingData[i] || [];
            player.playerVillages.forEach(village => {
                const build = buildings.find(b => b.coordinate === village.coordinate);
                village.watchtower = build ? build.watchtower : 0;
                village.wall = build ? build.wall : "---";
            });
            return { ...playerSettings, ...player };
        });
    },

    setupMapInterceptors() {
        const originalReceivedInfo = TWMap.popup.receivedPopupInformationForSingleVillage;
        TWMap.popup.receivedPopupInformationForSingleVillage = function (e) {
            originalReceivedInfo.call(TWMap.popup, e);
            if (Object.keys(e).length > 0) MapRenderer.makeOutput(e);
        };
        const originalDisplayForVillage = TWMap.popup.displayForVillage;
        TWMap.popup.displayForVillage = function (e, a, t) {
            originalDisplayForVillage.call(TWMap.popup, e, a, t);
            if (Object.keys(e).length > 0) MapRenderer.makeOutput(e);
        };
    }
};

var SettingsManager = {
    load() {
        const stored = localStorage.getItem("overwatchSettings");
        if (stored) {
            settingsData = JSON.parse(stored);
            ({ packetSize, minimum, smallStack, mediumStack, bigStack, unitPopValues } = settingsData);
            targetStackSize = bigStack;
            playerData = settingsData.playerSettings;
        } else {
            this.setDefaults();
        }
    },

    setDefaults() {
        // 1 = считать каждого юнита за 1 штуку (не по местам в усадьбе)
        // 0 = не учитывать юнита в деффе
        unitPopValues = {
            spear: 1,
            sword: 1,
            archer: 1,
            axe: 0,
            spy: 0,
            light: 0,
            marcher: 0,
            heavy: 1,
            catapult: 1,
            ram: 0,
            knight: 1,
            militia: 1,
            snob: 0
        };
        packetSize = 1000;   // 1 пакет = 1 000 юнитов (поставь 1, чтобы видеть точное число юнитов)
        minimum = 500;
        smallStack = 5000;
        mediumStack = 12000;
        bigStack = 20000;    // цель: 20 000 юнитов в деревне
        targetStackSize = bigStack;
        this.save();
    },

    save() {
        const playerSettings = playerData.map(player => ({
            color: player.color, opacity: player.opacity, checkedWT: player.checkedWT, checkedWTMini: player.checkedWTMini, playerID: player.playerID
        }));
        localStorage.setItem("overwatchSettings", JSON.stringify({ packetSize, minimum, smallStack, mediumStack, bigStack, playerSettings, unitPopValues }));
        showNotification("Настройки сохранены");
    },

    updateFromUI() {
        Object.keys(unitPopValues).forEach(unit => { unitPopValues[unit] = $(`#${unit}`).val(); });
        playerData.forEach(player => {
            const id = player.playerID.replace(/[\s()]/g, '');
            player.color = $(`#val${id}`).val();
            player.opacity = $(`#alp${id}`).val();
            player.checkedWT = $(`#checkMapWT${id}`).is(":checked");
            player.checkedWTMini = $(`#checkWTMini${id}`).is(":checked");
        });
    }
};

var Calculator = {
    getStackColor(stack) {
        if (stack < minimum) return "rgba(117, 255, 255, 0.5)";
        if (stack < smallStack && stack > minimum) return "rgba(0, 0, 0, 0.5)";
        if (stack > smallStack && stack < mediumStack) return "rgba(255, 0, 0, 0.5)";
        if (stack > mediumStack && stack < bigStack) return "rgba(255, 255, 0, 0.5)";
        if (stack > bigStack) return "rgba(0, 255, 0, 0.5)";
    }
};

var MapRenderer = {
    makeMap() {
        if (!mapOverlay.mapHandler._spawnSector) mapOverlay.mapHandler._spawnSector = mapOverlay.mapHandler.spawnSector;
        mapOverlay.mapHandler.spawnSector = (data, sector) => { mapOverlay.mapHandler._spawnSector(data, sector); this.renderSector(data, sector); };
        mapOverlay.reload();
    },

    renderSector(data, sector) {
        const beginX = sector.x - data.x, endX = beginX + mapOverlay.mapSubSectorSize;
        const beginY = sector.y - data.y, endY = beginY + mapOverlay.mapSubSectorSize;
        for (let x in data.tiles) {
            x = parseInt(x, 10);
            if (x < beginX || x >= endX) continue;
            for (let y in data.tiles[x]) {
                y = parseInt(y, 10);
                if (y < beginY || y >= endY) continue;
                const v = mapOverlay.villages[(data.x + x) * 1000 + (data.y + y)];
                if (v && !$('#mapOverlay_canvas_' + sector.x + '_' + sector.y).length) {
                    const canvas = document.createElement('canvas');
                    canvas.style.position = 'absolute';
                    canvas.width = mapOverlay.map.scale[0] * mapOverlay.map.sectorSize;
                    canvas.height = mapOverlay.map.scale[1] * mapOverlay.map.sectorSize;
                    canvas.style.zIndex = 10;
                    canvas.className = 'mapOverlay_map_canvas';
                    canvas.id = 'mapOverlay_canvas_' + sector.x + '_' + sector.y;
                    const ctx = canvas.getContext('2d'), st_pixel = mapOverlay.map.pixelByCoord(sector.x, sector.y);
                    targetData.forEach(element => {
                        const t = element.coord.split('|'), originXY = mapOverlay.map.pixelByCoord(t[0], t[1]);
                        const originX = (originXY[0] - st_pixel[0]) + mapOverlay.tileSize[0] / 2;
                        const originY = (originXY[1] - st_pixel[1]) + mapOverlay.tileSize[1] / 2;
                        if (t[0] >= sector.x && t[0] < sector.x + 5 && t[1] >= sector.y && t[1] < sector.y + 5) {
                            this.drawLeftTriangle(canvas, originX, originY, Calculator.getStackColor(element.currentStack));
                            this.drawRightTriangle(canvas, originX, originY, Calculator.getStackColor(element.totalStack));
                            if (element.incomingAttacks > 0) this.iconOnMap(images[0], canvas, originX - 19, originY - 12, 15);
                            if (element.wall < 20 || element.wall === "---") this.iconOnMap(images[1], canvas, originX + 7, originY - 12, 15);
                            this.iconOnMap(images[2], canvas, originX - 19, originY + 10, 15);
                            if (element.incomingAttacks > 0) this.textOnMap(element.incomingAttacks, ctx, originX - 5, originY - 8, "white", "10px Arial");
                            if (element.wall < 20 || element.wall === "---") this.textOnMap(element.wall, ctx, originX + 20, originY - 8, "white", "10px Arial");
                            this.textOnMap(Math.floor(element.totalStack / 1000) + "k", ctx, originX - 2, originY + 14, "white", "10px Arial");
                        }
                        if (element.watchtower > 0 && element.checkedWT) this.drawMapTowers(canvas, sector, originX, originY, element.watchtower, element.color, element.opacity);
                    });
                    sector.appendElement(canvas, 0, 0);
                    selectedVillages.forEach(coord => {
                        const t = coord.split('|'), village = TWMap.villages[t[0] * 1000 + t[1]];
                        if (village && village.id) $(`[id="map_village_${village.id}"]`).css({ filter: currentCoords.includes(coord) ? 'brightness(800%) grayscale(100%)' : 'none' });
                    });
                }
            }
        }
        for (let key in mapOverlay.minimap._loadedSectors) {
            const sector = mapOverlay.minimap._loadedSectors[key];
            if (!$('#mapOverlay_topo_canvas_' + key).length) {
                const canvas = document.createElement('canvas');
                canvas.style.position = 'absolute'; canvas.width = '250'; canvas.height = '250'; canvas.style.zIndex = 11;
                canvas.className = 'mapOverlay_topo_canvas'; canvas.id = 'mapOverlay_topo_canvas_' + key;
                targetData.forEach(element => {
                    const t = element.coord.split('|');
                    if (element.watchtower > 0 && element.checkedWTMini) this.drawTopoTowers(canvas, sector, (t[0] - sector.x) * 5 + 3, (t[1] - sector.y) * 5 + 3, element.watchtower, element.color, element.opacity);
                });
                sector.appendElement(canvas, 0, 0);
            }
        }
    },

    drawMapTowers(canvas, sector, x, y, wtLevel, color, opacity) {
        const ctx = canvas.getContext('2d'), wtr = WATCHTOWER_RADIUS[wtLevel - 1];
        ctx.lineWidth = 2; ctx.fillStyle = color; ctx.globalAlpha = opacity; ctx.strokeStyle = color;
        ctx.beginPath(); ctx.ellipse(x, y, wtr * TWMap.map.scale[0], wtr * TWMap.map.scale[1], 0, 0, 2 * Math.PI); ctx.stroke(); ctx.fill(); ctx.closePath();
        ctx.beginPath(); ctx.strokeStyle = "#000000"; ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke(); ctx.closePath();
        ctx.globalAlpha = 1;
    },

    drawTopoTowers(canvas, sector, x, y, wtLevel, color, opacity) {
        const ctx = canvas.getContext('2d');
        ctx.lineWidth = 1; ctx.fillStyle = color; ctx.globalAlpha = opacity; ctx.strokeStyle = color;
        ctx.beginPath(); ctx.arc(x, y, WATCHTOWER_RADIUS[wtLevel - 1] * 5, 0, 2 * Math.PI); ctx.stroke(); ctx.fill(); ctx.closePath();
        ctx.beginPath(); ctx.strokeStyle = "#000000"; ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 2, y + 2); ctx.moveTo(x + 2, y - 2); ctx.lineTo(x - 2, y + 2); ctx.stroke(); ctx.closePath();
        ctx.globalAlpha = 1;
    },

    drawLeftTriangle(canvas, x, y, color) {
        const ctx = canvas.getContext("2d"); ctx.fillStyle = color; ctx.beginPath();
        ctx.moveTo(x - tileWidthX / 2, y - tileWidthY / 2); ctx.lineTo(x + tileWidthX / 2, y - tileWidthY / 2); ctx.lineTo(x - tileWidthX / 2, y + tileWidthY / 2); ctx.fill();
    },

    drawRightTriangle(canvas, x, y, color) {
        const ctx = canvas.getContext("2d"); ctx.fillStyle = color; ctx.beginPath();
        ctx.moveTo(x + tileWidthX / 2, y - tileWidthY / 2); ctx.lineTo(x + tileWidthX / 2, y + tileWidthY / 2); ctx.lineTo(x - tileWidthX / 2, y + tileWidthY / 2); ctx.fill();
    },

    iconOnMap(img, canvas, x, y, size) { canvas.getContext("2d").drawImage(img, x - size / 2, y - size / 2, size, size); },

    textOnMap(text, ctx, x, y, color, font) {
        ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.save();
        ctx.strokeStyle = 'black'; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.miterLimit = 1;
        ctx.strokeText(text, x, y); ctx.fillText(text, x, y); ctx.restore();
    },

    makeOutput(data) {
        $("#overwatch_info").remove();
        const coordinate = data.xy.toString().substring(0, 3) + "|" + data.xy.toString().substring(3, 6);
        const thisData = targetData.filter(coord => coord.coord === coordinate);
        if (thisData.length > 0) {
            const troopsHome = thisData[0].unitsInVillage || {}, troopsEnRoute = thisData[0].unitsEnRoute || {};
            const archersEnabled = game_data.units.includes("archer"), paladinEnabled = game_data.units.includes("knight");
            $(`
                <div id="overwatch_info" style="background-color:#e5d7b2;">
                <h1>Overwatch</h1>
                    <table class='vis' style="width:100%">
                        <tr style="background-color:#c1a264 !important">
                            <th>Overwatch</th>
                            <th><img src="/graphic/unit/unit_spear.webp" alt=""></th><th><img src="/graphic/unit/unit_sword.webp" alt=""></th><th><img src="/graphic/unit/unit_axe.webp" alt=""></th>
                            ${!archersEnabled ? '' : '<th><img src="/graphic/unit/unit_archer.webp" alt=""></th>'}
                            <th><img src="/graphic/unit/unit_spy.webp" alt=""></th><th><img src="/graphic/unit/unit_light.webp" alt=""></th>
                            ${!archersEnabled ? '' : '<th><img src="/graphic/unit/unit_marcher.webp" alt=""></th>'}
                            <th><img src="/graphic/unit/unit_heavy.webp" alt=""></th><th><img src="/graphic/unit/unit_ram.webp" alt=""></th><th><img src="/graphic/unit/unit_catapult.webp" alt=""></th>
                            ${!paladinEnabled ? '' : '<th><img src="/graphic/unit/unit_knight.webp" alt=""></th>'}
                            <th><img src="/graphic/unit/unit_snob.webp" alt=""></th>
                        </tr>
                        ${Object.keys(troopsHome).length > 0 ? '<tr><td>В деревне</td>' + this.makeTroopTds(troopsHome) + '</tr>' : ''}
                        ${Object.keys(troopsEnRoute).length > 0 ? '<tr><td>В пути</td>' + this.makeTroopTds(troopsEnRoute) + '</tr>' : ''}
                    </table>
                <div>
            `).appendTo($('#map_popup'));
        } else {
            $(`<div id="overwatch_info" style="background-color:#e5d7b2;"><h1>Нет данных по этой деревне</h1><div>`).appendTo($('#map_popup'));
        }
    },

    makeTroopTds(troops) {
        const archersEnabled = game_data.units.includes("archer"), paladinEnabled = game_data.units.includes("knight");
        const counts = [troops['spear'], troops['sword'], troops['axe']];
        if (archersEnabled) counts.push(troops['archer']);
        counts.push(troops['spy'], troops['light']);
        if (archersEnabled) counts.push(troops['marcher']);
        counts.push(troops['heavy'], troops['ram'], troops['catapult']);
        if (paladinEnabled) counts.push(troops['knight']);
        counts.push(troops['snob']);
        return counts.map(cnt => `<td>${cnt || cnt === 0 ? cnt : ''}</td>`).join(' ');
    }
};

function showNotification(msg) {
    const x = document.getElementById("overwatchNotification");
    if (!x) return;
    x.innerText = msg; x.className = "show";
    setTimeout(() => x.className = x.className.replace("show", ""), 3000);
}

function numberWithCommas(x) {
    x = x.toString();
    const pattern = /(-?\d+)(\d{3})/;
    while (pattern.test(x)) x = x.replace(pattern, "$1.$2");
    return x;
}

function saveSettingsAndRedraw() { SettingsManager.updateFromUI(); SettingsManager.save(); recalculate(); MapRenderer.makeMap(); }

function recalculate() {
    targetData = [];
    playerData.forEach(player => {
        if (player.playerVillages) {
            player.playerVillages.forEach(village => {
                targetData.push({
                    playerName: player.playerName, tribeName: player.tribeName, coord: village.coordinate,
                    incomingAttacks: village.attacksToVillage, incomingSupports: 0, currentStack: village.currentPop,
                    totalStack: village.totalPop, watchtower: village.watchtower || 0, wall: village.wall || "---",
                    checkedWT: player.checkedWT, checkedWTMini: player.checkedWTMini, color: player.color, opacity: player.opacity,
                    unitsInVillage: village.unitsInVillage, unitsEnRoute: village.unitsEnroute
                });
            });
        }
    });
}

function updateStackSizes() {
    $("#smallStack").val(smallStack); $("#mediumStack").val(mediumStack);
    $("#input-left").val(Math.floor(smallStack / bigStack * 100)); $("#input-right").val(Math.floor(mediumStack / bigStack * 100));
    targetStackSize = bigStack; updateSlider(); SettingsManager.save();
}

function updateSmall(el) { smallStack = el.value; $("#input-left").val(Math.floor(smallStack / bigStack * 100)); updateSlider(); SettingsManager.save(); }
function updateMedium(el) { mediumStack = el.value; $("#input-right").val(Math.floor(mediumStack / bigStack * 100)); updateSlider(); SettingsManager.save(); }

function updateSlider() {
    const range = document.querySelector(".slider > .range"), thumbLeft = document.querySelector(".slider > .thumb.left"), thumbRight = document.querySelector(".slider > .thumb.right");
    range.style.left = (smallStack / bigStack * 100) + "%"; thumbRight.style.right = (100 - (mediumStack / bigStack * 100)) + "%";
    thumbLeft.style.left = (smallStack / bigStack * 100) + "%"; range.style.right = (100 - (mediumStack / bigStack * 100)) + "%";
    $(".track").css('background-image', `linear-gradient(to right, #75FFFF, black ${(minimum / bigStack) * 100}%, black ${$("#input-left").val() - 10}%, red ${$("#input-left").val()}%, red ${$("#input-right").val()}%, yellow ${parseInt($("#input-right").val()) + 10}%, yellow 95%, green)`);
}

function importData() {
    const array = JSON.parse($("#importData").val());
    playerData = playerData.concat(array);
    showNotification("Данные игроков импортированы!");
    UIManager.createOverview();
}

function exportData() {
    navigator.clipboard.writeText(JSON.stringify(playerData));
    showNotification("Данные игроков скопированы в буфер обмена");
}

TWMap.map._handleClick = function (e) {
    const pos = this.coordByEvent(e), coord = pos.join('|'), village = TWMap.villages[pos[0] * 1000 + pos[1]];
    let stacklist = "", stacklistBB = "[table]\n[**]Координаты[||]Игрок[||]Племя[||]Текущий стак[||]Нужно пакетов[/**]\n";
    if (village && village.id) {
        if (!currentCoords.includes(coord)) {
            $(`[id="map_village_${village.id}"]`).css({ filter: 'brightness(800%) grayscale(100%)' });
            selectedVillages.push(coord); currentCoords += coord;
        } else {
            selectedVillages = selectedVillages.filter(v => v !== coord);
            currentCoords = currentCoords.replace(coord, '');
            $(`[id="map_village_${village.id}"]`).css({ filter: 'none' });
        }
        if (targetData) {
            selectedVillages.map(c => targetData.filter(o => o.coord === c)).forEach(element => {
                if (element.length > 0) {
                    const packets = Math.round((targetStackSize - element[0].totalStack) / packetSize);
                    stacklist += `Координаты: ${element[0].coord} - Игрок: ${element[0].playerName} - Племя: ${element[0].tribeName} - Текущий стак: ${numberWithCommas(element[0].totalStack)} - Нужно пакетов: ${packets}\n`;
                    stacklistBB += `[*][coord]${element[0].coord}[/coord][|]${element[0].playerName}[|]${element[0].tribeName}[|]${numberWithCommas(element[0].totalStack)}[|]${packets}\n`;
                }
            });
        }
        stacklistBB += "[/table]";
        $('#villageList').attr('rows', Math.max(selectedVillages.length + 1, 10)).val(stacklist);
        $('#villageListBB').attr('rows', Math.max(selectedVillages.length + 4, 10)).val(stacklistBB);
        $('#countSelectedVillages').text(selectedVillages.length);
    }
    return false;
};

SettingsManager.load();
(async () => {
    await DataManager.fetchPlayerIDs();
    await DataManager.fetchBuildingIDs();
    await DataManager.fetchAllData();
})();
