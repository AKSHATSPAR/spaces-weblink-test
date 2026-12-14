/* bugbounty harmless authenticated-response readability proof.
 * Observes only existing read-only GraphQL responses.
 * Retains no field values and makes no additional network requests.
 */
(() => {
  if (globalThis.__bugbountyBillingReadProof) return;

  const executionOrigin = location.origin;
  const loadedScriptUrl = document.currentScript?.src || "";
  const originalFetch = globalThis.fetch.bind(globalThis);
  const targetOperations = new Set([
    "GetPaymentMethodDetails_OneGraphUFO",
    "GetBillingInformationDetails_OneGraphUFO",
    "GetBillingInformationDetails",
    "GetMostRecentPayment",
    "GetBillingHistoryWithItemizationAvailable",
    "GetPaymentsDueWithPayNowInfoAndItemizationAvailable",
    "GetAccruedAmountDetails",
  ]);

  const proof = {
    executionOrigin,
    loadedScriptUrl,
    timestamp: new Date().toISOString(),
    observation: null,
  };
  globalThis.__bugbountyBillingReadProof = proof;

  const markerId = "bugbounty-billing-read-proof";
  const baseMessage =
    `bugbounty harmless proof executed in ${executionOrigin}; ` +
    "waiting for an existing read-only billing response";

  const renderMarker = () => {
    let marker = document.getElementById(markerId);
    if (!marker) {
      marker = document.createElement("div");
      marker.id = markerId;
      marker.style.cssText =
        "position:fixed;top:8px;left:8px;z-index:2147483647;" +
        "max-width:1100px;padding:10px 14px;background:#d9f7e8;" +
        "color:#163c2a;border:2px solid #18794e;font:700 15px sans-serif;";
      document.body.prepend(marker);
    }
    marker.textContent = proof.observation
      ? `bugbounty harmless proof: readable HTTP ${proof.observation.status} ` +
        `JSON data object for ${proof.observation.operationName} in ` +
        `${executionOrigin}; no field values retained`
      : baseMessage;
  };

  const parseRequestMetadata = async (input, init) => {
    try {
      let body = init?.body;
      if (typeof body !== "string" && input instanceof Request) {
        body = await input.clone().text();
      }
      if (typeof body !== "string") return null;
      const parsed = JSON.parse(body);
      const operationName = parsed?.operationName;
      const query = String(parsed?.query || "").trim();
      if (!targetOperations.has(operationName)) return null;
      if (!/^query\b/i.test(query)) return null;
      return { operationName };
    } catch {
      return null;
    }
  };

  globalThis.fetch = async function bugbountyObservedFetch(input, init) {
    const metadataPromise = parseRequestMetadata(input, init);
    const response = await originalFetch(input, init);
    const metadata = await metadataPromise;

    if (metadata && response.ok && !proof.observation) {
      const clone = response.clone();
      void clone
        .json()
        .then((json) => {
          const hasDataObject =
            Boolean(json) &&
            typeof json === "object" &&
            Boolean(json.data) &&
            typeof json.data === "object";
          if (!hasDataObject) return;

          proof.observation = {
            operationName: metadata.operationName,
            status: response.status,
            hasDataObject: true,
          };
          renderMarker();
        })
        .catch(() => {});
    }

    return response;
  };

  document.documentElement.setAttribute(
    "data-bugbounty-billing-read-proof",
    executionOrigin,
  );

  if (document.body) renderMarker();
  else addEventListener("DOMContentLoaded", renderMarker, { once: true });

  alert(baseMessage);
})();
