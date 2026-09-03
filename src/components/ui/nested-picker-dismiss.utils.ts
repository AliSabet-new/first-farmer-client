export const NESTED_PICKER_ATTR = "data-nested-picker-open";
export const PORTAL_BOTTOM_SHEET_SELECTOR = "[data-portal-bottom-sheet]";

export const markNestedPickerOpen = () => {
  if (typeof document !== "undefined") {
    document.body.setAttribute(NESTED_PICKER_ATTR, "true");
  }
};

export const markNestedPickerClosed = () => {
  if (typeof document !== "undefined") {
    document.body.removeAttribute(NESTED_PICKER_ATTR);
  }
};

export const shouldPreventDismissForNestedPicker = (event: Event) => {
  if (typeof document === "undefined") return false;
  if (document.body.hasAttribute(NESTED_PICKER_ATTR)) return true;

  const target = event.target;
  if (!(target instanceof Element)) return false;

  if (target.closest(PORTAL_BOTTOM_SHEET_SELECTOR)) return true;

  const tag = target.tagName;
  if (tag === "SELECT" || tag === "OPTION") return true;

  return Boolean(target.closest("select"));
};

export const preventDismissWhenNestedPickerOpen = (event: Event) => {
  if (shouldPreventDismissForNestedPicker(event)) {
    event.preventDefault();
  }
};
