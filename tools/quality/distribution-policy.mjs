import { posix } from "node:path";

import ts from "typescript";

const requiredCsp = new Map([
  ["base-uri", ["'none'"]],
  ["connect-src", ["'self'"]],
  ["default-src", ["'self'"]],
  ["font-src", ["'self'"]],
  ["form-action", ["'none'"]],
  ["img-src", ["'self'", "data:"]],
  ["object-src", ["'none'"]],
  ["script-src", ["'self'"]],
  ["style-src", ["'self'"]],
]);

const dynamicCodeNames = new Set(["Function", "eval"]);
const dynamicCodeMethods = new Set(["apply", "bind", "call"]);
const globalObjectNames = new Set(["globalThis", "self", "window"]);

const mitLicenseText = `MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

/**
 * @typedef RuntimeNoticePackage
 * @property {string} displayName
 * @property {string} packageName
 * @property {string} version
 */

/**
 * @param {string} value
 * @returns {{ attributes: Map<string, string>, duplicateNames: Set<string>, values: Map<string, string[]> }}
 */
function parseAttributes(value) {
  const attributes = new Map();
  const duplicateNames = new Set();
  const values = new Map();
  const pattern = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of value.matchAll(pattern)) {
    const name = match[1]?.toLowerCase();
    const attributeValue = match[2] ?? match[3] ?? match[4];
    if (name !== undefined && attributeValue !== undefined) {
      const existingValues = values.get(name) ?? [];
      existingValues.push(attributeValue);
      values.set(name, existingValues);
      if (attributes.has(name)) {
        duplicateNames.add(name);
      } else {
        attributes.set(name, attributeValue);
      }
    }
  }
  return { attributes, duplicateNames, values };
}

/**
 * @param {string} value
 * @returns {Map<string, string[]> | undefined}
 */
function parseCsp(value) {
  const directives = new Map();
  for (const rawDirective of value.split(";")) {
    const tokens = rawDirective.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const [name, ...sources] = tokens;
    if (name === undefined || directives.has(name)) return undefined;
    directives.set(name, sources);
  }
  return directives;
}

/**
 * @param {readonly string[]} left
 * @param {readonly string[]} right
 * @returns {boolean}
 */
function sameTokens(left, right) {
  if (left.length !== right.length) return false;
  const leftSet = new Set(left);
  return (
    leftSet.size === left.length && right.every((token) => leftSet.has(token))
  );
}

/**
 * Require the static sentinel's complete, exact CSP. New capabilities must
 * update this policy deliberately instead of weakening a source directive.
 *
 * @param {string} html
 * @param {{ connectSources?: readonly string[] }} [options]
 * @returns {string[]}
 */
export function validateCspDocument(html, options = {}) {
  const failures = [];
  const expectedCsp = new Map(requiredCsp);
  expectedCsp.set("connect-src", [
    ...(options.connectSources ?? requiredCsp.get("connect-src") ?? []),
  ]);
  const headOpenTags = [...html.matchAll(/<head\b[^>]*>/gi)];
  const headCloseTags = [...html.matchAll(/<\/head\s*>/gi)];
  if (headOpenTags.length !== 1 || headCloseTags.length !== 1) {
    failures.push("Expected exactly one complete head element.");
  }

  const cspTags = [...html.matchAll(/<meta\b[^>]*>/gi)].filter((match) =>
    (parseAttributes(match[0]).values.get("http-equiv") ?? []).some(
      (value) => value.toLowerCase() === "content-security-policy",
    ),
  );
  if (cspTags.length !== 1) {
    failures.push(`Expected one CSP meta element; found ${cspTags.length}.`);
    return failures;
  }

  const tag = cspTags[0];
  if (tag === undefined) return ["CSP meta element is unavailable."];
  const parsedAttributes = parseAttributes(tag[0]);
  for (const duplicateName of parsedAttributes.duplicateNames) {
    failures.push(`CSP meta element repeats attribute ${duplicateName}.`);
  }
  const content = parsedAttributes.attributes.get("content");
  if (content === undefined) {
    failures.push("CSP meta element has no content attribute.");
    return failures;
  }
  const directives = parseCsp(content);
  if (directives === undefined) {
    failures.push("CSP contains an empty or duplicate directive.");
    return failures;
  }

  for (const [name, expectedSources] of expectedCsp) {
    const actualSources = directives.get(name);
    if (
      actualSources === undefined ||
      !sameTokens(actualSources, expectedSources)
    ) {
      failures.push(
        `CSP ${name} must be exactly: ${expectedSources.join(" ")}.`,
      );
    }
  }
  for (const name of directives.keys()) {
    if (!expectedCsp.has(name)) {
      failures.push(`CSP contains unreviewed directive ${name}.`);
    }
  }

  const headOpen = headOpenTags[0];
  const headClose = headCloseTags[0];
  if (
    headOpen !== undefined &&
    headClose !== undefined &&
    headOpen.index !== undefined &&
    headClose.index !== undefined &&
    tag.index !== undefined &&
    (tag.index < headOpen.index + headOpen[0].length ||
      tag.index + tag[0].length > headClose.index)
  ) {
    failures.push("CSP meta element must be inside the document head.");
  }

  const firstScriptIndex = html.search(/<script\b/i);
  if (
    firstScriptIndex !== -1 &&
    tag.index !== undefined &&
    tag.index > firstScriptIndex
  ) {
    failures.push("CSP meta element must precede every script element.");
  }
  return failures;
}

/**
 * @param {import("typescript").Expression} expression
 * @returns {import("typescript").Expression}
 */
function unwrapExpression(expression) {
  let current = expression;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isTypeAssertionExpression(current)
  ) {
    current = current.expression;
  }
  if (
    ts.isBinaryExpression(current) &&
    current.operatorToken.kind === ts.SyntaxKind.CommaToken
  ) {
    return unwrapExpression(current.right);
  }
  return current;
}

/**
 * @param {import("typescript").Expression | undefined} expression
 * @returns {string | null}
 */
function staticStringValue(expression) {
  if (expression === undefined) return null;
  const current = unwrapExpression(expression);
  if (ts.isStringLiteralLike(current)) return current.text;
  if (ts.isTemplateExpression(current)) {
    let value = current.head.text;
    for (const span of current.templateSpans) {
      const expressionValue = staticStringValue(span.expression);
      if (expressionValue === null) return null;
      value += expressionValue + span.literal.text;
    }
    return value;
  }
  if (
    ts.isBinaryExpression(current) &&
    current.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    const left = staticStringValue(current.left);
    const right = staticStringValue(current.right);
    return left === null || right === null ? null : left + right;
  }
  return null;
}

/**
 * @param {import("typescript").Expression} expression
 * @returns {{ base: import("typescript").Expression, name: string } | null}
 */
function accessParts(expression) {
  const current = unwrapExpression(expression);
  if (ts.isPropertyAccessExpression(current)) {
    return { base: current.expression, name: current.name.text };
  }
  if (ts.isElementAccessExpression(current)) {
    const name = staticStringValue(current.argumentExpression);
    return name === null ? null : { base: current.expression, name };
  }
  return null;
}

/**
 * @param {import("typescript").Expression} expression
 * @returns {boolean}
 */
function isGlobalObject(expression) {
  const current = unwrapExpression(expression);
  return ts.isIdentifier(current) && globalObjectNames.has(current.text);
}

/**
 * @param {import("typescript").Expression} expression
 * @param {ReadonlySet<string>} aliases
 * @param {boolean} allowUnknownConstructor
 * @returns {boolean}
 */
function isDynamicCodeTarget(expression, aliases, allowUnknownConstructor) {
  const current = unwrapExpression(expression);
  if (ts.isIdentifier(current)) {
    return dynamicCodeNames.has(current.text) || aliases.has(current.text);
  }

  const access = accessParts(current);
  if (access !== null) {
    if (dynamicCodeNames.has(access.name) && isGlobalObject(access.base)) {
      return true;
    }
    if (access.name === "constructor") {
      if (!allowUnknownConstructor) return false;
      const base = unwrapExpression(access.base);
      return (
        !ts.isIdentifier(base) ||
        dynamicCodeNames.has(base.text) ||
        aliases.has(base.text)
      );
    }
    if (
      access.name === "bind" &&
      isDynamicCodeTarget(access.base, aliases, allowUnknownConstructor)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * @param {import("typescript").Expression} expression
 * @param {ReadonlySet<string>} aliases
 * @returns {boolean}
 */
function isDynamicInvocation(expression, aliases) {
  if (isDynamicCodeTarget(expression, aliases, true)) return true;
  const access = accessParts(expression);
  return (
    access !== null &&
    dynamicCodeMethods.has(access.name) &&
    isDynamicCodeTarget(access.base, aliases, true)
  );
}

/**
 * @param {import("typescript").SourceFile} sourceFile
 * @returns {Set<string>}
 */
function collectDynamicCodeAliases(sourceFile) {
  /** @type {{ expression: import("typescript").Expression, name: string }[]} */
  const bindings = [];

  /** @param {import("typescript").Node} node */
  function collect(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined
    ) {
      bindings.push({ expression: node.initializer, name: node.name.text });
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left)
    ) {
      bindings.push({ expression: node.right, name: node.left.text });
    }
    ts.forEachChild(node, collect);
  }
  collect(sourceFile);

  const aliases = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const binding of bindings) {
      if (
        !aliases.has(binding.name) &&
        isDynamicCodeTarget(binding.expression, aliases, true)
      ) {
        aliases.add(binding.name);
        changed = true;
      }
    }
  }
  return aliases;
}

/**
 * @param {import("typescript").Expression} expression
 * @param {string} objectName
 * @param {ReadonlySet<string>} propertyNames
 * @returns {boolean}
 */
function isNamedObjectAccess(expression, objectName, propertyNames) {
  const access = accessParts(expression);
  const base = access === null ? null : unwrapExpression(access.base);
  return (
    access !== null &&
    propertyNames.has(access.name) &&
    base !== null &&
    ts.isIdentifier(base) &&
    base.text === objectName
  );
}

/**
 * Parse emitted JavaScript and reject dynamic-code entry points. Alias
 * discovery is intentionally conservative: a value derived from Function,
 * eval, or a constructor property remains tainted when it is invoked.
 *
 * @param {string} source
 * @returns {string[]}
 */
export function findUnsafeJavaScript(source) {
  const sourceFile = ts.createSourceFile(
    "distribution.js",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  const aliases = collectDynamicCodeAliases(sourceFile);
  const failures = new Set();
  const reflectMethods = new Set(["apply", "construct"]);

  /** @param {import("typescript").Node} node */
  function visit(node) {
    if (ts.isCallExpression(node)) {
      const access = accessParts(node.expression);
      if (
        isNamedObjectAccess(node.expression, "Reflect", reflectMethods) &&
        node.arguments[0] !== undefined &&
        isDynamicCodeTarget(node.arguments[0], aliases, true)
      ) {
        failures.add("Reflect dynamic-code invocation");
      } else if (isDynamicInvocation(node.expression, aliases)) {
        failures.add(
          access?.name === "constructor"
            ? "constructor-chain code generation"
            : "eval or Function constructor invocation",
        );
      }

      const current = unwrapExpression(node.expression);
      if (
        ts.isIdentifier(current) &&
        (current.text === "setInterval" || current.text === "setTimeout") &&
        staticStringValue(node.arguments[0]) !== null
      ) {
        failures.add("string timer code generation");
      }
    } else if (
      ts.isNewExpression(node) &&
      isDynamicCodeTarget(node.expression, aliases, false)
    ) {
      failures.add("Function constructor invocation");
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return [...failures].sort();
}

/**
 * @param {string} html
 * @returns {{ context: string, reference: string }[]}
 */
export function extractHtmlResourceReferences(html) {
  const references = [];
  const relevantAttributes = new Map([
    ["audio", ["src"]],
    ["iframe", ["src"]],
    ["img", ["src", "srcset"]],
    ["link", ["href"]],
    ["object", ["data"]],
    ["script", ["src"]],
    ["source", ["src", "srcset"]],
    ["track", ["src"]],
    ["video", ["poster", "src"]],
  ]);

  for (const match of html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)) {
    const tagName = match[1]?.toLowerCase();
    if (tagName === undefined) continue;
    const attributeNames = relevantAttributes.get(tagName);
    if (attributeNames === undefined) continue;
    const { attributes } = parseAttributes(match[0]);
    for (const attributeName of attributeNames) {
      const value = attributes.get(attributeName);
      if (value === undefined) continue;
      if (attributeName === "srcset") {
        for (const candidate of value.split(",")) {
          const reference = candidate.trim().split(/\s+/)[0];
          if (reference !== undefined && reference.length > 0) {
            references.push({
              context: `<${tagName}> ${attributeName}`,
              reference,
            });
          }
        }
      } else {
        references.push({
          context: `<${tagName}> ${attributeName}`,
          reference: value,
        });
      }
    }
  }
  return references;
}

/**
 * @param {string} css
 * @returns {{ context: string, reference: string }[]}
 */
export function extractCssResourceReferences(css) {
  const references = [];
  for (const match of css.matchAll(
    /url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)'";]+))\s*\)/gi,
  )) {
    const reference = match[1] ?? match[2] ?? match[3];
    if (reference !== undefined) {
      references.push({ context: "CSS url()", reference });
    }
  }
  for (const match of css.matchAll(
    /@import\s+(?:url\(\s*)?["']([^"']+)["']/gi,
  )) {
    const reference = match[1];
    if (reference !== undefined) {
      references.push({ context: "CSS @import", reference });
    }
  }
  return references;
}

/**
 * @param {string} source
 * @returns {{ context: string, reference: string }[]}
 */
export function extractJavaScriptModuleReferences(source) {
  const sourceFile = ts.createSourceFile(
    "distribution.js",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  /** @type {{ context: string, reference: string }[]} */
  const references = [];

  /**
   * @param {string} context
   * @param {import("typescript").Expression | undefined} expression
   */
  function addReference(context, expression) {
    references.push({
      context,
      reference: staticStringValue(expression) ?? "",
    });
  }

  /**
   * @param {import("typescript").Expression | undefined} expression
   * @returns {boolean}
   */
  function isImportMetaUrl(expression) {
    if (expression === undefined) return false;
    const current = unwrapExpression(expression);
    return (
      ts.isPropertyAccessExpression(current) &&
      current.name.text === "url" &&
      ts.isMetaProperty(current.expression) &&
      current.expression.keywordToken === ts.SyntaxKind.ImportKeyword &&
      current.expression.name.text === "meta"
    );
  }

  /** @param {import("typescript").Node} node */
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      addReference(
        node.importClause === undefined
          ? "JavaScript side-effect import"
          : "JavaScript module",
        node.moduleSpecifier,
      );
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      addReference("JavaScript module", node.moduleSpecifier);
    } else if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        addReference("JavaScript dynamic import", node.arguments[0]);
      } else {
        const access = accessParts(node.expression);
        if (access?.name === "register") {
          const serviceWorkerAccess = accessParts(access.base);
          if (serviceWorkerAccess?.name === "serviceWorker") {
            addReference("JavaScript service worker", node.arguments[0]);
          }
        } else {
          const current = unwrapExpression(node.expression);
          if (
            ts.isIdentifier(current) &&
            (current.text === "Worker" || current.text === "SharedWorker")
          ) {
            addReference("JavaScript worker", node.arguments[0]);
          }
        }
      }
    } else if (ts.isNewExpression(node)) {
      const current = unwrapExpression(node.expression);
      if (
        ts.isIdentifier(current) &&
        current.text === "URL" &&
        isImportMetaUrl(node.arguments?.[1])
      ) {
        addReference("JavaScript import URL", node.arguments?.[0]);
      } else if (
        ts.isIdentifier(current) &&
        (current.text === "Worker" || current.text === "SharedWorker")
      ) {
        const firstArgument = node.arguments?.[0];
        if (
          firstArgument === undefined ||
          !ts.isNewExpression(unwrapExpression(firstArgument))
        ) {
          addReference("JavaScript worker", firstArgument);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return references;
}

/**
 * @param {string} source
 * @returns {{ context: string, reference: string }[]}
 */
export function extractSvgResourceReferences(source) {
  const references = extractCssResourceReferences(source);
  const attributePattern =
    /\b(href|src|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const match of source.matchAll(attributePattern)) {
    const attributeName = match[1];
    const reference = match[2] ?? match[3] ?? match[4];
    if (attributeName !== undefined && reference !== undefined) {
      references.push({
        context: `SVG ${attributeName.toLowerCase()}`,
        reference,
      });
    }
  }
  return references;
}

/**
 * @param {string} reference
 * @param {ReadonlySet<string>} distributionFiles
 * @param {string} fromPath
 * @returns {string | undefined}
 */
export function validateLocalAssetReference(
  reference,
  distributionFiles,
  fromPath,
) {
  const trimmed = reference.trim();
  if (trimmed.length === 0) return "asset reference is empty";
  if (trimmed.startsWith("#")) return undefined;
  if (trimmed.includes("\\")) return "asset reference contains a backslash";
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(trimmed)
  ) {
    return "asset reference is not local-relative";
  }

  const rawPath = trimmed.split(/[?#]/, 1)[0];
  if (rawPath === undefined || rawPath.length === 0) {
    return "asset reference has no path";
  }
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    return "asset reference has invalid percent encoding";
  }
  const resolved = posix.normalize(
    posix.join(posix.dirname(fromPath), decodedPath),
  );
  if (
    resolved === ".." ||
    resolved.startsWith("../") ||
    posix.isAbsolute(resolved)
  ) {
    return "asset reference escapes the distribution";
  }
  if (!distributionFiles.has(resolved)) {
    return `asset target is missing: ${resolved}`;
  }
  return undefined;
}

/**
 * @param {string} notice
 * @param {readonly RuntimeNoticePackage[]} packages
 * @returns {string[]}
 */
export function validateRuntimeNotice(notice, packages) {
  const failures = [];
  for (const runtimePackage of packages) {
    const heading = `${runtimePackage.displayName} ${runtimePackage.version} (${runtimePackage.packageName})`;
    const headingCount = notice.split(heading).length - 1;
    if (headingCount !== 1) {
      failures.push(`Runtime notice must contain one ${heading} section.`);
      continue;
    }
    const sectionStart = notice.indexOf(heading) + heading.length;
    const nextSection = packages
      .map((candidate) =>
        notice.indexOf(
          `${candidate.displayName} ${candidate.version} (${candidate.packageName})`,
          sectionStart,
        ),
      )
      .filter((index) => index > sectionStart)
      .sort((left, right) => left - right)[0];
    const section = notice.slice(sectionStart, nextSection ?? notice.length);
    if (!section.includes(mitLicenseText)) {
      failures.push(
        `${runtimePackage.packageName}: complete MIT notice is missing.`,
      );
    }
  }
  return failures;
}

export { mitLicenseText };
