
globalThis.JD_TOOL_EXECUTORS =
    globalThis.JD_TOOL_EXECUTORS || {};

globalThis.JD_TOOL_EXECUTORS.select_option = function (
    element,
    args
) {
    const { element_id, value } = args || {};

    if (typeof value !== "string") {
        throw new Error("Invalid select_option value.");
    }

    if (!(element instanceof HTMLSelectElement)) {
        throw new Error(
            `Element ${element_id} is not a standard HTML select element.`
        );
    }

    if (element.disabled || element.multiple) {
        throw new Error(
            `Element ${element_id} is disabled or is a multiple select.`
        );
    }

    const option = Array.from(element.options).find(
        option => option.value === value
    );

    if (!option) {
        throw new Error(
            `Option with value "${value}" was not found.`
        );
    }

    if (option.matches(":disabled")) {
        throw new Error(`Option "${value}" is disabled.`);
    }

    const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value"
    )?.set;

    if (!valueSetter) {
        throw new Error(
            "Could not access the select value setter."
        );
    }

    valueSetter.call(element, value);

    element.dispatchEvent(
        new Event("input", { bubbles: true })
    );

    element.dispatchEvent(
        new Event("change", { bubbles: true })
    );

    return {
        success: true,
        element_id,
        value,
        selected_text: option.textContent.trim()
    };
};
