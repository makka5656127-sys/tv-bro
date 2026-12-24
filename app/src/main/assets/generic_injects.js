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
