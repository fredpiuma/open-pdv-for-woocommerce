/*
 * Open PDV loader.
 *
 * Reads the bundled app's metadata.json (same origin, inside this plugin),
 * then adds its stylesheet and scripts to the page. Nothing is fetched from
 * any other host.
 */
(function () {
    'use strict';

    function getScript(source, callback, onError) {
        var script = document.createElement('script');
        script.async = true;
        script.onload = function () { if (callback) callback(); };
        script.onerror = function () { if (onError) onError(new Error('Failed to load script: ' + source)); };
        script.src = source;
        document.head.appendChild(script);
    }

    function loadCSS(source, callback, onError) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = source;
        link.onload = function () { if (callback) callback(); };
        link.onerror = function () { if (onError) onError(new Error('Failed to load CSS: ' + source)); };
        document.head.appendChild(link);
    }

    function loadScripts(base, bundles, index) {
        if (index >= bundles.length) return Promise.resolve();
        return new Promise(function (resolve, reject) {
            getScript(base + '/' + bundles[index], resolve, reject);
        }).then(function () { return loadScripts(base, bundles, index + 1); });
    }

    function boot(base, manifestUrl) {
        window.cdnBaseUrl = base;
        return fetch(manifestUrl, { cache: 'no-cache' }).then(function (response) {
            if (!response.ok) throw new Error('metadata.json: HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            var web = (data && data.fileMetadata && data.fileMetadata.web) || {};
            var bundles = Array.isArray(web.bundles) ? web.bundles.filter(Boolean) : (web.bundle ? [web.bundle] : []);
            if (!bundles.length) throw new Error('metadata.json declares no JavaScript bundle');
            return new Promise(function (resolve, reject) {
                if (!web.css) return resolve();
                loadCSS(base + '/' + web.css, resolve, reject);
            }).then(function () { return loadScripts(base, bundles, 0); });
        }).catch(function (error) {
            console.error('Error loading the POS app:', error);
        });
    }

    var OpenPDVLoader = { boot: boot };
    if (typeof module !== 'undefined') module.exports = OpenPDVLoader;
    if (typeof window !== 'undefined' && typeof initialProps !== 'undefined' && typeof cdnBaseUrl !== 'undefined') {
        boot(cdnBaseUrl, initialProps.manifest);
    }
}());
