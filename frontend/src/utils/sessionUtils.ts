/**
 * sessionUtils.ts
 * Utility function to perform a full cleanup of the browser's session-related data.
 * This ensures no data overlap between different users on the same browser.
 */

export const clearSessionData = () => {
    try {
        // 1. Clear all Local Storage
        localStorage.clear();

        // 2. Clear all Session Storage
        sessionStorage.clear();

        // 3. Clear all Cookies
        const cookies = document.cookie.split(";");

        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i];
            const eqPos = cookie.indexOf("=");
            const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();

            // Set cookie expiry to the past to delete it
            // We apply common path and domain variations if necessary, 
            // but standard path=/ is usually sufficient for same-origin apps.
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;`;
        }

        console.log("Session Cleanup: LocalStorage, SessionStorage, and Cookies have been fully cleared.");
    } catch (error) {
        console.error("Session Cleanup Error:", error);
    }
};
