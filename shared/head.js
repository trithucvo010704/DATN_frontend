// Import this and call injectBaseScript() at start of html
export function injectBaseScript() {
    // We already have cdn.tailwindcss.com and google fonts in HTML
    const lucideScript = document.createElement("script");
    lucideScript.src = "https://unpkg.com/lucide@latest";
    lucideScript.defer = true;
    lucideScript.onload = () => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    };
    document.head.appendChild(lucideScript);
}
