import {
  commandResourceClaimModes,
  type CommandResourceClaimMode,
} from "@defrastudio/domain";

export const commandResourceRevision = "defrastudio-command-resource-v1";

export { commandResourceClaimModes };
export type { CommandResourceClaimMode };

export type CommandResourceKey = readonly [
  typeof commandResourceRevision,
  ...string[],
];

export interface CommandResourceClaim {
  readonly key: CommandResourceKey;
  readonly mode: CommandResourceClaimMode;
}

export interface CommandResourceAuthoritySnapshot {
  readonly activeClaims: number;
  readonly activeLeases: number;
  readonly retainedCanonicalBytes: number;
}

export interface CommandResourceLease {
  readonly __commandResourceLease: never;
}

interface MutableResourceLeaseRecord {
  claims: readonly CommandResourceClaim[];
  owner: object;
  readonly retainedCanonicalBytes: number;
}

export interface CommandResourceAuthority {
  readonly disposeOwned: (owner: object) => Readonly<{
    readonly releasedCanonicalBytes: number;
    readonly releasedClaims: number;
    readonly releasedLeases: number;
  }>;
  readonly extendClaims: (
    lease: CommandResourceLease,
    owner: object,
    claims: readonly CommandResourceClaim[],
  ) => Readonly<
    | { readonly ok: true }
    | {
        readonly ok: false;
        readonly reason:
          | "concurrency-occupied"
          | "counter-exhausted"
          | "invalid-resource-lease";
      }
  >;
  readonly release: (
    lease: CommandResourceLease,
    owner: object,
  ) => Readonly<{ readonly ok: boolean }>;
  readonly reserveBytes: (
    retainedCanonicalBytes: number,
    owner: object,
  ) => Readonly<
    | { readonly lease: CommandResourceLease; readonly ok: true }
    | {
        readonly ok: false;
        readonly reason: "parameter-byte-capacity-exhausted";
      }
  >;
  readonly snapshot: () => CommandResourceAuthoritySnapshot;
  readonly transfer: (
    lease: CommandResourceLease,
    owner: object,
    nextOwner: object,
  ) => Readonly<{ readonly ok: boolean }>;
}

function keysEqual(
  left: CommandResourceKey,
  right: CommandResourceKey,
): boolean {
  return (
    left.length === right.length &&
    left.every((part, index) => part === right[index])
  );
}

export function commandResourceClaimsConflict(
  left: CommandResourceClaim,
  right: CommandResourceClaim,
): boolean {
  return (
    keysEqual(left.key, right.key) &&
    (left.mode === "exclusive" || right.mode === "exclusive")
  );
}

function captureDenseArray(input: unknown): readonly unknown[] | null {
  try {
    if (!Array.isArray(input)) return null;
    if (Reflect.getPrototypeOf(input) !== Array.prototype) return null;
    const lengthDescriptor = Reflect.getOwnPropertyDescriptor(input, "length");
    if (
      lengthDescriptor === undefined ||
      !("value" in lengthDescriptor) ||
      !Number.isSafeInteger(lengthDescriptor.value) ||
      lengthDescriptor.value < 0
    ) {
      return null;
    }
    const length = lengthDescriptor.value;
    const ownKeys = Reflect.ownKeys(input);
    if (ownKeys.length !== length + 1) return null;
    const values: unknown[] = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Reflect.getOwnPropertyDescriptor(input, String(index));
      if (
        descriptor === undefined ||
        !("value" in descriptor) ||
        !descriptor.enumerable
      ) {
        return null;
      }
      values.push(descriptor.value);
    }
    for (const key of ownKeys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(?:0|[1-9][0-9]*)$/u.test(key)) {
        return null;
      }
      const index = Number(key);
      if (!Number.isSafeInteger(index) || index < 0 || index >= length) {
        return null;
      }
    }
    return Object.freeze(values);
  } catch {
    return null;
  }
}

function captureResourceKey(input: unknown): CommandResourceKey | null {
  const values = captureDenseArray(input);
  if (
    values === null ||
    values.length < 2 ||
    values[0] !== commandResourceRevision ||
    values.some((part) => typeof part !== "string" || part.length === 0)
  ) {
    return null;
  }
  return Object.freeze([...values]) as CommandResourceKey;
}

function captureResourceClaim(input: unknown): CommandResourceClaim | null {
  try {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      return null;
    }
    if (Reflect.getPrototypeOf(input) !== Object.prototype) return null;
    const ownKeys = Reflect.ownKeys(input);
    if (
      ownKeys.length !== 2 ||
      !ownKeys.includes("key") ||
      !ownKeys.includes("mode")
    ) {
      return null;
    }
    const keyDescriptor = Reflect.getOwnPropertyDescriptor(input, "key");
    const modeDescriptor = Reflect.getOwnPropertyDescriptor(input, "mode");
    const candidateMode: unknown = modeDescriptor?.value;
    const mode = commandResourceClaimModes.find(
      (value) => value === candidateMode,
    );
    if (
      keyDescriptor === undefined ||
      !("value" in keyDescriptor) ||
      !keyDescriptor.enumerable ||
      modeDescriptor === undefined ||
      !("value" in modeDescriptor) ||
      !modeDescriptor.enumerable ||
      mode === undefined
    ) {
      return null;
    }
    const key = captureResourceKey(keyDescriptor.value);
    return key === null ? null : Object.freeze({ key, mode });
  } catch {
    return null;
  }
}

