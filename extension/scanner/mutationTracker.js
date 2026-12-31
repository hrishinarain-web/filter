
(() => {
    if (globalThis.JD_MUTATION_TRACKER) return;

    const registry = globalThis.JD_ELEMENT_REGISTRY;

    if (!registry) {
        console.error("[JD Mutation Tracker] Element registry not initialized.");
        return;
    }

    const events = [];

    let observer = null;
    let running = false;

    // Extension actions can temporarily mark their mutations.
    let currentOrigin = "WEBSITE";

    function createEvent(type, element, changes = {}) {
        if (!(element instanceof Element)) return;

        const elementId = registry.registerElement(element);

        events.push({
            type,
            elementId,
            origin: currentOrigin,
            changes,
            timestamp: Date.now()
        });
    }

    function processMutations(mutations) {
        for (const mutation of mutations) {

            // Newly added elements.
            if (mutation.type === "childList") {
                mutation.addedNodes.forEach(node => {
                    if (!(node instanceof Element)) return;

                    registry.registerTree(node);

                    createEvent("ELEMENT_ADDED", node, {
                        tagName: node.tagName.toLowerCase()
                    });
                });

                // Removed elements.
                mutation.removedNodes.forEach(node => {
                    if (!(node instanceof Element)) return;

                    const elementId = registry.registerElement(node);

                    events.push({
                        type: "ELEMENT_REMOVED",
                        elementId,
                        origin: currentOrigin,
                        changes: {
                            tagName: node.tagName.toLowerCase()
                        },
                        timestamp: Date.now()
                    });
                });
            }

            // Attribute changes.
            if (mutation.type === "attributes") {
                createEvent("ATTRIBUTE_CHANGED", mutation.target, {
                    attribute: mutation.attributeName,
                    oldValue: mutation.oldValue,
                    newValue: mutation.target.getAttribute(
                        mutation.attributeName
                    )
                });
            }

            // Text and content changes.
            if (mutation.type === "characterData") {
                const parent = mutation.target.parentElement;

                if (!parent) continue;

                createEvent("CONTENT_CHANGED", parent, {
                    oldValue: mutation.oldValue,
                    newValue: mutation.target.textContent
                });
            }
        }
    }

    function start() {
        if (running) return;

        observer = new MutationObserver(processMutations);

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeOldValue: true,
            characterData: true,
            characterDataOldValue: true
        });

        running = true;

        console.log("[JD Mutation Tracker] Started.");
    }

    function stop() {
        if (!running) return;

        observer.disconnect();
        observer = null;
        running = false;

        console.log("[JD Mutation Tracker] Stopped.");
    }

    function getEvents() {
        return [...events];
    }

    function clearEvents() {
        events.length = 0;
    }

    function setOrigin(origin) {
        currentOrigin = origin;
    }

    function getSnapshot() {
        return {
            running,
            totalEvents: events.length,
            events: getEvents()
        };
    }

    globalThis.JD_MUTATION_TRACKER = {
        start,
        stop,
        getEvents,
        clearEvents,
        setOrigin,
        getSnapshot
    };

    console.log("[JD Mutation Tracker] Initialized.");
})();
