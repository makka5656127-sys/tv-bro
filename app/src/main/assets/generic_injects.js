// context menu support
window.addEventListener("touchstart", function(e) {
    window.TVBRO_activeElement = e.target;
    window.TVBRO_touchStartX = e.touches[0].clientX;
    window.TVBRO_touchStartY = e.touches[0].clientY;
});
// the virtual cursor is a mouse for pages in the desktop view: its long press touches nothing
window.addEventListener("mousemove", function(e) {
    window.TVBRO_activeElement = e.target;
}, {capture: true, passive: true});

// ensure allowfullscreen on video iframes for TV fullscreen
(function() {
    var VIDEO_RE = /youtube|youtu\.be|vimeo|vk\.com|vkvideo|rutube|dailymotion|twitch|ok\.ru|coub|kinescope|player|embed|video/i;
    function patchIframe(el) {
        if (!el || el.tagName !== "IFRAME") return;
        var src = el.getAttribute("src") || el.getAttribute("data-src") || "";
        if (src && !VIDEO_RE.test(src)) return;
        if (!el.hasAttribute("allowfullscreen")) el.setAttribute("allowfullscreen", "");
        var allow = el.getAttribute("allow") || "";
        var parts = allow ? allow.split(";").map(function(s) { return s.trim(); }).filter(Boolean) : [];
        if (!/\bfullscreen\b/i.test(allow)) parts.push("fullscreen");
        if (!/\bautoplay\b/i.test(allow)) parts.push("autoplay");
        el.setAttribute("allow", parts.join("; "));
    }
    function scan(root) {
        if (!root || !root.querySelectorAll) return;
        if (root.tagName === "IFRAME") patchIframe(root);
        var list = root.querySelectorAll("iframe");
        for (var i = 0; i < list.length; i++) patchIframe(list[i]);
    }
    scan(document);
    if (typeof MutationObserver !== "undefined") {
        new MutationObserver(function(muts) {
            for (var i = 0; i < muts.length; i++) {
                for (var j = 0; j < muts[i].addedNodes.length; j++) {
                    if (muts[i].addedNodes[j].nodeType === 1) scan(muts[i].addedNodes[j]);
                }
            }
        }).observe(document.documentElement || document, {childList: true, subtree: true});
    }
})();
(function () {
    if (window.__piskotvForcedFs) return;
    window.__piskotvForcedFs = true;

    var cssFsVideo = null;
    var savedCssText = "";

    function exitCssFs() {
        if (!cssFsVideo) return;
        cssFsVideo.style.cssText = savedCssText;
        cssFsVideo = null;
        savedCssText = "";
    }

    function enterCssFs(v) {
        if (cssFsVideo === v) {
            exitCssFs();
            return;
        }
        exitCssFs();
        savedCssText = v.style.cssText || "";
        cssFsVideo = v;
        v.style.cssText = (savedCssText ? savedCssText + ";" : "") +
            "position:fixed!important;inset:0!important;top:0!important;left:0!important;" +
            "width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;" +
            "z-index:2147483647!important;background:#000!important;object-fit:contain!important;margin:0!important;";
    }

    function findVideoAtPoint(x, y) {
        var videos = Array.prototype.slice.call(document.querySelectorAll("video"));
        var best = null;
        var bestScore = 0;
        for (var i = 0; i < videos.length; i++) {
            var v = videos[i];
            var r = v.getBoundingClientRect();
            if (r.width < 160 || r.height < 100) continue;
            var inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            if (!inside) continue;
            var area = r.width * r.height;
            var score = (!v.paused ? 1e9 : 0) + area;
            if (score > bestScore) {
                bestScore = score;
                best = v;
            }
        }
        return best;
    }

    document.addEventListener("dblclick", function (e) {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            return;
        }
        if (cssFsVideo) {
            exitCssFs();
            return;
        }
        var v = findVideoAtPoint(e.clientX, e.clientY);
        if (!v) return;
        var req = v.requestFullscreen || v.webkitRequestFullscreen;
        if (req) {
            try {
                var p = req.call(v);
                if (p && typeof p.catch === "function") {
                    p.catch(function () { enterCssFs(v); });
                }
            } catch (_) {
                enterCssFs(v);
            }
        } else {
            enterCssFs(v);
        }
    }, false);

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && cssFsVideo) exitCssFs();
    }, false);
})();
