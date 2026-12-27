
(() => {
    if (globalThis.__JD_COPILOT_LOADED__) return;
    globalThis.__JD_COPILOT_LOADED__ = true;

    function scanPage() {
        return {
            url: window.location.href,
            hostname: window.location.hostname,
            title: document.title,
            html: document.documentElement.outerHTML,
            scannedAt: new Date().toISOString()
        };
    }

    chrome.runtime.onMessage.addListener(
        (message, sender, sendResponse) => {
            if (message.type === "JD_SCAN_PAGE") {
                try {
                    const result = scanPage();

                    console.log("JD Copilot page HTML:", result);

                    sendResponse({
                        success: true,
                        data: result
                    });
                } catch (error) {
                    sendResponse({
                        success: false,
                        error: error.message
                    });
                }
            }

            return false;
        }
    );
})();
