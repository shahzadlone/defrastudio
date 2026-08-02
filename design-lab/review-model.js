(function (root, factory) {
  const model = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = model;
  } else {
    root.DefraStudioReviewModel = model;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const requiredNames = ["brand", "direction", "typography", "density", "motion", "source", "runtime"];
  const candidates = ["a", "b", "c"];
  const themes = ["light", "dark"];
  const modes = ["wide", "phone"];

  function blankState(revision, version) {
    return {
      version,
      fields: {},
      reviewed: {},
      reviewedRevision: revision,
      updatedAt: null,
    };
  }

  function reviewKey(candidate, theme, mode) {
    return `${candidate}-${theme}-${mode}`;
  }

  function expectedReviewKeys() {
    const keys = [];
    candidates.forEach((candidate) => {
      themes.forEach((theme) => {
        modes.forEach((mode) => keys.push(reviewKey(candidate, theme, mode)));
      });
    });
    return keys;
  }

  function countReviewed(reviewed) {
    return expectedReviewKeys().filter((key) => Boolean(reviewed && reviewed[key])).length;
  }

  function decisionIsComplete(fields, name) {
    const value = fields && fields[name];
    if (!value) return false;
    if (name === "direction" && value === "hybrid") {
      return Boolean(String(fields.hybrid_name || "").trim());
    }
    if (name === "runtime" && value === "custom") {
      return Boolean(String(fields.runtime_custom || "").trim());
    }
    return true;
  }

  function gateStatus(fields, reviewed, approved) {
    const complete = requiredNames.filter((name) => decisionIsComplete(fields, name)).length;
    const unresolved = requiredNames.length - complete;
    const reviewedCount = countReviewed(reviewed);
    const previewRemaining = expectedReviewKeys().length - reviewedCount;
    return {
      complete,
      unresolved,
      reviewedCount,
      previewRemaining,
      approved: Boolean(approved),
      canFinalize: Boolean(approved) && unresolved === 0 && previewRemaining === 0,
    };
  }

  function restoreState(parsed, revision, version) {
    if (!parsed || parsed.version !== version || typeof parsed.fields !== "object" || typeof parsed.reviewed !== "object") {
      return { state: blankState(revision, version), incompatible: true, reviewInvalidated: false };
    }
    const reviewInvalidated = parsed.reviewedRevision !== revision;
    return {
      state: {
        version,
        fields: parsed.fields || {},
        reviewed: reviewInvalidated ? {} : parsed.reviewed || {},
        reviewedRevision: revision,
        updatedAt: parsed.updatedAt || null,
      },
      incompatible: false,
      reviewInvalidated,
    };
  }

  return Object.freeze({
    blankState,
    countReviewed,
    decisionIsComplete,
    expectedReviewKeys,
    gateStatus,
    restoreState,
    reviewKey,
  });
});
