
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

        status.textContent = "Webpage HTML extracted successfully";

        results.innerHTML = "";

        const details = document.createElement("div");
        details.className = "field-item";

        const title = document.createElement("strong");
        title.textContent = data.title || "Untitled page";

        const url = document.createElement("small");
        url.textContent = data.url;

        const htmlSize = document.createElement("small");
        htmlSize.textContent =
            `HTML size: ${(new Blob([data.html]).size / 1024).toFixed(2)} KB`;

        const htmlPreview = document.createElement("pre");
        htmlPreview.style.whiteSpace = "pre-wrap";
        htmlPreview.style.wordBreak = "break-word";
        htmlPreview.style.maxHeight = "400px";
        htmlPreview.style.overflow = "auto";
        htmlPreview.style.fontSize = "10px";
        htmlPreview.textContent = data.html;

        details.appendChild(title);
        details.appendChild(url);
        details.appendChild(htmlSize);
        details.appendChild(htmlPreview);

        results.appendChild(details);

        console.log("JD Copilot extracted webpage:", data);

        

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
