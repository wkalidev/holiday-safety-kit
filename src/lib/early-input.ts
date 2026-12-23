"use client";

import { useEffect } from "react";

/**
 * On a slow connection people can type or tick before the page is ready to listen.
 * This hands those early answers to the tool once, when it starts. Nothing is stored.
 */
export function useEarlyInput() {
  useEffect(() => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    for (const field of document.querySelectorAll<HTMLInputElement | HTMLSelectElement>("main input, main select")) {
      if (field instanceof HTMLSelectElement) {
        const start = [...field.options].find((option) => option.defaultSelected) ?? field.options[0];
        if (start && field.value !== start.value) field.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (field.type === "checkbox" || field.type === "radio") {
        if (field.checked && !field.defaultChecked) {
          field.checked = false;
          field.click();
        }
      } else if (field.value !== field.defaultValue) {
        const typed = field.value;
        // React only reports a change it hasn't seen, so the field goes back to its start first.
        field.value = field.defaultValue;
        setValue.call(field, typed);
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  }, []);
}