function captureResourceClaims(
  input: unknown,
): readonly CommandResourceClaim[] | null {
  const values = captureDenseArray(input);
  if (values === null) return null;
  const claims: CommandResourceClaim[] = [];
  for (const value of values) {
    const claim = captureResourceClaim(value);
    if (
      claim === null ||
      claims.some((item) => keysEqual(item.key, claim.key))
    ) {
      return null;
    }
    claims.push(claim);
  }
  return Object.freeze(claims);
}

export function createCommandResourceAuthority(
  maximumActiveClaims: number,
  maximumRetainedCanonicalBytes: number,
): CommandResourceAuthority {
  const leases = new Map<CommandResourceLease, MutableResourceLeaseRecord>();
  let activeClaims = 0;
  let retainedCanonicalBytes = 0;

  const readSnapshot = (): CommandResourceAuthoritySnapshot =>
    Object.freeze({
      activeClaims,
      activeLeases: leases.size,
      retainedCanonicalBytes,
    });

  const authority: CommandResourceAuthority = Object.freeze({
    disposeOwned(owner: object) {
      let releasedCanonicalBytes = 0;
      let releasedClaims = 0;
      let releasedLeases = 0;
      const selected = [...leases.entries()].filter(
        ([, record]) => record.owner === owner,
      );
      for (const [lease, record] of selected) {
        if (leases.get(lease) !== record || record.owner !== owner) continue;
        leases.delete(lease);
        activeClaims -= record.claims.length;
        retainedCanonicalBytes -= record.retainedCanonicalBytes;
        releasedCanonicalBytes += record.retainedCanonicalBytes;
        releasedClaims += record.claims.length;
        releasedLeases += 1;
      }
      return Object.freeze({
        releasedCanonicalBytes,
        releasedClaims,
        releasedLeases,
      });
    },

    extendClaims(
      lease: CommandResourceLease,
      owner: object,
      claims: readonly CommandResourceClaim[],
    ) {
      const record = leases.get(lease);
      const capturedClaims = captureResourceClaims(claims);
      if (
        record?.owner !== owner ||
        record.claims.length !== 0 ||
        capturedClaims === null
      ) {
        return Object.freeze({
          ok: false as const,
          reason: "invalid-resource-lease" as const,
        });
      }
      if (capturedClaims.length > maximumActiveClaims - activeClaims) {
        return Object.freeze({
          ok: false as const,
          reason: "counter-exhausted" as const,
        });
      }
      for (const candidate of capturedClaims) {
        for (const other of leases.values()) {
          for (const occupied of other.claims) {
            if (commandResourceClaimsConflict(candidate, occupied)) {
              return Object.freeze({
                ok: false as const,
                reason: "concurrency-occupied" as const,
              });
            }
          }
        }
      }
      record.claims = capturedClaims;
      activeClaims += record.claims.length;
      return Object.freeze({ ok: true as const });
    },

    release(lease: CommandResourceLease, owner: object) {
      const record = leases.get(lease);
      if (record?.owner !== owner) {
        return Object.freeze({ ok: false });
      }
      leases.delete(lease);
      activeClaims -= record.claims.length;
      retainedCanonicalBytes -= record.retainedCanonicalBytes;
      return Object.freeze({ ok: true });
    },

    reserveBytes(canonicalBytes: number, owner: object) {
      if (
        !Number.isSafeInteger(canonicalBytes) ||
        canonicalBytes < 0 ||
        canonicalBytes > maximumRetainedCanonicalBytes - retainedCanonicalBytes
      ) {
        return Object.freeze({
          ok: false as const,
          reason: "parameter-byte-capacity-exhausted" as const,
        });
      }
      const lease = Object.freeze({}) as CommandResourceLease;
      leases.set(lease, {
        claims: Object.freeze([]),
        owner,
        retainedCanonicalBytes: canonicalBytes,
      });
      retainedCanonicalBytes += canonicalBytes;
      return Object.freeze({ lease, ok: true as const });
    },

    snapshot: readSnapshot,

    transfer(lease: CommandResourceLease, owner: object, nextOwner: object) {
      const record = leases.get(lease);
      if (record?.owner !== owner || nextOwner === owner) {
        return Object.freeze({ ok: false });
      }
      record.owner = nextOwner;
      return Object.freeze({ ok: true });
    },
  });

  return authority;
}
