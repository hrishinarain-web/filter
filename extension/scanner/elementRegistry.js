
(() => {
    // Prevent duplicate initialization.
    if (globalThis.JD_ELEMENT_REGISTRY) return;

    const ELEMENT_ATTRIBUTE = "data-jd-id";

    const elementToId = new WeakMap();
    const idToRecord = new Map();

    // Monotonically increasing counter for this page session.
    let nextElementId = 1;

    function registerElement(element) {
        if (!(element instanceof Element)) return null;

        // Preserve the ID if this exact DOM node was already registered.
        const existingId = elementToId.get(element);

        if (existingId) {
            const record = idToRecord.get(existingId);

            if (record) {
                record.connected = element.isConnected;
                return existingId;
            }
        }

        // Allocate a new ID for every newly discovered DOM node.
        const id = `jd_el_${String(nextElementId).padStart(6, "0")}`;

        nextElementId++;

        elementToId.set(element, id);

        // Attach the ID directly to the actual HTML element.
        element.setAttribute(ELEMENT_ATTRIBUTE, id);

        idToRecord.set(id, {
            id,
            element,
            tagName: element.tagName.toLowerCase(),
            connected: element.isConnected
        });

        return id;
    }

    function registerTree(root = document) {
        // Register the root itself if it is an element.
        if (root instanceof Element) {
            registerElement(root);
        }

        if (!root.querySelectorAll) return;

        // Register every descendant element.
        root.querySelectorAll("*").forEach(registerElement);
    }

    function refreshConnectionStates() {
        for (const record of idToRecord.values()) {
            record.connected = record.element.isConnected;
        }
    }

    function scan() {
        registerTree(document);
        refreshConnectionStates();

        return getSnapshot();
    }

    function getSnapshot() {
        refreshConnectionStates();

        return Array.from(idToRecord.values()).map(record => ({
            id: record.id,
            tagName: record.tagName,
            connected: record.connected
        }));
    }

    function resolve(id) {
        const record = idToRecord.get(id);

        if (!record || !record.element.isConnected) {
            return null;
        }

        return record.element;
    }

    // Detect newly added DOM elements.
    const observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            mutation.addedNodes.forEach(node => {
                if (node instanceof Element) {
                    registerTree(node);
                }
            });
        }

        refreshConnectionStates();
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    globalThis.JD_ELEMENT_REGISTRY = {
        scan,
        registerElement,
        registerTree,
        getSnapshot,
        resolve,

        get nextElementId() {
            return nextElementId;
        }
    };

    // Register the complete existing DOM.
    scan();

    console.log(
        `[JD Registry] Initialized. Registered ${idToRecord.size} elements.`
    );
})();
