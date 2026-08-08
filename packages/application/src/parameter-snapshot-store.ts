import type { PreparedParameterIdentity } from "./parameter-identity.ts";

export type CanonicalParameterValue =
  | null
  | boolean
  | number
  | string
  | readonly CanonicalParameterValue[]
  | Readonly<{ readonly [key: string]: CanonicalParameterValue }>;

const retainedSnapshots = new WeakMap<object, CanonicalParameterValue>();

export function retainPreparedParameterSnapshot(
  identity: PreparedParameterIdentity,
  snapshot: CanonicalParameterValue,
): void {
  retainedSnapshots.set(identity, snapshot);
}

export function releasePreparedParameterSnapshot(
  identity: PreparedParameterIdentity,
): void {
  retainedSnapshots.delete(identity);
}

/**
 * Package-internal one-shot ownership transfer. The caller must authenticate
 * the prepared-parameter authority and live identity before invoking this
 * function. It is deliberately absent from the package root exports.
 */
export function takePreparedParameterSnapshot(
  identity: PreparedParameterIdentity,
): CanonicalParameterValue | undefined {
  const snapshot = retainedSnapshots.get(identity);
  if (snapshot !== undefined) retainedSnapshots.delete(identity);
  return snapshot;
}

/** Package-internal command lifecycle seam; absent from package-root exports. */
export function inspectPreparedParameterSnapshotForCommandLifecycle(
  identity: PreparedParameterIdentity,
): CanonicalParameterValue | undefined {
  return retainedSnapshots.get(identity);
}

/**
 * Package-internal test seam. This module is deliberately absent from the
 * package root exports; R03.5 will define a separate one-shot consumption API.
 */
export function inspectRetainedParameterSnapshotForTesting(
  identity: PreparedParameterIdentity,
): CanonicalParameterValue | undefined {
  return inspectPreparedParameterSnapshotForCommandLifecycle(identity);
}
