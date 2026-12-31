
(() => {
    if (globalThis.__JD_COPILOT_LOADED__) return;
    globalThis.__JD_COPILOT_LOADED__ = true;
    //globalThis.JD_MUTATION_TRACKER.start();
    setTimeout(() => {
        console.log(
            "[JD Debug] Mutation events:",
            globalThis.JD_MUTATION_TRACKER.getSnapshot()
        );
    }, 1000);

    function scanPage() {
        const registry = globalThis.JD_ELEMENT_REGISTRY;

        if (!registry) {
            console.error("[JD Debug] Element registry not initialized!");
            return null;
        }

        registry.scan();
        const allElements = [...document.querySelectorAll("*")];

        console.log(
            "[JD Debug] Total registered:",
            registry.getSnapshot().length
        );

        console.log(
            "[JD Debug] Next ID:",
            registry.nextElementId
        );

        console.log(
            "[JD Debug] Elements without IDs:",
            allElements.filter(
                element => !element.hasAttribute("data-jd-id")
            ).length
        );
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
