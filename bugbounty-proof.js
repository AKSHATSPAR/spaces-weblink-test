/* bugbounty harmless employer-origin execution proof.
 * No API calls, storage access, data collection, or external requests.
 */
(() => {
  if (globalThis.__bugbountyOhvProof) return;

  const executionOrigin = location.origin;
  const loadedScriptUrl = document.currentScript?.src || "";
  const message = `bugbounty harmless proof executed in ${executionOrigin}`;

  globalThis.__bugbountyOhvProof = {
    executionOrigin,
    loadedScriptUrl,
    timestamp: new Date().toISOString(),
  };

  document.documentElement.setAttribute(
    "data-bugbounty-ohv-proof",
    executionOrigin,
  );

  const renderMarker = () => {
    if (document.getElementById("bugbounty-ohv-proof")) return;
    const marker = document.createElement("div");
    marker.id = "bugbounty-ohv-proof";
    marker.textContent = message;
    marker.style.cssText =
      "position:fixed;top:8px;left:8px;z-index:2147483647;" +
      "padding:10px 14px;background:#fff3cd;color:#4b3800;" +
      "border:2px solid #8a6d00;font:700 16px sans-serif;";
    document.body.prepend(marker);
  };

  if (document.body) renderMarker();
  else addEventListener("DOMContentLoaded", renderMarker, { once: true });

  alert(message);
})();
