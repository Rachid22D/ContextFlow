/**
 * Sanitizes a string by removing non-printable ASCII characters 
 * and ensuring it's safe for JSON operations.
 */
export const sanitize = (text: string): string => {
    if (!text) return "";
    return text.replace(/[\u0000-\u001F\u007F-\u009F]/g, "")
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"');
};