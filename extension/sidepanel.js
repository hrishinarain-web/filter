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

        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: [
                "scanner/elementRegistry.js",
                "content.js"
            ]
        });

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


        const toolCalls = analysisResult.data.tool_calls || [];
        const executionResults = [];

        for (const toolCall of toolCalls) {
            try {
                const args = JSON.parse(toolCall.function.arguments);

                const result = await chrome.tabs.sendMessage(
                    tab.id,
                    {
                        type: "JD_EXECUTE_TOOL",
                        tool_call_id: toolCall.id,
                        tool_name: toolCall.function.name,
                        arguments: args
                    }
                );

                executionResults.push(result);

            } catch (error) {
                executionResults.push({
                    success: false,
                    tool_call_id: toolCall.id,
                    error: error.message
                });
            }
        }

        console.log("JD Copilot execution results:", executionResults);


        status.textContent =
            "Page analysis completed successfully!";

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
            {
                analysis: analysisResult.data,
                execution_results: executionResults
            },
            null,
            4
        );

        results.appendChild(heading);
        results.appendChild(pageInfo);
        results.appendChild(output);

        console.log("JD Copilot analysis:", analysisResult.data);

    } catch (error) {
        console.error("JD Copilot error:", error);

        status.textContent =
            error.message || "Unable to analyze this page.";

    } finally {
        scanButton.disabled = false;
        scanButton.textContent = "Scan this page";
    }
});