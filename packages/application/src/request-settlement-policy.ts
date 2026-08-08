export const requestPolicyClasses = Object.freeze([
  "read",
  "mutation",
  "authority-write",
  "transaction-control",
  "destructive",
] as const);

export type RequestPolicyClass = (typeof requestPolicyClasses)[number];
export type RequestPolicyPhase = "prepared" | "dispatched" | "terminal";
export type RequestPolicyTransactionKind = "bound" | "none";

export type RequestOwnerOccupancyFailure =
  "owner-occupied" | "transactional-read-replacement-unsupported";

export type RequestPolicyLossOutcome = "outcome-unknown" | "read-failed";
export type RequestPolicyRevocationOutcome =
  "cancelled-before-dispatch" | "detached" | "outcome-unknown";

export function requestClassIsSideEffecting(
  requestClass: RequestPolicyClass,
): boolean {
  return requestClass !== "read";
}

export function requestNeedsOutcomeVerification(
  requestClass: RequestPolicyClass,
  transaction: RequestPolicyTransactionKind,
): boolean {
  return requestClassIsSideEffecting(requestClass) || transaction === "bound";
}

export function requestLossOutcome(
  requestClass: RequestPolicyClass,
  transaction: RequestPolicyTransactionKind,
): RequestPolicyLossOutcome {
  return requestNeedsOutcomeVerification(requestClass, transaction)
    ? "outcome-unknown"
    : "read-failed";
}

export function requestRevocationOutcome(
  requestClass: RequestPolicyClass,
  transaction: RequestPolicyTransactionKind,
  phase: RequestPolicyPhase,
): RequestPolicyRevocationOutcome {
  if (phase === "prepared") return "cancelled-before-dispatch";
  return requestNeedsOutcomeVerification(requestClass, transaction)
    ? "outcome-unknown"
    : "detached";
}

export function requestOwnerOccupancyFailure(
  incomingClass: RequestPolicyClass,
  incomingOwnerPolicy: "reject-occupied" | "replace-read",
  incomingTransaction: RequestPolicyTransactionKind,
  occupiedClass: RequestPolicyClass,
  occupiedTransaction: RequestPolicyTransactionKind,
): RequestOwnerOccupancyFailure | null {
  if (
    incomingClass !== "read" ||
    incomingOwnerPolicy !== "replace-read" ||
    occupiedClass !== "read"
  ) {
    return "owner-occupied";
  }
  return incomingTransaction === "bound" || occupiedTransaction === "bound"
    ? "transactional-read-replacement-unsupported"
    : null;
}
