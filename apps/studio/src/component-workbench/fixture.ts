export interface ValidationFixture {
  readonly actor: string;
  readonly collection: string;
  readonly endpoint: string;
  readonly evidence: readonly {
    readonly detail: string;
    readonly label: string;
    readonly state: "known" | "unknown";
  }[];
  readonly node: string;
  readonly query: string;
}

export const validationFixture: Readonly<ValidationFixture> = Object.freeze({
  actor: "did:key:z6MkFixtureActor7Q",
  collection: "Book",
  endpoint: "http://127.0.0.1:9181",
  evidence: Object.freeze([
    Object.freeze({
      detail: "Configured fixture value; no connection has been attempted.",
      label: "Configured endpoint",
      state: "known",
    }),
    Object.freeze({
      detail: "No capability handshake has been performed.",
      label: "Node capabilities",
      state: "unknown",
    }),
    Object.freeze({
      detail: "No request has been sent to DefraDB.",
      label: "Query result",
      state: "unknown",
    }),
  ]),
  node: "local-validation-node",
  query: "query {\n  Book {\n    title\n  }\n}",
});
