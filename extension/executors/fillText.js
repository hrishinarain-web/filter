
globalThis.JD_TOOL_EXECUTORS =
    globalThis.JD_TOOL_EXECUTORS || {};

globalThis.JD_TOOL_EXECUTORS.fill_text = function (
    element,
    args
) {
    const { element_id, value } = args || {};

    const isTextArea =
        element instanceof HTMLTextAreaElement;

    const isTextInput =
        element instanceof HTMLInputElement &&
        ["text", "email", "tel", "search", "url", "number"].includes(
            element.type
        );

    if (!isTextArea && !isTextInput) {
        throw new Error(
            `Element ${element_id} is not a supported text field.`
        );
    }

    if (element.disabled || element.readOnly) {
        throw new Error(
            `Element ${element_id} is disabled or read-only.`
        );
    }

    const prototype = isTextArea
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;

    const valueSetter = Object.getOwnPropertyDescriptor(
        prototype,
        "value"
    )?.set;

    if (!valueSetter) {
        throw new Error("Could not access the field value setter.");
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
        value
    };
};
