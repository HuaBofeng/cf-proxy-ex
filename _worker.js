export default {
    async fetch(request) {
        const url = new URL(request.url);
        thisProxyServerUrlHttps = `${url.protocol}//${url.hostname}/`;
        thisProxyServerUrlHttps_noSlash = `${url.protocol}//${url.hostname}`;
        thisProxyServerUrl_hostOnly = url.host;
        return await handleRequest(request);
    }
}

const str = "/";
const lastVisitProxyCookie = "__PROXY_VISITEDSITE__";
const passwordCookieName = "__PROXY_PWD__";
const proxyHintCookieName = "__PROXY_HINT__";
const password = "526640";
const showPasswordPage = true;
const replaceUrlObj = "__location__yproxy__";

const URL_REGEX = /(https?:\/\/[^\s'"]+)/g;
const PROXY_COOKIE_PREFIXES = [
    lastVisitProxyCookie + "=",
    passwordCookieName + "=",
    proxyHintCookieName + "=",
];
const HEADERS_TO_DELETE = [
    "Content-Security-Policy", "Content-Security-Policy-Report-Only",
    "Permissions-Policy", "Permissions-Policy-Report-Only",
    "Cross-Origin-Embedder-Policy", "Cross-Origin-Embedder-Policy-Report-Only",
    "Cross-Origin-Resource-Policy", "Cross-Origin-Resource-Policy-Report-Only",
];
const MAX_BODY_BUFFER_BYTES = 2 * 1024 * 1024;

function b64encodeUtf8(s) {
    const bytes = new TextEncoder().encode(s);
    let bin = "";
    const CHUNK = 8192;
    for (let i = 0; i < bytes.length; i += CHUNK) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(bin);
}

var thisProxyServerUrlHttps;
var thisProxyServerUrlHttps_noSlash;
var thisProxyServerUrl_hostOnly;

const proxyHintInjection = `

function toEntities(str) {
return str.split("").map(ch => \`&#\${ch.charCodeAt(0)};\`).join("");
}

setTimeout(() => {
var hint = \`
Warning: You are currently using a web proxy, so do not log in to any website. Click to close this hint. For further details, please visit the link below.
警告：您当前正在使用网络代理，请勿登录任何网站。单击关闭此提示。详情请见以下链接。
\`;

if (document.readyState === 'complete' || document.readyState === 'interactive') {
document.body.insertAdjacentHTML(
  'afterbegin', 
  \`<div style="position:fixed;left:0px;top:0px;width:100%;margin:0px;padding:0px;display:block;z-index:99999999999999999999999;user-select:none;cursor:pointer;" id="__PROXY_HINT_DIV__" onclick="document.getElementById('__PROXY_HINT_DIV__').remove();">
    <span style="position:relative;display:block;width:calc(100% - 20px);min-height:30px;font-size:14px;color:yellow;background:rgb(180,0,0);text-align:center;border-radius:5px;padding-left:10px;padding-right:10px;padding-top:1px;padding-bottom:1px;">
      \${toEntities(hint)}
      <br>
      <a href="https://github.com/1234567Yang/cf-proxy-ex/" style="color:rgb(250,250,180);">https://github.com/1234567Yang/cf-proxy-ex/</a>
    </span>
  </div>
  \`
);
}else{
alert(hint + "https://github.com/1234567Yang/cf-proxy-ex");
}
}, 5000);

`;

const httpRequestInjection = `

var nowURL = new URL(window.location.href);
var proxy_host = nowURL.host;
var proxy_protocol = nowURL.protocol;
var proxy_host_with_schema = proxy_protocol + "//" + proxy_host + "/";

Object.defineProperty(window, 'original_website_url_str', {
    get: function() {
        return window.location.href.substring(proxy_host_with_schema.length);
    }
});

Object.defineProperty(window, 'original_website_url', {
    get: function() {
        return new URL(original_website_url_str);
    }
});

Object.defineProperty(window, 'original_website_host', {
    get: function() {
        var h = original_website_url_str.substring(original_website_url_str.indexOf("://") + "://".length);
        return h.split('/')[0];
    }
});

Object.defineProperty(window, 'original_website_host_with_schema', {
    get: function() {
        return original_website_url_str.substring(0, original_website_url_str.indexOf("://")) + "://" + original_website_host + "/";
    }
});

function b64decodeUtf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}

function changeURL(relativePath) {
    if (relativePath == null) return null;

    let relativePath_str = "";
    if (relativePath instanceof URL) {
        relativePath_str = relativePath.href;
    } else {
        relativePath_str = relativePath.toString();
    }

    try {
      if (/^(blob|data|about|javascript|mailto|tel|sms|chrome|edge|chrome-extension|moz-extension):/i.test(relativePath_str))
        return relativePath_str;
    } catch {
        console.log("Change URL Error **************************************:");
        console.log(relativePath_str);
        console.log(typeof relativePath_str);
        return relativePath_str;
    }

    var pathAfterAdd = "";

    try {
        let startWithLs = [proxy_host_with_schema, proxy_host + "/", proxy_host]

        startWithLs.forEach(x => {
            if (relativePath_str.startsWith(x)) relativePath_str = relativePath_str.substring(x.length);
        });
        startWithLs.forEach(x => {
            x = "/" + x;
            if (relativePath_str.startsWith(x)) relativePath_str = relativePath_str.substring(x.length);
        });

        let enhancedStartRm = [original_website_host_with_schema.substring(0, original_website_host_with_schema.length - 1), original_website_host]
        enhancedStartRm.forEach(x => {
            x = "/" + x;
            if (relativePath_str.startsWith(x)) relativePath_str = relativePath_str.substring(x.length);
        });
    } catch {
    }
    try {
        var absolutePath = new URL(relativePath_str, original_website_url_str).href;
        absolutePath = absolutePath.replaceAll(window.location.href, original_website_url_str);
        absolutePath = absolutePath.replaceAll(encodeURI(window.location.href), encodeURI(original_website_url_str));
        absolutePath = absolutePath.replaceAll(encodeURIComponent(window.location.href), encodeURIComponent(original_website_url_str));

        absolutePath = absolutePath.replaceAll(proxy_host, original_website_host);
        absolutePath = absolutePath.replaceAll(encodeURI(proxy_host), encodeURI(original_website_host));
        absolutePath = absolutePath.replaceAll(encodeURIComponent(proxy_host), encodeURIComponent(original_website_host));

        absolutePath = proxy_host_with_schema + absolutePath;
        absolutePath = pathAfterAdd + absolutePath;

        return absolutePath;
    } catch (e) {
        console.log("Exception occured: " + e.message + original_website_url_str + "   " + relativePath_str);
        return relativePath_str;
    }
}

function getOriginalUrl(url) {
    if (url == null) return null;
    if (url.startsWith(proxy_host_with_schema)) return url.substring(proxy_host_with_schema.length);
    return url;
}

function networkInject() {
    var originalOpen = XMLHttpRequest.prototype.open;
    var originalFetch = window.fetch;
    XMLHttpRequest.prototype.open = function (method, url, async, user, password) {
        console.log("Original: " + url);
        url = changeURL(url);
        console.log("R:" + url);
        return originalOpen.apply(this, arguments);
    };

    window.fetch = function (input, init) {
        var url;
        if (typeof input === 'string') {
            url = input;
        } else if (input instanceof Request) {
            url = input.url;
        } else {
            url = input;
        }
        url = changeURL(url);
        console.log("R:" + url);
        if (typeof input === 'string') {
            return originalFetch(url, init);
        } else {
            const newRequest = new Request(url, input);
            return originalFetch(newRequest, init);
        }
    };

    console.log("NETWORK REQUEST METHOD INJECTED");
}

function windowOpenInject() {
    const originalOpen = window.open;
    window.open = function (url, name, specs) {
        let modifiedUrl = changeURL(url);
        return originalOpen.call(window, modifiedUrl, name, specs);
    };
    console.log("WINDOW OPEN INJECTED");
}

function appendChildInject() {
    const originalAppendChild = Node.prototype.appendChild;
    Node.prototype.appendChild = function (child) {
        try {
            if (child.src) {
                child.src = changeURL(child.src);
            }
            if (child.href) {
                child.href = changeURL(child.href);
            }
        } catch {
        }
        return originalAppendChild.call(this, child);
    };
    console.log("APPEND CHILD INJECTED");
}

function elementPropertyInject() {
    const originalSetAttribute = HTMLElement.prototype.setAttribute;
    HTMLElement.prototype.setAttribute = function (name, value) {
        if (name == "src" || name == "href" || name == "action") {
            value = changeURL(value);
        }
        originalSetAttribute.call(this, name, value);
    };

    const originalGetAttribute = HTMLElement.prototype.getAttribute;
    HTMLElement.prototype.getAttribute = function (name) {
        const val = originalGetAttribute.call(this, name);
        if (name == "src" || name == "href" || name == "action") {
            return getOriginalUrl(val);
        }
        return val;
    };

    console.log("ELEMENT PROPERTY (get/set attribute) INJECTED");

    const setList = [
        [HTMLAnchorElement, "href"],
        [HTMLScriptElement, "src"],
        [HTMLImageElement, "src"],
        [HTMLLinkElement, "href"],
        [HTMLIFrameElement, "src"],
        [HTMLVideoElement, "src"],
        [HTMLAudioElement, "src"],
        [HTMLSourceElement, "src"],
        [HTMLObjectElement, "data"],
        [HTMLFormElement, "action"],
    ];

    for (const [whichElement, whichProperty] of setList) {
        if (!whichElement || !whichElement.prototype) continue;
        const descriptor = Object.getOwnPropertyDescriptor(whichElement.prototype, whichProperty);
        if (!descriptor) continue;

        Object.defineProperty(whichElement.prototype, whichProperty, {
            get: function () {
                const real = descriptor.get.call(this);
                return getOriginalUrl(real);
            },
            set: function (val) {
                descriptor.set.call(this, changeURL(val));
            },
            configurable: true,
        });

        console.log("Hooked " + whichElement.name + " " + whichProperty);
    }

    console.log("ELEMENT PROPERTY (src / href) INJECTED");
}

class ProxyLocation {
    constructor(originalLocation) {
        this.originalLocation = originalLocation;
    }

    reload(forcedReload) {
        this.originalLocation.reload(forcedReload);
    }

    replace(url) {
        this.originalLocation.replace(changeURL(url));
    }

    assign(url) {
        this.originalLocation.assign(changeURL(url));
    }

    get href() {
        return original_website_url_str;
    }

    set href(url) {
        this.originalLocation.href = changeURL(url);
    }

    get protocol() {
        return original_website_url.protocol;
    }

    set protocol(value) {
        original_website_url.protocol = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get host() {
        return original_website_url.host;
    }

    set host(value) {
        original_website_url.host = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get hostname() {
        return original_website_url.hostname;
    }

    set hostname(value) {
        original_website_url.hostname = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get port() {
        return original_website_url.port;
    }

    set port(value) {
        original_website_url.port = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get pathname() {
        return original_website_url.pathname;
    }

    set pathname(value) {
        original_website_url.pathname = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get search() {
        return original_website_url.search;
    }

    set search(value) {
        original_website_url.search = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get hash() {
        return original_website_url.hash;
    }

    set hash(value) {
        original_website_url.hash = value;
        this.originalLocation.href = proxy_host_with_schema + original_website_url.href;
    }

    get origin() {
        return original_website_url.origin;
    }

    toString() {
        return this.originalLocation.href;
    }
}

function documentLocationInject() {
    Object.defineProperty(document, 'URL', {
        get: function () {
            return original_website_url_str;
        },
        set: function (url) {
            document.URL = changeURL(url);
        }
    });

    Object.defineProperty(document, '${replaceUrlObj}', {
        get: function () {
            return new ProxyLocation(window.location);
        },
        set: function (url) {
            window.location.href = changeURL(url);
        }
    });
    console.log("LOCATION INJECTED");
}

function windowLocationInject() {
    Object.defineProperty(window, '${replaceUrlObj}', {
        get: function () {
            return new ProxyLocation(window.location);
        },
        set: function (url) {
            window.location.href = changeURL(url);
        }
    });
    console.log("WINDOW LOCATION INJECTED");
}

function safeFallbackLocationInject() {
    Object.defineProperty(Object.prototype, '${replaceUrlObj}', {
        get: function () {
            console.log("*** GET SAFE FALLBACK CALLED ***");
            return this == null ? undefined : this.location;
        },
        set: function (value) {
            console.log("*** SET SAFE FALLBACK CALLED ***");
            if (this != null) this.location = value;
        },
        configurable: true,
        enumerable: false
    });
    console.log("OBJECT PROTOTYPE LOCATION FALLBACK INJECTED");
}

function historyInject() {
    const originalPushState = History.prototype.pushState;
    const originalReplaceState = History.prototype.replaceState;
    const originalBack = History.prototype.back;
    const originalForward = History.prototype.forward;
    const originalGo = History.prototype.go;

    History.prototype.pushState = function (state, title, url) {
        if (!url) return;

        if (url.startsWith("/" + original_website_url.href)) url = url.substring(("/" + original_website_url.href).length);
        if (url.startsWith("/" + original_website_url.href.substring(0, original_website_url.href.length - 1))) url = url.substring(("/" + original_website_url.href).length - 1);

        var u = changeURL(url);
        return originalPushState.apply(this, [state, title, u]);
    };

    History.prototype.replaceState = function (state, title, url) {
        console.log("History url started: " + url);
        if (!url) return;

        let url_str = url.toString();

        if (url_str.startsWith("/" + original_website_url.href)) url_str = url_str.substring(("/" + original_website_url.href).length);
        if (url_str.startsWith("/" + original_website_url.href.substring(0, original_website_url.href.length - 1))) url_str = url_str.substring(("/" + original_website_url.href).length - 1);

        if (url_str.startsWith("/" + original_website_url.href.replace("://", ":/"))) url_str = url_str.substring(("/" + original_website_url.href.replace("://", ":/")).length);
        if (url_str.startsWith("/" + original_website_url.href.substring(0, original_website_url.href.length - 1).replace("://", ":/"))) url_str = url_str.substring(("/" + original_website_url.href).replace("://", ":/").length - 1);

        var u = changeURL(url_str);
        console.log("History url changed: " + u);
        return originalReplaceState.apply(this, [state, title, u]);
    };

    History.prototype.back = function () {
        return originalBack.apply(this);
    };

    History.prototype.forward = function () {
        return originalForward.apply(this);
    };

    History.prototype.go = function (delta) {
        return originalGo.apply(this, [delta]);
    };

    console.log("HISTORY INJECTED");
}

const rawGetAttr = Element.prototype.getAttribute;
const rawSetAttr = Element.prototype.setAttribute;

function obsPage() {
    const observer = new MutationObserver(function (mutations) {
        const seen = new Set();
        for (const m of mutations) {
            if (m.type === "childList") {
                m.addedNodes.forEach(node => traverseAndConvert(node, seen));
            } else if (m.type === "attributes" && !seen.has(m.target)) {
                seen.add(m.target);
                processElement(m.target);
            }
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "href", "action", "formaction", "srcset", "imagesrcset", "poster", "data", "integrity"]
    });
    console.log("OBSERVING THE WEBPAGE...");
}

function processElement(el) {
    removeIntegrityAttributesFromElement(el);
    covToAbs(el);
}

function traverseAndConvert(node, seen) {
    if (!(node instanceof HTMLElement)) return;
    seen = seen || new Set();
    if (!seen.has(node)) { seen.add(node); processElement(node); }
    node.querySelectorAll("*").forEach(child => {
        if (!seen.has(child)) { seen.add(child); processElement(child); }
    });
}

function convertAttr(element, name, converter) {
    if (!element.hasAttribute(name)) return;
    const raw = rawGetAttr.call(element, name);
    let newVal;
    try {
        newVal = converter(raw);
    } catch (e) {
        console.log("Exception occured: " + e.message + "   " + raw);
        return;
    }
    if (newVal == null || newVal === raw) return;
    rawSetAttr.call(element, name, newVal);
}

function convertSrcset(srcset) {
    const isWs = c => c.trim() === "";

    const n = srcset.length;
    const out = [];
    let i = 0;

    while (i < n) {
        while (i < n && (isWs(srcset[i]) || srcset[i] === ",")) i++;
        if (i >= n) break;

        let j = i;
        while (j < n && !isWs(srcset[j])) j++;
        let url = srcset.slice(i, j);
        let desc = "";

        if (url.endsWith(",")) {
            url = url.replace(/,+$/, "");
        } else {
            let k = srcset.indexOf(",", j);
            if (k === -1) k = n;
            desc = srcset.slice(j, k).trim();
            j = k + 1;
        }

        out.push(desc ? changeURL(url) + " " + desc : changeURL(url));
        i = j;
    }

    return out.join(", ");
}

function covToAbs(element) {
    if (!(element instanceof HTMLElement)) return;
    const tag = element.tagName;

    convertAttr(element, "href", changeURL);
    convertAttr(element, "src", changeURL);

    if (tag === "FORM") convertAttr(element, "action", changeURL);
    if (tag === "BUTTON" || tag === "INPUT") convertAttr(element, "formaction", changeURL);
    if (tag === "IMG" || tag === "SOURCE") convertAttr(element, "srcset", convertSrcset);
    if (tag === "LINK") convertAttr(element, "imagesrcset", convertSrcset);
    if (tag === "VIDEO") convertAttr(element, "poster", changeURL);
    if (tag === "OBJECT") convertAttr(element, "data", changeURL);
}

function removeIntegrityAttributesFromElement(element) {
    if (element.hasAttribute('integrity')) {
        element.removeAttribute('integrity');
    }
}

function loopAndConvertToAbs() {
    for (var ele of document.querySelectorAll('*')) {
        removeIntegrityAttributesFromElement(ele);
        covToAbs(ele);
    }
    console.log("LOOPED EVERY ELEMENT");
}

function covScript() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
        covToAbs(scripts[i]);
    }
}

networkInject();
windowOpenInject();
elementPropertyInject();
appendChildInject();
documentLocationInject();
windowLocationInject();
safeFallbackLocationInject();
historyInject();

window.addEventListener('load', () => {
    loopAndConvertToAbs();
    console.log("CONVERTING SCRIPT PATH");
    obsPage();
    covScript();
});
console.log("WINDOW ONLOAD EVENT ADDED");

window.addEventListener('error', event => {
    var element = event.target || event.srcElement;
    if (element.tagName === 'SCRIPT') {
        console.log("Found problematic script:", element);
        if (element.alreadyChanged) {
            console.log("this script has already been injected, ignoring this problematic script...");
            return;
        }
        removeIntegrityAttributesFromElement(element);
        covToAbs(element);

        var newScript = document.createElement("script");
        newScript.src = element.src;
        newScript.async = element.async;
        newScript.defer = element.defer;
        newScript.alreadyChanged = true;

        document.head.appendChild(newScript);
        console.log("New script added:", newScript);
    }
}, true);
console.log("WINDOW CORS ERROR EVENT ADDED");

`;

const htmlCovPathInjectFuncName = "parseAndInsertDoc";
const htmlCovPathInject = `
function ${htmlCovPathInjectFuncName}(htmlString) {
  const parser = new DOMParser();
  const tempDoc = parser.parseFromString(htmlString, 'text/html');
  const allElements = tempDoc.querySelectorAll('*');

  allElements.forEach(element => {
    covToAbs(element);
    removeIntegrityAttributesFromElement(element);

    if (element.tagName === 'SCRIPT') {
      if (element.textContent && !element.src) {
          element.textContent = replaceContentPaths(element.textContent);
      }
    }
  
    if (element.tagName === 'STYLE') {
      if (element.textContent) {
          element.textContent = replaceContentPaths(element.textContent);
      }
    }
  });

  let modifiedHtml = tempDoc.documentElement.outerHTML;

  let charset = modifiedHtml.match(/content="text\\/html;\\s*charset=[^"]*"/);
  console.log(charset);
  if(charset != null && charset.length !== 0){
    modifiedHtml = modifiedHtml.replace(charset[0], "content='text/html;charset=utf-8'");
  }

  document.open();
  document.write('<!DOCTYPE html>' + modifiedHtml);
  document.close();
}

var __URL_REGEX_CLIENT = new RegExp(\`(https?:\\\\/\\\\/[^\s'"]+)\`, 'g');
function replaceContentPaths(content){
  content = content.replaceAll(__URL_REGEX_CLIENT, (match) => {
    if (match.startsWith("http://www.w3.org/") || match.startsWith("https://www.w3.org/")) return match;
    
    if (match.startsWith("http")) {
      return proxy_host_with_schema + match;
    } else {
      return proxy_host + "/" + match;
    }
  });
  return content;
}
`;

const mainPage = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Console · 入口</title>
<style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html,body{height:100%}
    body{
        font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
        background:radial-gradient(1200px 800px at 20% -10%,#123a6b 0%,#0a1a33 45%,#060d1a 100%);
        color:#e6f0ff;
        min-height:100vh;
        padding:24px;
        overflow-x:hidden;
        position:relative;
    }
    body::before{
        content:"";
        position:fixed;inset:0;
        background-image:
            linear-gradient(rgba(64,158,255,.06) 1px,transparent 1px),
            linear-gradient(90deg,rgba(64,158,255,.06) 1px,transparent 1px);
        background-size:44px 44px;
        pointer-events:none;
        mask-image:radial-gradient(circle at center,#000 30%,transparent 75%);
        -webkit-mask-image:radial-gradient(circle at center,#000 30%,transparent 75%);
    }
    body::after{
        content:"";
        position:fixed;inset:0;
        background:radial-gradient(circle at 80% 100%,rgba(0,140,255,.14),transparent 55%);
        pointer-events:none;
    }

    .wrap{
        position:relative;
        width:100%;
        max-width:640px;
        margin:0 auto;
        padding:24px 0 40px;
        display:flex;
        flex-direction:column;
        gap:18px;
    }

    .head{
        display:flex;
        align-items:center;
        gap:12px;
        padding:0 4px;
    }
    .head-dot{
        width:10px;height:10px;border-radius:50%;
        background:#3ea6ff;
        box-shadow:0 0 12px #3ea6ff,0 0 24px rgba(62,166,255,.6);
        animation:pulse 2.2s ease-in-out infinite;
    }
    @keyframes pulse{
        0%,100%{opacity:.6;transform:scale(.9)}
        50%{opacity:1;transform:scale(1.05)}
    }
    .head-name{
        font-size:15px;
        letter-spacing:.18em;
        text-transform:uppercase;
        color:#8fb8e8;
        font-weight:600;
    }
    .head-tag{
        margin-left:auto;
        font-size:10px;
        color:#4a6a92;
        letter-spacing:.12em;
        text-transform:uppercase;
        padding:3px 8px;
        border:1px solid rgba(64,158,255,.18);
        border-radius:4px;
        font-family:ui-monospace,Menlo,Consolas,monospace;
    }

    .panel{
        position:relative;
        background:linear-gradient(180deg,rgba(20,36,62,.88),rgba(10,22,42,.92));
        border:1px solid rgba(64,158,255,.28);
        border-radius:16px;
        padding:34px 32px 28px;
        box-shadow:
            0 0 0 1px rgba(64,158,255,.06),
            0 30px 80px rgba(0,0,0,.55),
            inset 0 1px 0 rgba(255,255,255,.04);
        backdrop-filter:blur(8px);
        -webkit-backdrop-filter:blur(8px);
    }

    .panel h1{
        font-size:22px;
        font-weight:600;
        color:#e9f2ff;
        margin-bottom:6px;
        letter-spacing:.02em;
    }
    .panel .sub{
        font-size:12.5px;
        color:#7c95b3;
        margin-bottom:22px;
        line-height:1.5;
    }

    .field{
        position:relative;
        margin-bottom:12px;
    }
    .field input{
        width:100%;
        height:50px;
        padding:0 16px;
        background:rgba(8,18,34,.75);
        border:1px solid rgba(64,158,255,.22);
        border-radius:10px;
        color:#e9f2ff;
        font-size:15px;
        font-family:inherit;
        letter-spacing:.02em;
        transition:border-color .18s,box-shadow .18s,background .18s;
        outline:none;
    }
    .field input::placeholder{color:#4a6a92}
    .field input:focus{
        border-color:#3ea6ff;
        background:rgba(8,18,34,.95);
        box-shadow:0 0 0 3px rgba(62,166,255,.14),0 0 24px rgba(62,166,255,.15);
    }

    .btn{
        width:100%;
        height:50px;
        background:linear-gradient(180deg,#2f8cff,#1d6de0);
        border:none;
        border-radius:10px;
        color:#fff;
        font-size:15px;
        font-weight:600;
        letter-spacing:.08em;
        cursor:pointer;
        font-family:inherit;
        transition:transform .1s,box-shadow .2s,filter .2s;
        box-shadow:0 8px 22px rgba(29,109,224,.35),inset 0 1px 0 rgba(255,255,255,.18);
    }
    .btn:hover{filter:brightness(1.08)}
    .btn:active{transform:translateY(1px)}

    .quick{
        margin-top:20px;
        display:flex;
        flex-wrap:wrap;
        gap:8px;
    }
    .chip{
        display:inline-flex;
        align-items:center;
        gap:8px;
        padding:8px 14px;
        background:rgba(8,18,34,.55);
        border:1px solid rgba(64,158,255,.2);
        border-radius:20px;
        color:#a8c5e8;
        font-size:12.5px;
        font-family:inherit;
        cursor:pointer;
        transition:border-color .15s,background .15s,color .15s;
        letter-spacing:.02em;
        text-decoration:none;
    }
    .chip:hover{
        border-color:#3ea6ff;
        background:rgba(62,166,255,.12);
        color:#e9f2ff;
    }
    .chip .chip-dot{
        width:6px;height:6px;border-radius:50%;
        background:#3ea6ff;
        box-shadow:0 0 6px #3ea6ff;
    }

    .info{
        background:rgba(8,18,34,.4);
        border:1px solid rgba(64,158,255,.14);
        border-radius:12px;
        padding:16px 20px;
        font-size:12.5px;
        color:#8fa5c4;
        line-height:1.7;
    }
    .info summary{
        cursor:pointer;
        font-size:11px;
        letter-spacing:.14em;
        text-transform:uppercase;
        color:#7c95b3;
        font-weight:600;
        list-style:none;
        display:flex;
        align-items:center;
        gap:8px;
        user-select:none;
    }
    .info summary::-webkit-details-marker{display:none}
    .info summary::before{
        content:"+";
        color:#3ea6ff;
        font-weight:700;
        font-size:14px;
        transition:transform .2s;
        display:inline-block;
    }
    .info[open] summary::before{transform:rotate(45deg)}
    .info ul{
        margin-top:12px;
        padding-left:18px;
        list-style:disc;
    }
    .info li{margin-bottom:6px}
    .info li strong{color:#d8e6fa}

    @media (max-width:480px){
        .panel{padding:26px 22px 22px}
        .panel h1{font-size:19px}
        .head-tag{display:none}
    }
</style>
</head>
<body>
    <main class="wrap">
        <header class="head">
            <span class="head-dot"></span>
            <span class="head-name">Console</span>
            <span class="head-tag">gateway · v2.4</span>
        </header>

        <section class="panel">
            <h1>进入目标站点</h1>
            <p class="sub">输入目标地址，点击「前往」即可开始访问。</p>

            <form id="urlForm" onsubmit="redirectToProxy(event)">
                <div class="field">
                    <input type="text" id="targetUrl" placeholder="https://example.com" autocomplete="off" spellcheck="false">
                </div>
                <button type="submit" id="jump" class="btn">前往</button>
            </form>

            <div class="quick">
                <a class="chip" href="/https://wikipedia.com/" target="_blank" rel="noopener">
                    <span class="chip-dot"></span>Wikipedia
                </a>
                <a class="chip" href="/https://github.com/" target="_blank" rel="noopener">
                    <span class="chip-dot"></span>GitHub
                </a>
                <a class="chip" href="/https://duckduckgo.com/" target="_blank" rel="noopener">
                    <span class="chip-dot"></span>DuckDuckGo
                </a>
            </div>
        </section>

        <details class="info">
            <summary>使用说明</summary>
            <ul>
                <li>在上方输入框输入要访问的网址，点击「前往」</li>
                <li>也可以在地址栏中的当前域名后直接拼接目标网址，例如 <strong>/https://example.com/</strong></li>
                <li>若出现 400 Bad Request 错误，请清除本站 Cookie 后重试</li>
                <li>部分目标站点有代码混淆，不能保证所有网页的功能或渲染正常</li>
                <li><strong>不建议在页面中登录账号</strong></li>
            </ul>
        </details>
    </main>

    <script>
        function redirectToProxy(event) {
            event.preventDefault();
            const targetUrl = document.getElementById('targetUrl').value.trim().toLowerCase();
            const currentOrigin = window.location.origin;
            window.open(currentOrigin + '/' + targetUrl, '_blank');
        }
    </script>
</body>
</html>
`;

const pwdPage = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Console · 访问认证</title>
<style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html,body{height:100%}
    body{
        font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
        background:radial-gradient(1200px 800px at 20% -10%,#123a6b 0%,#0a1a33 45%,#060d1a 100%);
        color:#e6f0ff;
        display:flex;
        align-items:center;
        justify-content:center;
        min-height:100vh;
        padding:24px;
        overflow:hidden;
        position:relative;
    }
    body::before{
        content:"";
        position:fixed;inset:0;
        background-image:
            linear-gradient(rgba(64,158,255,.06) 1px,transparent 1px),
            linear-gradient(90deg,rgba(64,158,255,.06) 1px,transparent 1px);
        background-size:44px 44px;
        pointer-events:none;
        mask-image:radial-gradient(circle at center,#000 30%,transparent 75%);
        -webkit-mask-image:radial-gradient(circle at center,#000 30%,transparent 75%);
    }
    body::after{
        content:"";
        position:fixed;inset:0;
        background:radial-gradient(circle at 80% 100%,rgba(0,140,255,.14),transparent 55%);
        pointer-events:none;
    }
    .card{
        position:relative;
        width:100%;
        max-width:420px;
        background:linear-gradient(180deg,rgba(20,36,62,.88),rgba(10,22,42,.92));
        border:1px solid rgba(64,158,255,.28);
        border-radius:16px;
        padding:38px 34px 30px;
        box-shadow:
            0 0 0 1px rgba(64,158,255,.06),
            0 30px 80px rgba(0,0,0,.55),
            inset 0 1px 0 rgba(255,255,255,.04);
        backdrop-filter:blur(8px);
        -webkit-backdrop-filter:blur(8px);
    }
    .brand{
        display:flex;
        align-items:center;
        gap:12px;
        margin-bottom:26px;
    }
    .brand-dot{
        width:10px;height:10px;border-radius:50%;
        background:#3ea6ff;
        box-shadow:0 0 12px #3ea6ff,0 0 24px rgba(62,166,255,.6);
        animation:pulse 2.2s ease-in-out infinite;
    }
    @keyframes pulse{
        0%,100%{opacity:.6;transform:scale(.9)}
        50%{opacity:1;transform:scale(1.05)}
    }
    .brand-name{
        font-size:15px;
        letter-spacing:.18em;
        text-transform:uppercase;
        color:#8fb8e8;
        font-weight:600;
    }
    .brand-tag{
        margin-left:auto;
        font-size:10px;
        color:#4a6a92;
        letter-spacing:.12em;
        text-transform:uppercase;
        padding:3px 8px;
        border:1px solid rgba(64,158,255,.18);
        border-radius:4px;
        font-family:ui-monospace,Menlo,Consolas,monospace;
    }
    h1{
        font-size:22px;
        font-weight:600;
        color:#e9f2ff;
        margin-bottom:6px;
        letter-spacing:.02em;
    }
    .sub{
        font-size:12.5px;
        color:#7c95b3;
        margin-bottom:26px;
        line-height:1.5;
    }
    .field{
        position:relative;
        margin-bottom:16px;
    }
    .field label{
        display:block;
        font-size:11px;
        letter-spacing:.14em;
        text-transform:uppercase;
        color:#7c95b3;
        margin-bottom:7px;
        font-weight:500;
    }
    .field input{
        width:100%;
        height:46px;
        padding:0 14px;
        background:rgba(8,18,34,.75);
        border:1px solid rgba(64,158,255,.22);
        border-radius:9px;
        color:#e9f2ff;
        font-size:14.5px;
        font-family:inherit;
        letter-spacing:.04em;
        transition:border-color .18s,box-shadow .18s,background .18s;
        outline:none;
    }
    .field input::placeholder{color:#4a6a92}
    .field input:focus{
        border-color:#3ea6ff;
        background:rgba(8,18,34,.95);
        box-shadow:0 0 0 3px rgba(62,166,255,.14),0 0 24px rgba(62,166,255,.15);
    }
    .btn{
        width:100%;
        height:46px;
        margin-top:8px;
        background:linear-gradient(180deg,#2f8cff,#1d6de0);
        border:none;
        border-radius:9px;
        color:#fff;
        font-size:14px;
        font-weight:600;
        letter-spacing:.06em;
        cursor:pointer;
        font-family:inherit;
        transition:transform .1s,box-shadow .2s,filter .2s;
        box-shadow:0 8px 22px rgba(29,109,224,.35),inset 0 1px 0 rgba(255,255,255,.18);
    }
    .btn:hover{filter:brightness(1.08)}
    .btn:active{transform:translateY(1px)}
    .btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
    .meta{
        display:flex;
        justify-content:space-between;
        margin-top:22px;
        font-size:10.5px;
        color:#4a6a92;
        letter-spacing:.1em;
        text-transform:uppercase;
        font-family:ui-monospace,Menlo,Consolas,monospace;
    }
    .meta span{display:flex;align-items:center;gap:6px}
    .meta .ok{
        width:6px;height:6px;border-radius:50%;
        background:#22c55e;
        box-shadow:0 0 8px #22c55e;
    }
    .err{
        color:#ff6b6b;
        font-size:12px;
        margin-top:10px;
        min-height:16px;
        letter-spacing:.02em;
        text-align:center;
    }
    @media (max-width:480px){
        .card{padding:30px 24px 26px}
        h1{font-size:19px}
        .brand-tag{display:none}
    }
</style>
</head>
<body>
    <main class="card" role="dialog" aria-labelledby="t">
        <div class="brand">
            <span class="brand-dot"></span>
            <span class="brand-name">Console</span>
            <span class="brand-tag">v2.4 · node/07</span>
        </div>
        <h1 id="t">访问认证</h1>
        <p class="sub">请输入访问凭据以继续。</p>

        <form id="f" novalidate onsubmit="return false;">
            <div class="field">
                <label for="k">Passphrase</label>
                <input id="k" type="password" autocomplete="off" spellcheck="false" placeholder="Enter passphrase">
            </div>
            <button class="btn" id="b" type="submit">Unlock</button>
            <div class="err" id="e" role="alert"></div>
        </form>

        <div class="meta">
            <span><span class="ok"></span>online</span>
            <span>enc · tls 1.3</span>
        </div>
    </main>

    <script>
    (function(){
        var D = document;
        var W = window;
        var ck = atob("X19QUk9YWV9QV0RfXw==");
        var inp = D.getElementById("k");
        var btn = D.getElementById("b");
        var err = D.getElementById("e");
        var form = D.getElementById("f");

        function submit(){
            var val = inp.value;
            if (!val || !val.length){
                err.textContent = "请输入访问凭据";
                return;
            }
            err.textContent = "";
            try{
                var exp = new Date();
                exp.setTime(exp.getTime() + 7 * 24 * 3600 * 1000);
                var parts = [
                    ck + "=" + encodeURIComponent(val),
                    "expires=" + exp.toUTCString(),
                    "path=/",
                    "SameSite=Lax"
                ];
                if (W.location.protocol === "https:") parts.push("Secure");
                D.cookie = parts.join("; ");
            }catch(ex){
                err.textContent = ex.message;
                return;
            }
            W.location.reload();
        }

        btn.addEventListener("click", submit);
        form.addEventListener("submit", function(ev){ ev.preventDefault(); submit(); });
        inp.addEventListener("keydown", function(ev){
            if (ev.key === "Enter"){ ev.preventDefault(); submit(); }
        });
        inp.focus();
    })();
    </script>
</body>
</html>
`;

const redirectError = `
<html><head></head><body><h2>Error while redirecting: the website you want to access to may contain wrong redirect information, and we can not parse the info</h2></body></html>
`;

async function handleRequest(request) {

  const userAgent = request.headers.get('User-Agent') || "";
  if (userAgent.includes("Bytespider")) {
    return getHTMLResponse("0");
  }

  var siteCookie = request.headers.get('Cookie') || "";

  if (password) {
    var pwd = getCook(passwordCookieName, siteCookie);
    if (pwd !== password) {
      return handleWrongPwd();
    }
  }

  const url = new URL(request.url);
  if (request.url.endsWith("favicon.ico")) {
    return getRedirect("https://www.baidu.com/favicon.ico");
  }
  if (request.url.endsWith("robots.txt")) {
    return new Response(`User-Agent: *
  Disallow: /`, {
      headers: { "Content-Type": "text/plain" },
    });
  }

  var actualUrlStr = url.pathname.substring(url.pathname.indexOf(str) + str.length) + url.search + url.hash;
  if (actualUrlStr == "") {
    return getHTMLResponse(mainPage);
  }

  try {
    var test = actualUrlStr;
    if (!test.startsWith("http")) {
      test = "https://" + test;
    }
    var u = new URL(test);
    if (!u.host.includes(".")) {
      throw new Error();
    }
  }
  catch {
    var lastVisit;
    if (siteCookie != null && siteCookie != "") {
      lastVisit = getCook(lastVisitProxyCookie, siteCookie);
      console.log(lastVisit);
      if (lastVisit != null && lastVisit != "") {
        return getRedirect(thisProxyServerUrlHttps + lastVisit + "/" + actualUrlStr);
      }
    }
    return getHTMLResponse("Something is wrong while trying to get your cookie: <br> siteCookie: " + siteCookie + "<br>" + "lastSite: " + lastVisit);
  }

  if (!actualUrlStr.startsWith("http") && !actualUrlStr.includes("://")) {
    return getRedirect(thisProxyServerUrlHttps + "https://" + actualUrlStr);
  }

  const actualUrl = new URL(actualUrlStr);

  if (actualUrlStr != actualUrl.href) return getRedirect(thisProxyServerUrlHttps + actualUrl.href);

  let clientHeaderWithChange = new Headers();

  request.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();

    if (lowerKey !== "cookie" && !value.includes(thisProxyServerUrl_hostOnly)) {
      clientHeaderWithChange.set(key, value);
      return;
    }

    var newValue = value.replaceAll(thisProxyServerUrlHttps + "http", "http");
    newValue = newValue.replaceAll(thisProxyServerUrlHttps, actualUrl.origin + "/");
    newValue = newValue.replaceAll(thisProxyServerUrlHttps_noSlash, actualUrl.origin);
    newValue = newValue.replaceAll(thisProxyServerUrl_hostOnly, actualUrl.host);

    if (lowerKey === "cookie") {
      newValue = newValue
        .split(';')
        .map(c => c.trim())
        .filter(c => c && !PROXY_COOKIE_PREFIXES.some(p => c.startsWith(p)))
        .join('; ');
      if (!newValue) return;
    }

    clientHeaderWithChange.set(key, newValue);
  });

  let clientRequestBodyWithChange
  if (request.body) {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BUFFER_BYTES) {
      clientRequestBodyWithChange = request.body;
    } else {
      const [body1, body2] = request.body.tee();
      try {
        const bodyText = await new Response(body1).text();

        if (bodyText.includes(thisProxyServerUrlHttps) ||
          bodyText.includes(thisProxyServerUrl_hostOnly)) {
          clientRequestBodyWithChange = bodyText
            .replaceAll(thisProxyServerUrlHttps, actualUrlStr)
            .replaceAll(thisProxyServerUrl_hostOnly, actualUrl.host);
        } else {
          clientRequestBodyWithChange = body2;
        }
      } catch (e) {
        clientRequestBodyWithChange = body2;
      }
    }
  }

  const modifiedRequest = new Request(actualUrl, {
    headers: clientHeaderWithChange,
    method: request.method,
    body: (request.body) ? clientRequestBodyWithChange : request.body,
    redirect: "manual"
  });

  const response = await fetch(modifiedRequest);
  console.log("upstream status: " + response.status + " url: " + actualUrlStr);
  if (response.status.toString().startsWith("3") && response.headers.get("Location") != null) {
    try {
      return getRedirect(thisProxyServerUrlHttps + new URL(response.headers.get("Location"), actualUrlStr).href, response, actualUrl);
    } catch {
      return getHTMLResponse(redirectError + "<br>the redirect url:" + response.headers.get("Location") + ";the url you are now at:" + actualUrlStr);
    }
  }

  var modifiedResponse;
  var bd;
  var hasProxyHintCook = (getCook(proxyHintCookieName, siteCookie) != "");
  const contentType = response.headers.get("Content-Type");

  var isHTML = false;

  if (response.body && contentType && contentType.toLowerCase().includes("text/event-stream")) {
    modifiedResponse = new Response(response.body, response);
  } else if (response.body) {

    const ctLower = contentType ? contentType.toLowerCase() : "";
    const isText = ctLower.includes("text/") ||
                   ctLower.includes("application/json") ||
                   ctLower.includes("application/javascript");
    if (isText) {
      
      const rawBytes = await response.arrayBuffer(); 
      let encoding = 'utf-8';
      console.log("content type: " + contentType)
      if (contentType) {
          let m = contentType.match(/charset=([^\s;]+)/i);
          if (m){
            console.log(m);
            encoding = m[1];
          }else if (ctLower.includes("text/html")) {
            let preview = new TextDecoder('utf-8').decode(rawBytes.slice(0, 1024 * 2));
            let metaMatch = preview.match(/charset\s*=\s*["']?\s*([^\s"';>]+)/i);
            if (metaMatch) {
              encoding = metaMatch[1];
              console.log("Detected charset from meta: " + encoding);
            }
          }
      }
      console.log(encoding);
      try{
        bd = new TextDecoder(encoding).decode(rawBytes);
      }catch(ex){
        console.log(ex);
        bd = new TextDecoder('utf-8').decode(rawBytes);
      }

      console.log(bd);

      isHTML = (ctLower.includes("text/html") && bd.includes("<html"));

      if (ctLower.includes("html") || ctLower.includes("javascript")) {
        if (bd.indexOf("location") !== -1) {
          bd = bd.replaceAll("window.location", "window." + replaceUrlObj);
          bd = bd.replaceAll("document.location", "document." + replaceUrlObj);
          bd = bd.replaceAll("location.href", replaceUrlObj + ".href");
          bd = bd.replaceAll("location.replace(", replaceUrlObj + ".replace(");
          bd = bd.replaceAll("location.assign(", replaceUrlObj + ".assign(");
        }
      }

      if (isHTML) {
        var hasBom = false;
        if (bd.charCodeAt(0) === 0xFEFF) {
          bd = bd.substring(1);
          hasBom = true;
        }

        var inject =
          `
        <!DOCTYPE html>
        <script>
        
        (function () {
          ${((!hasProxyHintCook) ? proxyHintInjection : "")}
        })();

        (function () {
          ${httpRequestInjection}
          ${htmlCovPathInject}
          
          const originalBodyBase64Encoded = "${b64encodeUtf8(bd)}";
          const __decodedBody = b64decodeUtf8(originalBodyBase64Encoded);

          console.log(
            '%c' + 'Debug code start',
            'color: blue; font-size: 15px;'
          );
          console.log(
            '%c' + __decodedBody,
            'color: green; font-size: 10px; padding:5px;'
          );
          console.log(
            '%c' + 'Debug code end',
            'color: blue; font-size: 15px;'
          );

          ${htmlCovPathInjectFuncName}(__decodedBody);
        })();
          </script>
        `;

        bd = (hasBom ? "\uFEFF" : "") + inject;
      }
      else {
        bd = bd.replace(URL_REGEX, (match) => {
          if (match.startsWith("http://www.w3.org/") || match.startsWith("https://www.w3.org/")) return match;
          if (match.startsWith("http")) {
            return thisProxyServerUrlHttps + match;
          } else {
            return thisProxyServerUrl_hostOnly + "/" + match;
          }
        });
      }

      modifiedResponse = new Response(bd, response);

      modifiedResponse.headers.set("Content-Type", contentType.replace(/charset=([^\s;]+)/i, "charset=utf-8"));
    }
    else {
      modifiedResponse = new Response(response.body, response);
    }
  }
  else {
    modifiedResponse = new Response(response.body, response);
  }

  handleCookieHeader(modifiedResponse, isHTML, response, actualUrlStr, actualUrl, hasProxyHintCook);

  modifiedResponse.headers.set('Access-Control-Allow-Origin', '*');
  modifiedResponse.headers.set("X-Frame-Options", "ALLOWALL");

  for (const h of HEADERS_TO_DELETE) {
    modifiedResponse.headers.delete(h);
  }

  if (!hasProxyHintCook) {
    modifiedResponse.headers.set("Cache-Control", "max-age=0");
  }

  return modifiedResponse;
}

function handleCookieHeader(modifiedResponse, isHTML, response, actualUrlStr, actualUrl, hasProxyHintCook) {
  let headers = modifiedResponse.headers;
  
  let rawCookies = [];
  try {
    rawCookies = headers.getAll('Set-Cookie');
  } catch {
    const val = headers.get('Set-Cookie');
    if (val) rawCookies = [val];
  }

  if (rawCookies.length > 0) {
    headers.delete('Set-Cookie');
    
    rawCookies.forEach(singleCookie => {
      let parts = singleCookie.split(';').map(part => part.trim());

      let pathIndex = parts.findIndex(part => part.toLowerCase().startsWith('path='));
      let originalPath;
      if (pathIndex !== -1) {
        originalPath = parts[pathIndex].substring("path=".length);
      }
      let absolutePath = "/" + new URL(originalPath, actualUrlStr).href;

      if (pathIndex !== -1) {
        parts[pathIndex] = `Path=${absolutePath}`;
      } else {
        parts.push(`Path=${absolutePath}`);
      }

      let domainIndex = parts.findIndex(part => part.toLowerCase().startsWith('domain='));
      if (domainIndex !== -1) {
        parts[domainIndex] = `domain=${thisProxyServerUrl_hostOnly}`;
      } else {
        parts.push(`domain=${thisProxyServerUrl_hostOnly}`);
      }

      headers.append('Set-Cookie', parts.join('; '));
    });
  }

  if (isHTML && response.status == 200) {
    let cookieValue = lastVisitProxyCookie + "=" + actualUrl.origin + "; Path=/; Domain=" + thisProxyServerUrl_hostOnly;
    headers.append("Set-Cookie", cookieValue);

    if (response.body && !hasProxyHintCook) {
      const expiryDate = new Date();
      expiryDate.setTime(expiryDate.getTime() + 24 * 60 * 60 * 1000);
      var hintCookie = `${proxyHintCookieName}=1; expires=${expiryDate.toUTCString()}; path=/`;
      headers.append("Set-Cookie", hintCookie);
    }
  }
}

function getCook(cookiename, cookies) {
  if (!cookies || !cookiename) return "";
  var parts = cookies.split(";");
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i].trim();
    if (!part) continue;
    var eq = part.indexOf("=");
    if (eq === -1) continue;
    var k = part.substring(0, eq).trim();
    if (k === cookiename) {
      var v = part.substring(eq + 1);
      try {
        return decodeURIComponent(v);
      } catch (e) {
        return v;
      }
    }
  }
  return "";
}

const matchList = [[/href=("|')([^"']*)("|')/g, `href="`], [/src=("|')([^"']*)("|')/g, `src="`]];
function covToAbs_ServerSide(body, requestPathNow) {
  var original = [];
  var target = [];

  for (var match of matchList) {
    var setAttr = body.matchAll(match[0]);
    if (setAttr != null) {
      for (var replace of setAttr) {
        if (replace.length == 0) continue;
        var strReplace = replace[0];
        if (!strReplace.includes(thisProxyServerUrl_hostOnly)) {
          if (!isPosEmbed(body, replace.index)) {
            var relativePath = strReplace.substring(match[1].toString().length, strReplace.length - 1);
            if (!relativePath.startsWith("data:") && !relativePath.startsWith("mailto:") && !relativePath.startsWith("javascript:") && !relativePath.startsWith("chrome") && !relativePath.startsWith("edge")) {
              try {
                var absolutePath = thisProxyServerUrlHttps + new URL(relativePath, requestPathNow).href;
                original.push(strReplace);
                target.push(match[1].toString() + absolutePath + `"`);
              } catch {
              }
            }
          }
        }
      }
    }
  }
  for (var i = 0; i < original.length; i++) {
    body = body.replaceAll(original[i], target[i]);
  }
  return body;
}

function isPosEmbed(html, pos) {
  if (pos > html.length || pos < 0) return false;

  let start = html.lastIndexOf('<', pos);
  if (start === -1) start = 0;

  let end = html.indexOf('>', pos);
  if (end === -1) end = html.length;

  let content = html.slice(start + 1, end);
  if (content.includes(">") || content.includes("<")) {
    return true;
  }
  return false;
}

function handleWrongPwd() {
  if (showPasswordPage) {
    return getHTMLResponse(pwdPage);
  } else {
    return getHTMLResponse("<h1>403 Forbidden</h1><br>You do not have access to view this webpage.");
  }
}

function getHTMLResponse(html) {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8"
    }
  });
}

function getRedirect(url, originalResponse, actualUrl) {
  if (originalResponse) {
    var res = new Response(null, originalResponse);
    handleCookieHeader(res, false, originalResponse, actualUrl.toString(),actualUrl,true)
    res.headers.set("Location", url);
    return res;
  }
  return Response.redirect(url, 301);
}

function nthIndex(str, pat, n) {
  var L = str.length, i = -1;
  while (n-- && i++ < L) {
    i = str.indexOf(pat, i);
    if (i < 0) break;
  }
  return i;
}
