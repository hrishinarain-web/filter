
const scanButton = document.getElementById("scanButton");
const status = document.getElementById("status");
const results = document.getElementById("results");

scanButton.addEventListener("click", async () => {
    scanButton.disabled = true;
    scanButton.textContent = "Scanning...";
    status.textContent = "Inspecting the current webpage...";
    results.innerHTML = "";

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab || !tab.id) {
            throw new Error("No active tab found.");
        }

        // Inject our extraction engine only after the user clicks.
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
        });

        // Ask the injected script to scan the page.
        const response = await chrome.tabs.sendMessage(
            tab.id,
            { type: "JD_SCAN_PAGE" }
        );

        if (!response || !response.success) {
            throw new Error(
                response?.error || "Could not scan the webpage."
            );
        }

        const data = response.data;

        status.textContent =
            `Found ${data.totalFields} fields`;

        renderResults(data.fields);

        console.log("JD Copilot extracted data:", data);

    } catch (error) {
        console.error(error);

        status.textContent =
            "Unable to scan this page. Try a normal website.";

    } finally {
        scanButton.disabled = false;
        scanButton.textContent = "Scan this page";
    }
});

function renderResults(fields) {
    if (fields.length === 0) {
        results.textContent = "No supported fields found.";
        return;
    }

    fields.forEach(field => {
        const item = document.createElement("div");
        item.className = "field-item";

        const label = document.createElement("strong");
        label.textContent = field.label || "Unlabelled field";

        const details = document.createElement("small");
        details.textContent =
            `${field.tag} · ${field.type}`;

        item.appendChild(label);
        item.appendChild(details);

        results.appendChild(item);
    });
}
