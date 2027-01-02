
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



    // function executeTool(toolName, args) {
    //     if (toolName !== "fill_text") {
    //         throw new Error(`Unsupported tool: ${toolName}`);
    //     }

    //     const { element_id, value } = args || {};

    //     if (!element_id || typeof value !== "string") {
    //         throw new Error("Invalid fill_text arguments.");
    //     }

    //     const registry = globalThis.JD_ELEMENT_REGISTRY;
    //     const element = registry?.resolve(element_id);

    //     if (!element || !element.isConnected) {
    //         throw new Error(`Element not found: ${element_id}`);
    //     }

    //     const isTextArea = element instanceof HTMLTextAreaElement;
    //     const isTextInput =
    //         element instanceof HTMLInputElement &&
    //         ["text", "email", "tel", "search", "url", "number"].includes(
    //             element.type
    //         );

    //     if (!isTextArea && !isTextInput) {
    //         throw new Error(
    //             `Element ${element_id} is not a supported text field.`
    //         );
    //     }

    //     if (element.disabled || element.readOnly) {
    //         throw new Error(`Element ${element_id} is disabled or read-only.`);
    //     }

    //     // Use the native setter to support React-controlled inputs.
    //     const prototype = isTextArea
    //         ? HTMLTextAreaElement.prototype
    //         : HTMLInputElement.prototype;

    //     const valueSetter = Object.getOwnPropertyDescriptor(
    //         prototype,
    //         "value"
    //     )?.set;

    //     if (!valueSetter) {
    //         throw new Error("Could not access the field value setter.");
    //     }

    //     valueSetter.call(element, value);

    //     element.dispatchEvent(
    //         new Event("input", { bubbles: true })
    //     );

    //     element.dispatchEvent(
    //         new Event("change", { bubbles: true })
    //     );

    //     return {
    //         success: true,
    //         element_id,
    //         value
    //     };
    // }


    // chrome.runtime.onMessage.addListener(
    //     (message, sender, sendResponse) => {
    //         if (message.type === "JD_SCAN_PAGE") {
    //             try {
    //                 const result = scanPage();

    //                 console.log("JD Copilot page HTML:", result);

    //                 sendResponse({
    //                     success: true,
    //                     data: result
    //                 });
    //             } catch (error) {
    //                 sendResponse({
    //                     success: false,
    //                     error: error.message
    //                 });
    //             }
    //         }

    //         return false;
    //     }
    // );







    // console.log(
    //     "[JD Debug] Available executors:",
    //     globalThis.JD_TOOL_EXECUTORS
    // );

    // console.log(
    //     "[JD Debug] Requested tool:",
    //     toolName
    // );

    // console.log(
    //     "[JD Debug] Registered tool names:",
    //     Object.keys(globalThis.JD_TOOL_EXECUTORS || {})
    // );
    function executeTool(toolName, args) {
        const { element_id } = args || {};

        if (!element_id) {
            throw new Error("Missing element_id.");
        }

        const registry = globalThis.JD_ELEMENT_REGISTRY;
        const element = registry?.resolve(element_id);

        if (!element || !element.isConnected) {
            throw new Error(`Element not found: ${element_id}`);
        }

        const executor = globalThis.JD_TOOL_EXECUTORS?.[toolName];

        if (!executor) {
            throw new Error(`Unsupported tool: ${toolName}`);
        }

        return executor(element, args);
    }

    chrome.runtime.onMessage.addListener(
        (message, sender, sendResponse) => {
            if (message.type === "JD_SCAN_PAGE") {
                try {
                    const result = scanPage();

                    console.log("JD Copilot page HTML:", result);
                    sendResponse({ success: true, data: result });
                } catch (error) {
                    sendResponse({
                        success: false,
                        error: error.message
                    });
                }

                return false;
            }

            if (message.type === "JD_EXECUTE_TOOL") {
                try {
                    const result = executeTool(
                        message.tool_name,
                        message.arguments
                    );

                    sendResponse({
                        success: true,
                        tool_call_id: message.tool_call_id,
                        data: result
                    });
                } catch (error) {
                    sendResponse({
                        success: false,
                        tool_call_id: message.tool_call_id,
                        error: error.message
                    });
                }

                return false;
            }
        }
    );

})();
