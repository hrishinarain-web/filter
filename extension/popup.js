
// const scanButton = document.getElementById("scanButton");
// const status = document.getElementById("status");
// const results = document.getElementById("results");

// scanButton.addEventListener("click", async () => {
//     scanButton.disabled = true;
//     scanButton.textContent = "Scanning...";
//     status.textContent = "Inspecting the current webpage...";
//     results.innerHTML = "";

//     try {
//         const [tab] = await chrome.tabs.query({
//             active: true,
//             currentWindow: true
//         });

//         if (!tab || !tab.id) {
//             throw new Error("No active tab found.");
//         }

//         // Inject our extraction engine only after the user clicks.
//         await chrome.scripting.executeScript({
//             target: { tabId: tab.id },
//             files: ["content.js"]
//         });

//         // Ask the injected script to scan the page.
//         const response = await chrome.tabs.sendMessage(
//             tab.id,
//             { type: "JD_SCAN_PAGE" }
//         );

//         if (!response || !response.success) {
//             throw new Error(
//                 response?.error || "Could not scan the webpage."
//             );
//         }

//         const data = response.data;

//         status.textContent = "Webpage HTML extracted successfully";

//         results.innerHTML = "";

//         const details = document.createElement("div");
//         details.className = "field-item";

//         const title = document.createElement("strong");
//         title.textContent = data.title || "Untitled page";

//         const url = document.createElement("small");
//         url.textContent = data.url;

//         const htmlSize = document.createElement("small");
//         htmlSize.textContent =
//             `HTML size: ${(new Blob([data.html]).size / 1024).toFixed(2)} KB`;

//         const htmlPreview = document.createElement("pre");
//         htmlPreview.style.whiteSpace = "pre-wrap";
//         htmlPreview.style.wordBreak = "break-word";
//         htmlPreview.style.maxHeight = "400px";
//         htmlPreview.style.overflow = "auto";
//         htmlPreview.style.fontSize = "10px";
//         htmlPreview.textContent = data.html;

//         details.appendChild(title);
//         details.appendChild(url);
//         details.appendChild(htmlSize);
//         details.appendChild(htmlPreview);

//         results.appendChild(details);

//         console.log("JD Copilot extracted webpage:", data);

        

//     } catch (error) {
//         console.error(error);

//         status.textContent =
//             "Unable to scan this page. Try a normal website.";

//     } finally {
//         scanButton.disabled = false;
//         scanButton.textContent = "Scan this page";
//     }
// });

// function renderResults(fields) {
//     if (fields.length === 0) {
//         results.textContent = "No supported fields found.";
//         return;
//     }

//     fields.forEach(field => {
//         const item = document.createElement("div");
//         item.className = "field-item";

//         const label = document.createElement("strong");
//         label.textContent = field.label || "Unlabelled field";

//         const details = document.createElement("small");
//         details.textContent =
//             `${field.tag} · ${field.type}`;

//         item.appendChild(label);
//         item.appendChild(details);

//         results.appendChild(item);
//     });
// }



const scanButton = document.getElementById("scanButton");
const status = document.getElementById("status");
const results = document.getElementById("results");

const BACKEND_URL = "http://localhost:8000";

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

        // Inject the extraction engine.
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: [
                "scanner/elementRegistry.js",
                "content.js"
            ]
        });

        // Extract the complete webpage HTML.
        const response = await chrome.tabs.sendMessage(
            tab.id,
            { type: "JD_SCAN_PAGE" }
        );

        if (!response || !response.success) {
            throw new Error(
                response?.error || "Could not scan the webpage."
            );
        }

        const pageData = response.data;

        status.textContent =
            "HTML extracted. Sending webpage to JD Copilot...";

        // Send the complete HTML to Django.
        const apiResponse = await fetch(
            `${BACKEND_URL}/api/copilot/analyze-page/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(pageData)
            }
        );

        const analysisResult = await apiResponse.json();

        if (!apiResponse.ok || !analysisResult.success) {
            throw new Error(
                analysisResult.error ||
                "Page analysis failed."
            );
        }

        status.textContent = "Page analysis completed successfully!";

        // Display the LLM's JSON response.
        const heading = document.createElement("h3");
        heading.textContent = "LLM Analysis";

        const pageInfo = document.createElement("small");
        pageInfo.textContent =
            `${pageData.title || "Untitled page"} · ` +
            `${(new Blob([pageData.html]).size / 1024).toFixed(2)} KB`;

        const output = document.createElement("pre");
        output.style.whiteSpace = "pre-wrap";
        output.style.wordBreak = "break-word";
        output.style.maxHeight = "450px";
        output.style.overflow = "auto";
        output.style.fontSize = "11px";

        output.textContent = JSON.stringify(
            analysisResult.data,
            null,
            4
        );

        results.appendChild(heading);
        results.appendChild(pageInfo);
        results.appendChild(output);

        console.log("JD Copilot analysis:", analysisResult.data);

    } catch (error) {
        console.error("JD Copilot error:", error);

        status.textContent = error.message ||
            "Unable to analyze this page.";

    } finally {
        scanButton.disabled = false;
        scanButton.textContent = "Scan this page";
    }
});
