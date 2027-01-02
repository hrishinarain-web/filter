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

        let analysisResult = await apiResponse.json();


        if (!apiResponse.ok || !analysisResult.success) {
            throw new Error(
                analysisResult.error ||
                "Page analysis failed."
            );
        }


        // const toolCalls = analysisResult.data.tool_calls || [];
        // const executionResults = [];

        // for (const toolCall of toolCalls) {
        //     try {
        //         const args = JSON.parse(toolCall.function.arguments);

        //         const result = await chrome.tabs.sendMessage(
        //             tab.id,
        //             {
        //                 type: "JD_EXECUTE_TOOL",
        //                 tool_call_id: toolCall.id,
        //                 tool_name: toolCall.function.name,
        //                 arguments: args
        //             }
        //         );

        //         executionResults.push(result);

        //     } catch (error) {
        //         executionResults.push({
        //             success: false,
        //             tool_call_id: toolCall.id,
        //             error: error.message
        //         });
        //     }
        // }

        // // Maintain the conversation between LLM calls.
        // const conversationHistory = [];

        // const executionResults = [];

        // const MAX_TOOL_ROUNDS = 5;

        // let toolRounds = 0;

        // let toolCalls = analysisResult.data.tool_calls || [];

        // // Continue while the LLM requests browser tools.
        // while (
        //     toolCalls.length > 0 &&
        //     toolRounds < MAX_TOOL_ROUNDS
        // ) {
        //     console.log(
        //         `JD Copilot: Executing tool round ${toolRounds + 1}`
        //     );

        //     // Preserve the exact assistant message containing tool calls.
        //     const assistantMessage =
        //         analysisResult.data.assistant_message;

        //     if (!assistantMessage) {
        //         throw new Error(
        //             "LLM response is missing assistant_message."
        //         );
        //     }

        //     conversationHistory.push(assistantMessage);

        //     // Execute each requested browser tool.
        //     for (const toolCall of toolCalls) {
        //         let toolResult;

        //         try {
        //             const args = JSON.parse(
        //                 toolCall.function.arguments
        //             );

        //             toolResult = await chrome.tabs.sendMessage(
        //                 tab.id,
        //                 {
        //                     type: "JD_EXECUTE_TOOL",
        //                     tool_call_id: toolCall.id,
        //                     tool_name: toolCall.function.name,
        //                     arguments: args
        //                 }
        //             );

        //         } catch (error) {
        //             toolResult = {
        //                 success: false,
        //                 tool_call_id: toolCall.id,
        //                 error: error.message
        //             };
        //         }

        //         executionResults.push(toolResult);

        //         // Send the actual execution result to the LLM.
        //         conversationHistory.push({
        //             role: "tool",
        //             tool_call_id: toolCall.id,
        //             content: JSON.stringify(toolResult)
        //         });
        //     }

        //     toolRounds++;

        //     // Ask the LLM what should happen next.
        //     status.textContent =
        //         "Reviewing execution results...";

        //     const nextResponse = await fetch(
        //         `${BACKEND_URL}/api/copilot/analyze-page/`,
        //         {
        //             method: "POST",
        //             headers: {
        //                 "Content-Type": "application/json"
        //             },
        //             body: JSON.stringify({
        //                 ...pageData,
        //                 conversation_history: conversationHistory
        //             })
        //         }
        //     );

        //     const nextResult = await nextResponse.json();

        //     if (!nextResponse.ok || !nextResult.success) {
        //         throw new Error(
        //             nextResult.error ||
        //             "LLM follow-up analysis failed."
        //         );
        //     }

        //     // Replace the previous LLM response.
        //     analysisResult = nextResult;

        //     // Check whether the LLM wants more tools.
        //     toolCalls = analysisResult.data.tool_calls || [];
        // }



        // Maintain the conversation between LLM calls.
        const conversationHistory = [];

        const executionResults = [];

        const MAX_TOOL_ROUNDS = 5;

        let toolRounds = 0;

        let toolCalls = analysisResult.data.tool_calls || [];

        // Continue while the LLM requests browser tools.
        while (
            toolCalls.length > 0 &&
            toolRounds < MAX_TOOL_ROUNDS
        ) {
            console.log(
                `JD Copilot: Executing tool round ${toolRounds + 1}`
            );

            // Execute only the first tool call.
            const toolCall = toolCalls[0];

            console.log(
                "JD Copilot: Selected tool:",
                toolCall.function.name
            );

            // Preserve the assistant message, but include only
            // the tool call that we are actually executing.
            const assistantMessage =
                analysisResult.data.assistant_message;

            if (!assistantMessage) {
                throw new Error(
                    "LLM response is missing assistant_message."
                );
            }

            conversationHistory.push({
                ...assistantMessage,
                tool_calls: [toolCall]
            });

            let toolResult;

            try {
                const args = JSON.parse(
                    toolCall.function.arguments
                );

                toolResult = await chrome.tabs.sendMessage(
                    tab.id,
                    {
                        type: "JD_EXECUTE_TOOL",
                        tool_call_id: toolCall.id,
                        tool_name: toolCall.function.name,
                        arguments: args
                    }
                );

            } catch (error) {
                toolResult = {
                    success: false,
                    tool_call_id: toolCall.id,
                    error: error.message
                };
            }

            // Store the execution result.
            executionResults.push(toolResult);

            console.log(
                "JD Copilot: Tool execution result:",
                toolResult
            );

            // Send the actual execution result to the LLM.
            conversationHistory.push({
                role: "tool",
                tool_call_id: toolCall.id,
                content: JSON.stringify(toolResult)
            });

            toolRounds++;

            // Ask the LLM what should happen next.
            status.textContent =
                "Reviewing execution results...";

            const nextResponse = await fetch(
                `${BACKEND_URL}/api/copilot/analyze-page/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...pageData,
                        conversation_history: conversationHistory
                    })
                }
            );

            const nextResult = await nextResponse.json();

            if (!nextResponse.ok || !nextResult.success) {
                throw new Error(
                    nextResult.error ||
                    "LLM follow-up analysis failed."
                );
            }

            // Replace the previous LLM response.
            analysisResult = nextResult;

            // Get the next tool calls, if any.
            toolCalls = analysisResult.data.tool_calls || [];
        }

        // Log if the maximum number of rounds was reached.
        if (
            toolCalls.length > 0 &&
            toolRounds >= MAX_TOOL_ROUNDS
        ) {
            console.warn(
                "JD Copilot: Maximum tool execution rounds reached."
            );
        }


        console.log(
            "JD Copilot final analysis:",
            analysisResult.data
        );

        console.log(
            "JD Copilot execution results:",
            executionResults
        );

        console.log("JD Copilot execution results:", executionResults);


        // status.textContent =
        //     "Page analysis completed successfully!";

        status.textContent =
            toolCalls.length > 0
                ? "Stopped: maximum tool rounds reached."
                : "JD Copilot finished its analysis.";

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