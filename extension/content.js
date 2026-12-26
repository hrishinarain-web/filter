
(() => {
    // Prevent duplicate event listeners when Autofill is clicked repeatedly.
    if (globalThis.__JD_COPILOT_LOADED__) return;
    globalThis.__JD_COPILOT_LOADED__ = true;

    function isVisible(element) {
        const style = window.getComputedStyle(element);

        return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            element.getClientRects().length > 0
        );
    }

    function getLabel(element) {
        // 1. Explicitly associated label
        if (element.labels && element.labels.length > 0) {
            return Array.from(element.labels)
                .map(label => label.innerText.trim())
                .filter(Boolean)
                .join(" ");
        }

        // 2. ARIA label
        const ariaLabel = element.getAttribute("aria-label");
        if (ariaLabel) return ariaLabel.trim();

        // 3. ARIA labelled-by
        const labelledBy = element.getAttribute("aria-labelledby");

        if (labelledBy) {
            const text = labelledBy
                .split(/\s+/)
                .map(id => document.getElementById(id))
                .filter(Boolean)
                .map(el => el.innerText.trim())
                .join(" ");

            if (text) return text;
        }

        // 4. Placeholder as a fallback
        if (element.placeholder) {
            return element.placeholder.trim();
        }

        // 5. Parent label
        const parentLabel = element.closest("label");

        if (parentLabel) {
            return parentLabel.innerText.trim();
        }

        return "";
    }

    function getOptions(element) {
        if (element.tagName !== "SELECT") return [];

        return Array.from(element.options)
            .filter(option => !option.disabled)
            .map(option => ({
                text: option.textContent.trim(),
                value: option.value
            }));
    }

    function getFieldMetadata(element, index) {
        return {
            index,

            tag: element.tagName.toLowerCase(),

            type: (
                element.type ||
                (element.isContentEditable ? "contenteditable" : "text")
            ).toLowerCase(),

            id: element.id || null,

            name: element.getAttribute("name"),

            label: getLabel(element),

            placeholder: element.getAttribute("placeholder"),

            ariaLabel: element.getAttribute("aria-label"),

            required: element.required || false,

            disabled: element.disabled || false,

            readOnly: element.readOnly || false,

            options: getOptions(element)
        };
    }

    function scanPage() {
        const elements = Array.from(
            document.querySelectorAll(
                "input, textarea, select, [contenteditable='true']"
            )
        );

        const excludedTypes = [
            "hidden",
            "password",
            "file",
            "submit",
            "reset",
            "button",
            "image"
        ];

        const fields = elements
            .filter(element => {
                if (!isVisible(element)) return false;

                if (element.disabled || element.readOnly) return false;

                if (element.tagName === "INPUT") {
                    if (excludedTypes.includes(element.type)) {
                        return false;
                    }
                }

                return true;
            })
            .map((element, index) =>
                getFieldMetadata(element, index)
            );

        return {
            url: window.location.href,
            hostname: window.location.hostname,
            pageTitle: document.title,
            fields,
            totalFields: fields.length,
            scannedAt: new Date().toISOString()
        };
    }

    chrome.runtime.onMessage.addListener(
        (message, sender, sendResponse) => {
            if (message.type === "JD_SCAN_PAGE") {
                try {
                    const result = scanPage();

                    console.log("JD Copilot scan result:", result);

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
