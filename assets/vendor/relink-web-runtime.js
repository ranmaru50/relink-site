var oe = Object.defineProperty;
var ie = (e, t, r) => t in e ? oe(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var I = (e, t, r) => ie(e, typeof t != "symbol" ? t + "" : t, r);
class P extends Error {
  constructor(t, r, n) {
    super(r), this.category = t, this.cause = n, this.name = t;
  }
}
class Tt extends P {
  constructor(t, r) {
    super("ParseError", t, r);
  }
}
class w extends P {
  constructor(t) {
    super("ValidationError", t);
  }
}
class Tr extends P {
  constructor(t) {
    super("ContractResolutionError", t);
  }
}
class Ar extends P {
  constructor(t) {
    super("ContractError", t);
  }
}
class _ extends P {
  constructor(t, r) {
    super("TransportError", t, r);
  }
}
class at extends P {
  constructor(t, r) {
    super("HTTPResponseError", `AR-XML の取得に失敗しました (${t})`), this.status = t, this.url = r;
  }
}
class se extends P {
  constructor(t, r) {
    super("HTTPSDowngradeError", "HTTPS から HTTP へのダウングレードは許可されません"), this.fromUrl = t, this.toUrl = r;
  }
}
class ae extends P {
  constructor(t) {
    super("NetworkPolicyError", "Runtime のネットワークポリシーによりドキュメント取得先が拒否されました"), this.url = t;
  }
}
class wt extends P {
  constructor(t, r, n) {
    super(t, r, n);
  }
}
class At extends wt {
  constructor(t, r, n, o) {
    super("ManifestFetchError", t, o), this.url = r, this.status = n;
  }
}
class ct extends wt {
  constructor(t, r) {
    super("ManifestParseError", t, r);
  }
}
class M extends wt {
  constructor(t) {
    super("ManifestValidationError", t);
  }
}
class g extends P {
  constructor(t) {
    super("InterfaceError", t);
  }
}
class x extends P {
  constructor(t) {
    super("RepresentationError", t);
  }
}
class Ur extends P {
  constructor(t) {
    super("CapabilityError", t);
  }
}
class ce {
  /** 既定の fetch はブラウザの globalThis に束縛して Illegal invocation を防ぎます。 */
  constructor(t = globalThis.fetch.bind(globalThis), r = {}) {
    this.fetcher = t, this.defaultOptions = r;
  }
  /** ブラウザのFetchリダイレクト処理後のレスポンス情報をRuntimeへ渡します。redirect先の制御はブラウザのFetch/CORS/mixed-contentに委ねます。 */
  async fetchResource(t, r = {}) {
    let n;
    const o = { signal: r.signal, redirect: "follow" }, i = r.credentials ?? this.defaultOptions.credentials;
    i !== void 0 && (o.credentials = i);
    try {
      n = await this.fetcher(t, o);
    } catch (l) {
      throw new _("AR-XML の取得中に通信エラーが発生しました", l);
    }
    const s = n.url || t, a = n.headers.get("content-type") ?? void 0;
    if (!n.ok) return { requestedUrl: t, responseUrl: s, status: n.status, body: "", contentType: a };
    try {
      return { requestedUrl: t, responseUrl: s, status: n.status, body: await n.text(), contentType: a };
    } catch (l) {
      throw new _("AR-XML 応答の読み取り中に通信エラーが発生しました", l);
    }
  }
  /** 旧ResourceFetcher APIを維持し、成功時の本文だけを返します。 */
  async fetchText(t, r) {
    const n = await this.fetchResource(t, { signal: r });
    if (n.status < 200 || n.status >= 300) throw new at(n.status, n.responseUrl);
    return n.body;
  }
}
class ue {
  /** 既定の fetch はブラウザの globalThis に束縛して Illegal invocation を防ぎます。 */
  constructor(t = globalThis.fetch.bind(globalThis)) {
    this.fetcher = t;
  }
  async invoke(t, r) {
    try {
      return await this.fetcher(t, { ...r, redirect: "error" });
    } catch (n) {
      throw new _("HTTP 呼び出し中に通信エラーが発生しました", n);
    }
  }
}
class fe {
  parse(t) {
    const r = new DOMParser().parseFromString(t, "application/xml");
    if (r.querySelector("parsererror")) throw new Tt("AR-XML の XML 構文が正しくありません");
    const n = r.documentElement;
    if (!n) throw new Tt("AR-XML の root element がありません");
    const o = Lt(n);
    return { root: o, namespace: o.namespace, rootName: o.localName, version: le(o, "", "version") };
  }
}
function Lt(e) {
  const t = Array.from(e.children, Lt), r = Array.from(e.childNodes).filter((o) => o.nodeType === Node.TEXT_NODE || o.nodeType === Node.CDATA_SECTION_NODE).map((o) => o.nodeValue ?? "").join(""), n = [];
  for (const o of Array.from(e.attributes))
    o.namespaceURI !== "http://www.w3.org/2000/xmlns/" && n.push({ namespace: o.namespaceURI ?? "", localName: o.localName, value: o.value });
  return { namespace: e.namespaceURI ?? "", localName: e.localName, attributes: n, children: t, text: r };
}
function le(e, t, r) {
  var n;
  return (n = e.attributes.find((o) => o.namespace === t && o.localName === r)) == null ? void 0 : n.value;
}
function pe(e, t) {
  try {
    return new URL(t, e);
  } catch {
    throw new g("HTTP endpoint が不正です");
  }
}
function Dt(e, t, r) {
  const n = Ut(t), o = r.slice(0, r.indexOf(t)).filter((i) => Ut(i) === n).length + 1;
  return `route:${encodeURIComponent(e)}:${encodeURIComponent(t.ref)}:${de(n)}:${o}`;
}
function Ut(e) {
  var t;
  return `${e.ref}|${Pt((t = e.mapping) == null ? void 0 : t.extension)}`;
}
function Pt(e) {
  if (!e) return "";
  const t = [...e.attributes].sort((r, n) => `${r.namespace}:${r.localName}:${r.value}`.localeCompare(`${n.namespace}:${n.localName}:${n.value}`));
  return `${e.namespace}:${e.localName}[${t.map((r) => `${r.namespace}:${r.localName}=${r.value}`).join(";")}](${e.children.map(Pt).join("|")})${e.text ?? ""}`;
}
function de(e) {
  let t = 2166136261;
  for (const r of e) t = Math.imul(t ^ r.codePointAt(0), 16777619);
  return (t >>> 0).toString(16).padStart(8, "0");
}
class he {
  permits(t, r) {
    return t.origin === new URL(r).origin;
  }
}
const mt = "https://relink.dev/ns/arxml/http/0.1";
async function Ot(e, t, r, n, o, i, s) {
  if (e.legacyDraft4) return we(e, r, n, o, i, s);
  const a = e.invocation;
  if (!a) throw new g("Capability に Invocation がありません");
  const c = e.interfaceUses.map((u) => ({ routeId: Dt(e.localId, u, e.interfaceUses), use: u, definition: t.find((m) => m.id === u.ref) })).filter((u) => u.definition !== void 0).filter(({ routeId: u, use: m, definition: p }) => {
    var d;
    return (o.routeId === void 0 || u === o.routeId) && (o.interfaceRef === void 0 || m.ref === o.interfaceRef) && Re((d = p.realization) == null ? void 0 : d.extension);
  });
  if (c.length === 0) throw new g("指定された HTTP Extension route がありません");
  if (c.length > 1) throw new g("InterfaceUse route が一意に選択されていません");
  const f = c[0];
  return me(a, f.definition, f.use, r, n, o, i, s);
}
async function we(e, t, r, n, o, i) {
  var d, h, N;
  const s = e.invocation, a = (d = e.interfaces) == null ? void 0 : d[0];
  if (!s || !a) throw new g("呼び出し可能な HTTP Interface がありません");
  const l = pe(t, a.endpoint);
  if (!i.permits(l, t)) throw new g("Runtime のネットワークポリシーにより endpoint が拒否されました");
  const c = Ne(s.result, n.accept), f = Ct(a.method, l, s, r, c, n.signal), u = await o.invoke(l, f);
  if (u.status < 200 || u.status >= 300) throw new g(`HTTP Interface が非成功を返しました (${u.status})`);
  if (!s.result) return { values: {} };
  if (u.status === 204) {
    if (s.result.outputs.length > 0) throw new x("required Output があるため 204 Response をマッピングできません");
    return { values: {}, representation: c == null ? void 0 : c.mediaType };
  }
  if ((((N = (h = u.headers.get("content-type")) == null ? void 0 : h.split(";", 1)[0]) == null ? void 0 : N.trim().toLowerCase()) ?? "") !== (c == null ? void 0 : c.mediaType.toLowerCase())) throw new x("Response Content-Type が宣言済み Representation と一致しません");
  let p;
  try {
    p = JSON.parse(await u.text());
  } catch {
    throw new x("JSON Response の解析に失敗しました");
  }
  if (s.result.outputs.length === 1) {
    const T = s.result.outputs[0];
    if (!T || !yt(p, T.type)) throw new x("Response 値が Output type と一致しません");
    return { values: { [T.name]: p }, representation: c == null ? void 0 : c.mediaType };
  }
  return { values: Mt(s.result.outputs, p), representation: c == null ? void 0 : c.mediaType };
}
async function me(e, t, r, n, o, i, s, a) {
  var N, T;
  const l = Ft((N = t.realization) == null ? void 0 : N.extension), c = xt((T = r.mapping) == null ? void 0 : T.extension);
  if (!c) throw new g("HTTP InterfaceUse に http:operation mapping がありません");
  const f = Ee(n, l.base, c.path);
  if (!a.permits(f, n)) throw new g("Runtime のネットワークポリシーにより endpoint が拒否されました");
  const u = ge(e.result, i.accept), m = Ct(c.method, f, e, o, u, i.signal), p = await s.invoke(f, m);
  if (p.status < 200 || p.status >= 300) throw new g(`HTTP Interface が非成功を返しました (${p.status})`);
  if (!e.result) return { values: {} };
  if (p.status === 204) throw new x("Result が宣言されているため 204 Response をマッピングできません");
  if (!be(p.headers.get("content-type"))) throw new x("JSON Result に Content-Type: application/json が必要です");
  let h;
  try {
    h = JSON.parse(await p.text());
  } catch {
    throw new x("JSON Response の解析に失敗しました");
  }
  return { values: Mt(e.result.outputs, h), representation: u == null ? void 0 : u.mediaType };
}
function Ct(e, t, r, n, o, i) {
  ye(r.inputs, n);
  const s = new Headers();
  if (o && s.set("Accept", o.mediaType), e === "GET") {
    for (const l of r.inputs) {
      const c = n[l.name];
      if (c !== void 0) {
        if (!["string", "number", "integer", "boolean"].includes(l.type)) throw new g(`GET では ${l.type} Input を直列化できません`);
        if (t.searchParams.has(l.name)) throw new g(`既存 query と Input name が衝突しています: ${l.name}`);
        t.searchParams.append(l.name, ve(c, l.type));
      }
    }
    return { method: e, headers: s, signal: i };
  }
  if (e !== "POST" && e !== "PUT" && e !== "PATCH") throw new g(`HTTP method の Input mapping に対応していません: ${e}`);
  const a = {};
  for (const l of r.inputs) {
    const c = n[l.name];
    if (c !== void 0) {
      if (l.type === "binary") throw new g("binary Input の JSON mapping は未対応です");
      a[l.name] = c;
    }
  }
  return s.set("Content-Type", "application/json"), { method: e, headers: s, body: JSON.stringify(a), signal: i };
}
function ye(e, t) {
  for (const r of e) {
    const n = t[r.name];
    if (n === void 0) {
      if (r.required) throw new w(`required Input が不足しています: ${r.name}`);
      continue;
    }
    if (!yt(n, r.type)) throw new w(`Input の型が一致しません: ${r.name}`);
  }
}
function ve(e, t) {
  return t === "boolean" ? e === !0 ? "true" : "false" : String(e);
}
function yt(e, t) {
  switch (t) {
    case "string":
      return typeof e == "string";
    case "number":
      return typeof e == "number" && Number.isFinite(e);
    case "integer":
      return typeof e == "number" && Number.isInteger(e);
    case "boolean":
      return typeof e == "boolean";
    case "object":
      return typeof e == "object" && e !== null && !Array.isArray(e);
    case "array":
      return Array.isArray(e);
    case "binary":
      return typeof Blob < "u" && e instanceof Blob;
  }
}
function ge(e, t) {
  if (!e) return;
  const r = e.representations.find((n) => n.mediaType.toLowerCase() === "application/json");
  if (!r) throw new g("Draft 5 HTTP JSON baseline には application/json Representation が必要です");
  if (t && !t.split(",").some((n) => qt(n.trim().toLowerCase(), r.mediaType.toLowerCase()))) throw new g("指定された Accept と Representation が一致しません");
  return r;
}
function Ne(e, t) {
  if (!e) return;
  const r = e.representations[0];
  if (!r) throw new g("Result Representation がありません");
  if (t && !qt(t.toLowerCase(), r.mediaType.toLowerCase())) throw new g("指定された Accept と Representation が一致しません");
  return r;
}
function Mt(e, t) {
  if (typeof t != "object" || t === null || Array.isArray(t)) throw new x("JSON Result は top-level object である必要があります");
  const r = t, n = {};
  for (const o of e) {
    if (!(o.name in r)) throw new x(`Response に Output がありません: ${o.name}`);
    const i = r[o.name];
    if (!yt(i, o.type)) throw new x(`Output の型が一致しません: ${o.name}`);
    n[o.name] = i;
  }
  return n;
}
function Ft(e) {
  var r;
  if (!e || e.namespace !== mt || e.localName !== "api") throw new g("http:api Realization がありません");
  const t = (r = e.attributes.find((n) => n.namespace === "" && n.localName === "base")) == null ? void 0 : r.value;
  if (e.attributes.some((n) => n.namespace === "" && n.localName !== "base")) throw new g("http:api の未知属性です");
  if (e.text || e.children.length > 0) throw new g("http:api に子要素や文字データは指定できません");
  return { kind: "http:api", ...t !== void 0 ? { base: t } : {}, extension: e };
}
function xt(e) {
  var n, o;
  if (!e) return;
  if (e.namespace !== mt || e.localName !== "operation") throw new g("未対応の HTTP Mapping です");
  const t = (n = e.attributes.find((i) => i.namespace === "" && i.localName === "method")) == null ? void 0 : n.value, r = (o = e.attributes.find((i) => i.namespace === "" && i.localName === "path")) == null ? void 0 : o.value;
  if (!t || !/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(t) || r === void 0) throw new g("http:operation の method/path が不正です");
  if (e.attributes.some((i) => i.namespace === "" && i.localName !== "method" && i.localName !== "path")) throw new g("http:operation の未知属性です");
  if (e.text || e.children.length > 0 || !G(r) || $t(r)) throw new g("http:operation path が不正です");
  return { kind: "http:operation", method: t, path: r, extension: e };
}
function Ee(e, t, r) {
  if (!G(e) || !G(t ?? "") || !G(r) || $t(r)) throw new g("HTTP URI reference が不正です");
  let n;
  try {
    n = new URL(e);
  } catch {
    throw new g("AR-XML retrieval URL が不正です");
  }
  const o = new URL(t ?? "", n);
  if (o.protocol !== "http:" && o.protocol !== "https:" || !o.hostname) throw new g("HTTP base context が不正です");
  const i = new URL(r, o);
  if (i.hash = "", i.protocol !== "http:" && i.protocol !== "https:" || !i.hostname) throw new g("HTTP target が不正です");
  return i;
}
function Re(e) {
  return (e == null ? void 0 : e.namespace) === mt && e.localName === "api";
}
function be(e) {
  var n;
  if (!e) return !1;
  const t = e.split(";");
  if (((n = t[0]) == null ? void 0 : n.trim().toLowerCase()) !== "application/json") return !1;
  const r = /* @__PURE__ */ new Set();
  for (const o of t.slice(1)) {
    const i = /^\s*([^=\s;]+)\s*=\s*(?:"(?:[^"\\]|\\.)*"|[^\s;]+)\s*$/.exec(o);
    if (!i || r.has(i[1].toLowerCase())) return !1;
    r.add(i[1].toLowerCase());
  }
  return !0;
}
function qt(e, t) {
  return e === t || e === "*/*" || e.endsWith("/*") && t.startsWith(e.slice(0, -1));
}
function G(e) {
  return !/[^\x00-\x7f]/.test(e) && !/[\\\s\u0000-\u001f\u007f]/.test(e) && !/(?:^|[^%])%(?![0-9A-Fa-f]{2})/.test(e);
}
function $t(e) {
  return e.startsWith("//") || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(e);
}
class Ie {
  resolveCapability(t) {
    return [];
  }
  resolveProfile(t) {
    return [];
  }
}
class Or {
  constructor(t = [], r = []) {
    I(this, "capabilities");
    I(this, "profiles");
    this.capabilities = t, this.profiles = r;
  }
  resolveCapability(t) {
    return this.capabilities.filter((r) => r.identifier === t);
  }
  resolveProfile(t) {
    return this.profiles.filter((r) => r.identifier === t);
  }
}
function Vt(e, t, r) {
  const n = r.resolveProfile(t).filter((a) => a.identifier === t);
  if (n.length !== 1) return { resolution: "UNRESOLVED", conformance: "UNDETERMINED" };
  const o = n[0], i = new Set(e.capabilities.map((a) => a.semanticType));
  for (const a of o.requiredCapabilities ?? []) if (!i.has(a)) return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
  let s = !1;
  for (const a of o.capabilityRequirements ?? []) {
    if (a.required === !1) continue;
    const l = e.capabilities.filter((f) => f.semanticType === a.contractIdentifier);
    if (l.length === 0) return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
    const c = l.map((f) => Te(f, a));
    if (!c.includes("CONFORMANT")) {
      if (c.includes("UNDETERMINED")) {
        s = !0;
        continue;
      }
      return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
    }
  }
  for (const a of o.propertyRequirements ?? [])
    if (!e.properties.some((c) => c.type === a.type && (a.value === void 0 || c.value === a.value)) && a.required !== !1) return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
  for (const a of o.identifierRequirements ?? [])
    if (!e.identifiers.some((c) => c.type === a.type && (a.value === void 0 || c.value === a.value)) && a.required !== !1) return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
  for (const a of o.interfaceRequirements ?? [])
    if (!e.interfaces.some((c) => (a.id === void 0 || c.id === a.id) && (!a.requireRealization || c.realization !== void 0)) && a.required !== !1) return { resolution: "RESOLVED", conformance: "NON_CONFORMANT" };
  return { resolution: "RESOLVED", conformance: s ? "UNDETERMINED" : "CONFORMANT" };
}
function Te(e, t) {
  var o, i, s, a, l, c;
  if ((((o = t.requiredInputNames) == null ? void 0 : o.length) ?? 0) > 0 && !e.invocation || (((i = t.requiredOutputNames) == null ? void 0 : i.length) ?? 0) > 0 && !((s = e.invocation) != null && s.result)) return "UNDETERMINED";
  const r = new Set((a = e.invocation) == null ? void 0 : a.inputs.map((f) => f.name));
  if ((t.requiredInputNames ?? []).some((f) => !r.has(f))) return "NON_CONFORMANT";
  const n = new Set((c = (l = e.invocation) == null ? void 0 : l.result) == null ? void 0 : c.outputs.map((f) => f.name));
  return (t.requiredOutputNames ?? []).some((f) => !n.has(f)) ? "NON_CONFORMANT" : "CONFORMANT";
}
function Ae(e, t) {
  const r = t.resolveCapability(e).filter((n) => n.identifier === e);
  return r.length !== 1 ? { state: "UNRESOLVED" } : { state: "RESOLVED", contract: r[0] };
}
function Ue(e, t, r) {
  var a, l;
  if (r !== "RESOLVED" || !t) return "UNVALIDATED";
  const n = t.invocation;
  let o = !1, i = !1;
  if (!n && e.invocation && (o = !0), n && !e.invocation && (o = !0), n && e.invocation) {
    const c = n.inputs ?? [], f = e.invocation.inputs;
    c.length !== f.length && (o = !0);
    const u = new Set(t.permittedInputRequirednessNarrowing ?? []);
    for (const p of c) {
      const d = f.find((h) => h.name === p.name);
      if (!d || d.type !== p.type) {
        o = !0;
        continue;
      }
      p.required && !d.required && (o = !0), !p.required && d.required && !u.has(p.name) && (o = !0), (d.format !== p.format || d.unit !== p.unit) && (i = !0);
    }
    if (!!n.result != !!e.invocation.result && (o = !0), n.result && e.invocation.result) {
      n.result.outputs.length !== e.invocation.result.outputs.length && (o = !0);
      for (const h of n.result.outputs) {
        const N = e.invocation.result.outputs.find((T) => T.name === h.name);
        if (!N || N.type !== h.type) {
          o = !0;
          continue;
        }
        (N.format !== h.format || N.unit !== h.unit) && (i = !0);
      }
      const p = n.result.representations.map((h) => h.mediaType.toLowerCase()).sort(), d = e.invocation.result.representations.map((h) => h.mediaType.toLowerCase()).sort();
      (p.length !== d.length || p.some((h, N) => h !== d[N])) && (o = !0);
    }
    ((n.inputs ?? []).some((p) => {
      var d;
      return (((d = p.constraints) == null ? void 0 : d.length) ?? 0) > 0;
    }) || e.invocation.inputs.some((p) => {
      var d;
      return (((d = p.constraints) == null ? void 0 : d.length) ?? 0) > 0;
    }) || ((a = n.result) == null ? void 0 : a.outputs.some((p) => {
      var d;
      return (((d = p.constraints) == null ? void 0 : d.length) ?? 0) > 0;
    })) === !0 || ((l = e.invocation.result) == null ? void 0 : l.outputs.some((p) => {
      var d;
      return (((d = p.constraints) == null ? void 0 : d.length) ?? 0) > 0;
    })) === !0) && (i = !0);
  }
  const s = ke(jt(t), e.requirements);
  return o || s.conflict ? "CONFLICT" : i || s.unknown ? "UNVALIDATED" : "VALIDATED";
}
function Oe(e, t, r) {
  if (e.legacyDraft4) return { contractResolution: "UNRESOLVED", projectionValidation: "UNVALIDATED", availability: "READY", routes: [] };
  const n = Ae(e.semanticType, r), o = Ue(e, n.contract, n.state);
  if (!e.invocation) return { contractResolution: n.state, projectionValidation: o, routes: [] };
  const i = ut(e.requirements), s = n.contract ? jt(n.contract) : [], a = n.state === "RESOLVED" ? ut(s) : "UNKNOWN", l = e.interfaceUses.map((f) => Se(Dt(e.localId, f, e.interfaceUses), f, t.find((u) => u.id === f.ref), o, i, a)), c = Pe(l);
  return { contractResolution: n.state, projectionValidation: o, ...c ? { availability: c } : {}, routes: l };
}
function Se(e, t, r, n, o, i) {
  var m;
  if (!r) return { routeId: e, interfaceRef: t.ref, requirement: St([o, i]), capabilityRequirement: o, contractRequirement: i, interfaceRequirement: "SATISFIED", attachment: "SATISFIED", support: "UNSUPPORTED", availability: "UNAVAILABLE", reason: "Interface が存在しません" };
  const s = ut(r.requirements), a = St([o, i, s]), l = r.attachment ? "UNKNOWN" : "SATISFIED";
  if (!r.realization) return { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: "UNSUPPORTED", availability: "UNAVAILABLE", reason: "Realization がありません" };
  if (r.realization.extension.namespace !== "https://relink.dev/ns/arxml/http/0.1" || r.realization.extension.localName !== "api") return { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: "UNKNOWN", availability: "UNKNOWN", reason: "未知の Realization です" };
  try {
    Ft(r.realization.extension);
  } catch {
    return { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: "UNSUPPORTED", availability: "UNAVAILABLE", reason: "HTTP Realization が不正です" };
  }
  let c = "SUPPORTED", f = "";
  const u = (m = t.mapping) == null ? void 0 : m.extension;
  if (u && (u.namespace !== "https://relink.dev/ns/arxml/http/0.1" || u.localName !== "operation"))
    c = "UNKNOWN";
  else
    try {
      const p = xt(u);
      p ? f = p.method : c = "UNSUPPORTED";
    } catch {
      c = "UNSUPPORTED";
    }
  return c === "SUPPORTED" && !["GET", "POST", "PUT", "PATCH"].includes(f) && (c = "UNSUPPORTED"), n === "CONFLICT" || c === "UNSUPPORTED" || a === "UNSATISFIED" ? { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: c, availability: "UNAVAILABLE", reason: n === "CONFLICT" ? "Capability projection が CONFLICT です" : "HTTP Mapping が未対応です" } : n === "UNVALIDATED" || a === "UNKNOWN" || l === "UNKNOWN" || c === "UNKNOWN" ? { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: c, availability: "UNKNOWN", reason: "必要な評価が UNKNOWN です" } : { routeId: e, interfaceRef: t.ref, requirement: a, capabilityRequirement: o, contractRequirement: i, interfaceRequirement: s, attachment: l, support: c, availability: "READY" };
}
function ut(e) {
  return e.length === 0 ? "SATISFIED" : "UNKNOWN";
}
function St(e) {
  return e.includes("UNSATISFIED") ? "UNSATISFIED" : e.includes("UNKNOWN") ? "UNKNOWN" : "SATISFIED";
}
function jt(e) {
  return e.requirements ?? [];
}
function ke(e, t) {
  const r = /* @__PURE__ */ new Set();
  let n = !1;
  for (const o of e) {
    const i = t.findIndex((s, a) => !r.has(a) && Le(o, s));
    if (i >= 0) {
      r.add(i);
      continue;
    }
    if (t.some((s) => s.type === o.type)) {
      n = !0;
      continue;
    }
    return { conflict: !0, unknown: n };
  }
  return { conflict: !1, unknown: n };
}
function Le(e, t) {
  return e.type === t.type && Ht(e.extensions, t.extensions);
}
function Ht(e, t) {
  return e.length !== t.length ? !1 : e.every((r, n) => {
    const o = t[n];
    return r.namespace === (o == null ? void 0 : o.namespace) && r.localName === o.localName && r.text === o.text && r.attributes.length === ((o == null ? void 0 : o.attributes.length) ?? -1) && r.attributes.every((i, s) => {
      const a = o == null ? void 0 : o.attributes[s];
      return i.namespace === (a == null ? void 0 : a.namespace) && i.localName === a.localName && i.value === a.value;
    }) && De(r.children, (o == null ? void 0 : o.children) ?? []);
  });
}
function De(e, t) {
  return e.length !== t.length ? !1 : e.every((r, n) => Ht([r], t[n] ? [t[n]] : []));
}
function Pe(e) {
  return e.some((t) => t.availability === "READY") ? "READY" : e.some((t) => t.availability === "UNKNOWN") ? "UNKNOWN" : (e.length > 0, "UNAVAILABLE");
}
function Sr(e, t, r) {
  return Vt(e, t, r);
}
function Ce(e, t) {
  let r;
  try {
    xe(e), r = JSON.parse(e);
  } catch (m) {
    throw m instanceof ct ? m : new ct(`Manifest JSON の構文が正しくありません: ${t}`, m);
  }
  if (!Kt(r)) throw new M("Manifest は JSON object である必要があります");
  if (r.manifestVersion !== "0.1") throw new M("Manifest の manifestVersion は 0.1 である必要があります");
  const n = J(r, "anchor"), o = J(r, "entity"), i = J(r, "description"), s = J(r, "lifecycle"), a = X(n, "id", "anchor"), l = X(o, "id", "entity"), c = X(i, "location", "description"), f = X(s, "status", "lifecycle");
  if (!Me.test(a)) throw new M("Manifest の anchor.id が UUID ではありません");
  if (!Fe(l)) throw new M("Manifest の entity.id は絶対 URI である必要があります");
  let u;
  try {
    u = new URL(c);
  } catch {
    throw new M(`Manifest の description.location が不正です: ${c}`);
  }
  if (u.protocol !== "https:") throw new M("Manifest の description.location は HTTPS URL である必要があります");
  if (f !== "active" && f !== "suspended" && f !== "retired") throw new M("Manifest の lifecycle.status が不正です");
  return Ve(a, t), { manifestVersion: "0.1", anchorId: a, entityId: l, descriptionLocation: u.href, lifecycleStatus: f };
}
const Me = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function J(e, t) {
  const r = e[t];
  if (!Kt(r)) throw new M(`Manifest の ${t} は object である必要があります`);
  return r;
}
function X(e, t, r) {
  const n = e[t];
  if (typeof n != "string" || n.length === 0) throw new M(`Manifest の ${r}.${t} は必須の文字列です`);
  return n;
}
function Fe(e) {
  try {
    return new URL(e).protocol.length > 0;
  } catch {
    return !1;
  }
}
function xe(e) {
  const t = [];
  let r = 0;
  for (; r < e.length; ) {
    const n = e[r];
    if (n === "{") {
      t.push(/* @__PURE__ */ new Set()), r += 1;
      continue;
    }
    if (n === "}") {
      t.pop(), r += 1;
      continue;
    }
    if (n !== '"') {
      r += 1;
      continue;
    }
    const o = qe(e, r);
    r = o.end;
    const i = $e(e, r);
    if (e[i] !== ":" || t.length === 0) continue;
    const s = t[t.length - 1];
    if (s) {
      if (s.has(o.value)) throw new ct(`Manifest JSON に重複した member name があります: ${o.value}`);
      s.add(o.value);
    }
  }
}
function qe(e, t) {
  let r = t + 1;
  for (; r < e.length; ) {
    if (e[r] === "\\") {
      r += 2;
      continue;
    }
    if (e[r] === '"') {
      const n = e.slice(t, r + 1);
      return { value: JSON.parse(n), end: r + 1 };
    }
    r += 1;
  }
  throw new SyntaxError("Unterminated JSON string");
}
function $e(e, t) {
  let r = t;
  for (; r < e.length && /\s/.test(e[r] ?? ""); ) r += 1;
  return r;
}
function Ve(e, t) {
  let r;
  try {
    r = new URL(t);
  } catch {
    return;
  }
  const n = r.pathname.match(/\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/manifest\/?$/i);
  if (n && n[1].toLowerCase() !== e.toLowerCase()) throw new M("Manifest の anchor.id が取得URLの UUID と一致しません");
}
function Kt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function vt(e) {
  const t = e.text.trim();
  return {
    namespace: e.namespace,
    localName: e.localName,
    attributes: e.attributes.map((r) => ({ namespace: r.namespace, localName: r.localName, value: r.value })),
    children: e.children.map(vt),
    ...t.length > 0 ? { text: t } : {}
  };
}
const S = "https://relink.dev/ns/arxml/core/0.1", je = ["string", "number", "integer", "boolean", "binary", "object", "array"], _t = "http://www.w3.org/2000/xmlns/";
function He(e, t, r = {}) {
  const n = e.root;
  if (!n || n.localName !== "ar-entity" || n.namespace !== S) throw new w("Draft 5 の ar-entity root が必要です");
  if (v(n, ["version"]), y(n, "version") !== "0.1") throw new w("version 属性には 0.1 が必要です");
  E(n, "ar-entity");
  const o = z(n, ["category", "identifiers", "properties", "subjects", "profiles", "interfaces", "capabilities"]), i = o.get("category"), s = i ? nr(i, "category") : void 0, a = Ke(o.get("identifiers")), l = ze(o.get("subjects")), c = st(l.map((h) => h.id), "Subject"), f = _e(o.get("properties")), u = We(o.get("profiles")), m = Be(o.get("interfaces")), p = st(m.map((h) => h.id), "Interface"), d = Je(o.get("capabilities"), r.format === "draft4");
  st(d.map((h) => h.localId), "Capability");
  for (const h of a) if (h.subjectRef && !c.has(h.subjectRef)) throw new w(`Identifier の subject-ref が解決できません: ${h.subjectRef}`);
  for (const h of d) {
    if (h.subjectRef && !c.has(h.subjectRef)) throw new w(`Capability の subject-ref が解決できません: ${h.subjectRef}`);
    for (const N of h.interfaceUses) if (!p.has(N.ref)) throw new w(`InterfaceUse の ref が解決できません: ${N.ref}`);
  }
  return { url: t, ...s ? { category: s } : {}, metadata: k(n), identifiers: a, properties: f.properties, propertyExtensions: f.extensions, subjects: l, profileClaims: u, interfaces: m, capabilities: d };
}
function z(e, t) {
  const r = /* @__PURE__ */ new Map();
  for (const n of e.children) {
    if (C(n), !t.includes(n.localName)) throw new w(`未知の Core 要素です: ${n.localName}`);
    if (r.has(n.localName)) throw new w(`Core container が重複しています: ${n.localName}`);
    r.set(n.localName, n);
  }
  return r;
}
function Ke(e) {
  return e ? (v(e, []), E(e, "identifiers"), e.children.map((t) => {
    C(t, "identifier"), v(t, ["type", "value", "subject-ref"]), W(t, "identifier");
    const r = O(y(t, "type"), "identifier/@type"), n = O(y(t, "value"), "identifier/@value");
    return { type: r, value: n, ...y(t, "subject-ref") ? { subjectRef: y(t, "subject-ref") } : {}, metadata: k(t) };
  })) : [];
}
function _e(e) {
  if (!e) return { properties: [], extensions: [] };
  v(e, []), E(e, "properties");
  const t = [], r = [];
  for (const n of e.children) {
    if (n.namespace !== S) {
      t.push(vt(n));
      continue;
    }
    C(n, "property"), v(n, ["type", "value", "unit"]), W(n, "property");
    const o = n.children.map((i) => et(i, "property"));
    r.push({ type: O(y(n, "type"), "property/@type"), value: O(y(n, "value"), "property/@value"), ...y(n, "unit") ? { unit: y(n, "unit") } : {}, ...o.length > 0 ? { extensions: o } : {}, metadata: k(n) });
  }
  return { properties: r, extensions: t };
}
function ze(e) {
  return e ? (v(e, []), E(e, "subjects"), e.children.map((t) => (C(t, "subject"), v(t, ["id", "type"]), W(t, "subject"), { id: O(y(t, "id"), "subject/@id"), ...y(t, "type") ? { type: y(t, "type") } : {}, metadata: k(t) }))) : [];
}
function We(e) {
  return e ? (v(e, []), E(e, "profiles"), e.children.map((t) => (C(t, "conforms-to"), v(t, ["href"]), W(t, "conforms-to"), { href: gt(y(t, "href"), "conforms-to/@href"), metadata: k(t) }))) : [];
}
function Be(e) {
  return e ? (v(e, []), E(e, "interfaces"), e.children.map((t) => {
    C(t, "interface"), v(t, ["id"]), E(t, "interface");
    const r = z(t, ["attachment", "realization", "requirements"]), n = r.get("attachment"), o = r.get("realization");
    if (!n && !o) throw new w("Interface には attachment または realization が必要です");
    return { id: O(y(t, "id"), "interface/@id"), ...n ? { attachment: { extension: ft(n, "attachment") } } : {}, ...o ? { realization: { extension: ft(o, "realization") } } : {}, requirements: Wt(r.get("requirements")), metadata: k(t) };
  })) : [];
}
function Je(e, t) {
  return e ? (v(e, []), E(e, "capabilities"), e.children.map((r) => {
    if (C(r, "capability"), v(r, ["id", "type", "subject-ref"]), E(r, "capability"), r.children.some((s) => s.namespace === S && ["inputs", "result", "interfaces"].includes(s.localName))) {
      if (!t) throw new w("Draft 4 Capability grammar は明示的な format=draft4 でのみ受理できます");
      return Xe(r);
    }
    const n = z(r, ["requirements", "invocation", "interface-uses"]), o = Qe(n.get("invocation"));
    return { localId: O(y(r, "id"), "capability/@id"), semanticType: gt(y(r, "type"), "capability/@type"), ...y(r, "subject-ref") ? { subjectRef: y(r, "subject-ref") } : {}, requirements: Wt(n.get("requirements")), ...o ? { invocation: o } : {}, interfaceUses: er(n.get("interface-uses")), metadata: k(r) };
  })) : [];
}
function Xe(e) {
  v(e, ["id", "type"]);
  const t = e.children.find((c) => c.namespace === S && c.localName === "inputs"), r = e.children.find((c) => c.namespace === S && c.localName === "result"), n = e.children.find((c) => c.namespace === S && c.localName === "interfaces"), o = t ? Ye(t) : [], i = r ? Ge(r) : void 0, s = n ? Ze(n) : [], a = O(y(e, "id"), "capability/@id"), l = gt(y(e, "type"), "capability/@type");
  return { localId: a, semanticType: l, inputs: o, result: i, interfaces: s, requirements: [], invocation: { inputs: o, ...i ? { result: i } : {} }, interfaceUses: [], legacyDraft4: !0, contractResolution: "UNRESOLVED", projectionValidation: "UNVALIDATED", availability: "READY", metadata: k(e) };
}
function Ye(e) {
  return v(e, []), E(e, "inputs"), e.children.map((t) => tt(t, !0));
}
function Ge(e) {
  v(e, []), E(e, "result");
  const t = e.children.find((n) => n.localName === "outputs");
  t && (v(t, []), E(t, "outputs"));
  const r = e.children.find((n) => n.localName === "representations");
  return { outputs: t ? t.children.map((n) => tt(n, !1)) : [], representations: r ? zt(r) : [] };
}
function Ze(e) {
  return v(e, []), E(e, "interfaces"), e.children.map((t) => {
    C(t, "interface"), v(t, ["type", "method", "endpoint", "encoding"]), W(t, "interface");
    const r = y(t, "type"), n = y(t, "method");
    if (r !== "http" || n !== "GET" && n !== "POST") throw new w("Draft 4 HTTP Interface が不正です");
    const o = O(y(t, "endpoint"), "interface/@endpoint"), i = y(t, "encoding");
    if (i !== void 0 && i !== "json") throw new w("interface/@encoding が不正です");
    return { type: "http", method: n, endpoint: o, ...i ? { encoding: i } : {} };
  });
}
function Qe(e) {
  if (!e) return;
  v(e, []), E(e, "invocation");
  const t = z(e, ["inputs", "result"]), r = t.get("inputs");
  let n = [];
  r && (v(r, []), E(r, "inputs"), n = r.children.map((s) => tt(s, !0)), Bt(n, "input"));
  const o = t.get("result"), i = o ? tr(o) : void 0;
  return { inputs: n, ...i ? { result: i } : {}, metadata: k(e) };
}
function tr(e) {
  v(e, []), E(e, "result");
  const t = z(e, ["outputs", "representations"]), r = t.get("outputs");
  if (!r) throw new w("result には outputs が必要です");
  v(r, []), E(r, "outputs");
  const n = r.children.map((s) => tt(s, !1));
  if (Bt(n, "output"), n.length === 0) throw new w("result の outputs は1件以上必要です");
  const o = t.get("representations"), i = o ? zt(o) : [];
  return { outputs: n, representations: i };
}
function zt(e) {
  return v(e, []), E(e, "representations"), e.children.map((t) => {
    C(t, "representation"), v(t, ["media-type"]), W(t, "representation");
    const r = O(y(t, "media-type"), "representation/@media-type");
    if (!or(r)) throw new w("representation media-type が不正です");
    return { mediaType: r, metadata: k(t) };
  });
}
function tt(e, t) {
  C(e, t ? "input" : "output"), v(e, t ? ["name", "type", "required", "format", "unit"] : ["name", "type", "format", "unit"]), E(e, t ? "input" : "output");
  const r = rr(e);
  for (const a of e.children) if (a.namespace !== S || a.localName !== "constraints") throw new w(`${t ? "input" : "output"} の未知の子要素です: ${a.localName}`);
  const n = O(y(e, "name"), `${t ? "input" : "output"}/@name`), o = y(e, "type");
  if (!o || !je.includes(o)) throw new w(`${t ? "input" : "output"} type が未定義です: ${o ?? ""}`);
  const i = { name: n, type: o, ...y(e, "format") ? { format: y(e, "format") } : {}, ...y(e, "unit") ? { unit: y(e, "unit") } : {}, ...r.length > 0 ? { constraints: r } : {}, metadata: k(e) };
  if (!t) return i;
  const s = y(e, "required");
  if (s !== void 0 && s !== "true" && s !== "false") throw new w("input/@required は true または false である必要があります");
  return { ...i, required: s !== "false" };
}
function Wt(e) {
  return e ? (v(e, []), E(e, "requirements"), e.children.map((t) => {
    C(t, "requirement"), v(t, ["type"]);
    const r = t.children.map((n) => et(n, "requirement"));
    return E(t, "requirement"), { type: O(y(t, "type"), "requirement/@type"), extensions: r, metadata: k(t) };
  })) : [];
}
function er(e) {
  return e ? (v(e, []), E(e, "interface-uses"), e.children.map((t) => {
    C(t, "interface-use"), v(t, ["ref"]), E(t, "interface-use");
    const n = z(t, ["mapping"]).get("mapping");
    return { ref: O(y(t, "ref"), "interface-use/@ref"), ...n ? { mapping: { extension: ft(n, "mapping") } } : {}, metadata: k(t) };
  })) : [];
}
function ft(e, t) {
  if (v(e, []), E(e, t), e.children.length !== 1) throw new w(`${t} には foreign Extension root が1つ必要です`);
  return et(e.children[0], t);
}
function et(e, t) {
  if (e.namespace === S || e.namespace.length === 0) throw new w(`${t} には foreign namespaced Extension が必要です`);
  return vt(e);
}
function rr(e) {
  const t = e.children.filter((n) => n.namespace === S && n.localName === "constraints");
  if (t.length > 1) throw new w("constraints wrapper が重複しています");
  const r = t[0];
  return r ? (v(r, []), E(r, "constraints"), r.children.map((n) => et(n, "constraints"))) : [];
}
function C(e, t) {
  if (e.namespace !== S || t && e.localName !== t) throw new w(`Core 要素が不正です: ${e.localName}`);
}
function v(e, t) {
  for (const r of e.attributes)
    if (r.namespace !== _t && !(r.namespace !== "" && r.namespace !== S) && (r.namespace === S || !t.includes(r.localName)))
      throw new w(`未知の Core/unqualified attribute です: ${e.localName}/@${r.localName}`);
}
function k(e) {
  return e.attributes.filter((t) => t.namespace !== "" && t.namespace !== S && t.namespace !== _t).map((t) => ({ namespace: t.namespace, localName: t.localName, value: t.value }));
}
function y(e, t) {
  var r;
  return (r = e.attributes.find((n) => n.namespace === "" && n.localName === t)) == null ? void 0 : r.value;
}
function E(e, t) {
  if (e.text.trim().length > 0) throw new w(`${t} に予期しない文字データがあります`);
}
function W(e, t) {
  if (E(e, t), e.children.length > 0) throw new w(`${t} に予期しない子要素があります`);
}
function nr(e, t) {
  const r = e.text.trim();
  if (r.length === 0 || e.children.length > 0) throw new w(`${t} は空でない文字列が必要です`);
  return v(e, []), r;
}
function O(e, t) {
  if (!e || e.trim().length === 0) throw new w(`${t} は必須です`);
  return e;
}
function st(e, t) {
  const r = /* @__PURE__ */ new Set();
  for (const n of e) {
    if (r.has(n)) throw new w(`${t} id が重複しています: ${n}`);
    r.add(n);
  }
  return r;
}
function Bt(e, t) {
  const r = /* @__PURE__ */ new Set();
  for (const n of e) {
    if (r.has(n.name)) throw new w(`${t} name が重複しています: ${n.name}`);
    r.add(n.name);
  }
}
function gt(e, t) {
  var i;
  const r = O(e, t);
  let n;
  try {
    n = new URL(r);
  } catch {
    throw new w(`${t} は絶対 Semantic Identifier が必要です`);
  }
  if (!n.protocol || (n.protocol === "http:" || n.protocol === "https:") && !n.hostname) throw new w(`${t} は絶対 Semantic Identifier が必要です`);
  const o = (i = n.pathname.split("/").filter(Boolean).at(-1)) == null ? void 0 : i.toLowerCase();
  if (!o || o === "latest") throw new w(`${t} は exact-versioned identifier が必要です`);
  return r;
}
function or(e) {
  return /^[^\s/;]+\/[^\s/;]+(?:\s*;\s*[^\s=;]+\s*=\s*(?:[^\s;]+|"[^"]*"))*$/.test(e);
}
class Jt {
  permits(t, r) {
    const n = new URL(r);
    return t.protocol !== "http:" && t.protocol !== "https:" ? !1 : n.protocol !== "https:" || t.protocol === "https:";
  }
}
class kr {
  constructor(t = {}) {
    I(this, "xmlParser");
    I(this, "resourceFetcher");
    I(this, "httpInvoker");
    I(this, "networkPolicy");
    I(this, "resourceNetworkPolicy");
    I(this, "semanticRegistry");
    I(this, "documentFormat");
    this.xmlParser = t.xmlParser ?? new fe(), this.resourceFetcher = t.resourceFetcher ?? new ce(globalThis.fetch.bind(globalThis), { credentials: t.resourceCredentials }), this.httpInvoker = t.httpInvoker ?? new ue(), this.networkPolicy = t.networkPolicy ?? new he(), this.resourceNetworkPolicy = t.resourceNetworkPolicy ?? new Jt(), this.semanticRegistry = t.semanticRegistry ?? new Ie(), this.documentFormat = t.documentFormat ?? "draft5";
  }
  /** AR-XML または明示 Manifest 経由の description を取得します。Capability は実行しません。 */
  async load(t, r = {}) {
    const n = q(t), o = await this.fetchDocumentResource(t, n.href, r, ir(n.href));
    if (kt(o)) {
      const i = Ce(o.body, q(o.responseUrl).href), s = q(i.descriptionLocation);
      return this.buildRuntimeDocument(await this.fetchDocumentResource(s.href, s.href, r, !1));
    }
    return this.buildRuntimeDocument(o);
  }
  async fetchDocumentResource(t, r, n, o) {
    const i = q(r);
    this.assertResourceRequest(q(t), i.href);
    const s = { signal: n.signal, credentials: n.credentials, beforeRequest: (c) => this.assertResourceRequest(q(c), i.href) };
    let a;
    try {
      a = await sr(this.resourceFetcher, t, s);
    } catch (c) {
      throw o ? new At("Manifest の取得中に通信エラーが発生しました", t, void 0, c) : c;
    }
    if (a.status < 200 || a.status >= 300)
      throw o || kt(a) ? new At(`Manifest の取得に失敗しました (${a.status})`, a.responseUrl, a.status, new at(a.status, a.responseUrl)) : new at(a.status, a.responseUrl);
    const l = q(a.responseUrl);
    this.assertResourceRequest(l, i.href);
    for (const c of a.redirectUrls ?? []) this.assertResourceRequest(q(c), i.href);
    return a;
  }
  buildRuntimeDocument(t) {
    const r = q(t.responseUrl);
    return new ar(He(this.xmlParser.parse(t.body), r.href, { format: this.documentFormat }), this.httpInvoker, this.networkPolicy, this.semanticRegistry);
  }
  assertResourceRequest(t, r) {
    if (new URL(r).protocol === "https:" && t.protocol === "http:") throw new se(r, t.href);
    if (!this.resourceNetworkPolicy.permits(t, r)) throw new ae(t.href);
  }
}
function kt(e) {
  var r, n;
  const t = (n = (r = e.contentType) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : n.trim().toLowerCase();
  return t === "application/json" || (t == null ? void 0 : t.endsWith("+json")) === !0 || e.body.trimStart().startsWith("{");
}
function ir(e) {
  const t = new URL(e).pathname.toLowerCase();
  return t.endsWith("/manifest") || t.endsWith("/manifest.json") || t.endsWith(".manifest");
}
function q(e) {
  let t;
  try {
    t = new URL(e);
  } catch (r) {
    throw new _("AR-XML のURLが不正です", r);
  }
  if (t.protocol !== "http:" && t.protocol !== "https:") throw new _("AR-XML のURLにはHTTP(S)を指定してください");
  return t;
}
async function sr(e, t, r) {
  if (e.fetchResource) return e.fetchResource(t, r);
  if (e.fetchText) return { requestedUrl: t, responseUrl: t, status: 200, body: await e.fetchText(t, r.signal) };
  throw new _("AR-XML の取得Adapterが設定されていません");
}
class ar {
  constructor(t, r, n, o) {
    this.document = t, this.httpInvoker = r, this.networkPolicy = n, this.semanticRegistry = o;
  }
  get url() {
    return this.document.url;
  }
  get category() {
    return this.document.category;
  }
  get metadata() {
    return this.document.metadata;
  }
  get identifiers() {
    return this.document.identifiers;
  }
  get properties() {
    return this.document.properties;
  }
  get propertyExtensions() {
    return this.document.propertyExtensions;
  }
  get subjects() {
    return this.document.subjects;
  }
  get profileClaims() {
    return this.document.profileClaims;
  }
  get interfaces() {
    return this.document.interfaces;
  }
  get capabilities() {
    return this.document.capabilities;
  }
  getCapability(t) {
    const r = this.document.capabilities.find((n) => n.localId === t);
    return r ? new cr(r, this.document, this.httpInvoker, this.networkPolicy, this.semanticRegistry) : void 0;
  }
  evaluateCapability(t) {
    var r;
    return (r = this.getCapability(t)) == null ? void 0 : r.evaluation;
  }
  evaluateProfile(t) {
    return Vt(this.document, t, this.semanticRegistry);
  }
}
class cr {
  constructor(t, r, n, o, i) {
    I(this, "snapshot");
    this.capability = t, this.document = r, this.httpInvoker = n, this.networkPolicy = o, this.snapshot = Oe(t, r.interfaces, i);
  }
  get definition() {
    return this.capability;
  }
  get evaluation() {
    return this.snapshot;
  }
  get availability() {
    return this.snapshot.availability;
  }
  async invoke(t, r = {}) {
    if (this.capability.legacyDraft4) {
      if (this.snapshot.availability !== "READY") throw new w(`Capability route が READY ではありません: ${this.snapshot.availability ?? "UNAVAILABLE"}`);
      return Ot(this.capability, this.document.interfaces, this.document.url, t, r, this.httpInvoker, this.networkPolicy);
    }
    const n = this.snapshot.routes.filter((i) => i.availability === "READY"), o = r.routeId !== void 0 ? n.find((i) => i.routeId === r.routeId) : r.interfaceRef !== void 0 ? ur(n, r.interfaceRef) : n.length === 1 ? n[0] : void 0;
    if (!o) throw new w(`READY な InterfaceUse route が一意に選択されていません: ${r.routeId ?? r.interfaceRef ?? this.snapshot.availability ?? "UNAVAILABLE"}`);
    if (r.interfaceRef !== void 0 && o.interfaceRef !== r.interfaceRef) throw new w("routeId と interfaceRef が一致しません");
    return Ot(this.capability, this.document.interfaces, this.document.url, t, { ...r, routeId: o.routeId, interfaceRef: o.interfaceRef }, this.httpInvoker, this.networkPolicy);
  }
}
function ur(e, t) {
  const r = e.filter((n) => n.interfaceRef === t);
  return r.length === 1 ? r[0] : void 0;
}
class Lr {
  constructor(t = []) {
    I(this, "processors");
    this.processors = t;
  }
  find(t, r) {
    return this.processors.find((n) => n.namespace === t.namespace && n.localName === t.localName && n.slots.includes(r));
  }
}
function Xt(e) {
  if (typeof e != "object" || e === null || Array.isArray(e)) throw new Error("expected object");
  return e;
}
function lt(e) {
  return Array.isArray(e) ? "[" + e.map(lt).join(",") + "]" : e !== null && typeof e == "object" ? "{" + Object.keys(e).sort().map((t) => JSON.stringify(t) + ":" + lt(e[t])).join(",") + "}" : JSON.stringify(e);
}
function Yt(e) {
  const t = new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(e);
  let r = 0;
  const n = /[ \t\r\n]*/y, o = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"|true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y, i = () => new Error("invalid strict JSON");
  function s() {
    n.lastIndex = r, n.exec(t), r = n.lastIndex;
  }
  function a() {
    o.lastIndex = r;
    const u = o.exec(t);
    if (!u) throw i();
    return r = o.lastIndex, JSON.parse(u[0]);
  }
  function l(u) {
    return typeof u == "number" && !Number.isFinite(u) || typeof u == "string" && /[\uD800-\uDFFF]/u.test(u);
  }
  function c(u) {
    if (u > 48) throw i();
    s();
    const m = r;
    if (t[r] === "{" || t[r] === "[") {
      const d = t[r++] === "{", h = d ? "}" : "]", N = /* @__PURE__ */ new Map(), T = [], B = /* @__PURE__ */ Object.create(null);
      let j = !1, b = !1;
      if (s(), t[r] !== h)
        for (; ; ) {
          if (d) {
            if (t[r] !== '"') throw i();
            const U = a();
            if (s(), t[r++] !== ":") throw i();
            j || (j = N.has(U) || l(U));
            const H = c(u + 1);
            b || (b = !!H.invalid), N.set(U, H), B[U] = H.value;
          } else {
            const U = c(u + 1);
            b || (b = !!U.invalid), T.push(U);
          }
          if (s(), t[r] === h) break;
          if (t[r++] !== ",") throw i();
          s();
        }
      r++;
      const L = t.slice(m, r), $ = j || b;
      return d ? { value: B, raw: L, fields: N, invalid: $, invalidMembers: j } : { value: T.map((U) => U.value), raw: L, items: T, invalid: $ };
    }
    const p = a();
    return { value: p, raw: t.slice(m, r), invalid: l(p) };
  }
  const f = c(0);
  if (s(), r !== t.length) throw i();
  return f;
}
function Nt(e) {
  var i;
  const t = e == null ? void 0 : e.fields, r = t == null ? void 0 : t.get("payload"), n = (i = t == null ? void 0 : t.get("signature")) == null ? void 0 : i.value;
  if (e != null && e.invalid || !(r != null && r.fields) || typeof n != "string" || !hr(n))
    throw new Error("invalid envelope");
  const o = lt(r.value);
  if (r.fields.has("signature") || o !== r.raw) throw new Error("noncanonical payload");
  return { payload: Xt(r.value), fields: r.fields, bytes: new TextEncoder().encode(o), signature: n };
}
function fr(e) {
  return Nt(Yt(e));
}
function* lr(e) {
  var o;
  const t = Yt(e), r = t.fields, n = (o = r == null ? void 0 : r.get("records")) == null ? void 0 : o.items;
  if (!r || !(n != null && n.length) || t.invalidMembers) throw new Error("invalid authority wrapper");
  for (const [i, s] of r)
    if (i !== "records" && s.invalid) throw new Error("invalid authority wrapper");
  for (const i of n) yield Nt(i);
}
function pr(e) {
  return Nt(e.fields.get("transfer"));
}
const dr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function hr(e) {
  if (!/^[A-Za-z0-9_-]+$/.test(e)) return !1;
  const t = e.length % 4;
  if (t === 0) return !0;
  const r = dr.indexOf(e.charAt(e.length - 1));
  return t === 2 ? (r & 15) === 0 : t === 3 && (r & 3) === 0;
}
function Z(e, t) {
  if (!/^[A-Za-z0-9_-]+$/.test(e) || e.length !== Math.ceil(t * 8 / 6)) throw new Error("invalid base64url");
  const r = atob(e.replace(/-/g, "+").replace(/_/g, "/")), n = btoa(r).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (r.length !== t || n !== e) throw new Error("noncanonical base64url");
  return Uint8Array.from(r, (o) => o.charCodeAt(0));
}
function D(e, t) {
  const r = e[t];
  if (typeof r != "string" || !r) throw new Error("invalid field: " + t);
  return r;
}
function F(e, t) {
  const r = e[t];
  if (typeof r != "number" || !Number.isSafeInteger(r) || r < 0) throw new Error("invalid integer: " + t);
  return r;
}
const Et = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
function rt(e) {
  if (!/^[A-Za-z][A-Za-z0-9+.\-]*:/.test(e) || /[^\x21-\x7e]|[\\"<>`{}|^]|%(?![0-9a-f]{2})/i.test(e))
    throw new Error("invalid absolute URI");
  return new URL(e);
}
class K extends Error {
}
class Gt extends Error {
}
class pt extends Error {
}
function Zt(e, t) {
  if (e.l2Version !== "0.1" || e.statementType !== t) throw new Error("unsupported L2 object");
}
function Qt(e, t) {
  Zt(e, t);
  const r = D(e, "anchorId"), n = D(e, "entityId"), o = F(e, "issuedAt"), i = F(e, "expiresAt");
  if (!Et.test(r) || i <= o) throw new Error("invalid Anchor or validity");
  return rt(n), { anchorId: r, entityId: n, issuedAt: o, expiresAt: i, algorithm: D(e, "algorithm"), epochId: D(e, "epochId") };
}
function dt(e) {
  return Z(e, 8), e;
}
async function te(e) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", e))].map((t) => t.toString(16).padStart(2, "0")).join("");
}
async function ee(e) {
  if (e.algorithm !== "ed25519") throw new Error("unsupported Record key algorithm");
  const t = new Uint8Array(await crypto.subtle.digest("SHA-256", Z(e.publicKey, 32))), r = btoa(String.fromCharCode(...t.slice(0, 8))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (e.keyId !== r) throw new K("public key does not match keyId");
}
async function Q(e, t) {
  const r = Z(t, 32), n = Z(e.signature, 64);
  try {
    const o = await crypto.subtle.importKey("raw", r, "Ed25519", !1, ["verify"]);
    return await crypto.subtle.verify("Ed25519", o, n, e.bytes);
  } catch (o) {
    throw o instanceof DOMException && o.name === "NotSupportedError" ? new pt() : o;
  }
}
function wr(e, t) {
  return e.validFrom <= t && t <= e.validUntil;
}
function ht(e, t) {
  return (e == null ? void 0 : e.status) === "current" && wr(e, t);
}
async function mr(e) {
  const t = e.payload, r = Qt(t, "authority"), n = F(t, "recordGeneration"), o = F(t, "statementFloor"), i = dt(D(t, "signerKeyId")), s = t.prevRecordDigest;
  if (r.algorithm !== "ed25519" || !Array.isArray(t.keys) || t.keys.length === 0 || !(s === null || typeof s == "string" && /^[0-9a-f]{64}$/.test(s)))
    throw new Error("invalid authority payload");
  const a = /* @__PURE__ */ new Map();
  for (const l of t.keys) {
    const c = Xt(l), f = D(c, "status");
    if (f !== "current" && f !== "retired" && f !== "revoked" && f !== "compromised")
      throw new Error("invalid key status");
    const u = {
      keyId: dt(D(c, "keyId")),
      algorithm: D(c, "algorithm"),
      publicKey: D(c, "publicKey"),
      validFrom: F(c, "validFrom"),
      validUntil: F(c, "validUntil"),
      status: f
    };
    if (f === "revoked" || f === "compromised") {
      if (u.revokedFrom = F(c, "revokedFrom"), u.revokedFrom === 0 || u.revokedFrom > n) throw new Error("invalid revocation position");
    } else if ("revokedFrom" in c) throw new Error("unexpected revocation position");
    if (f === "current" && u.validUntil < u.validFrom || a.has(u.keyId)) throw new Error("invalid key");
    await ee(u), a.set(u.keyId, u);
  }
  return { ...r, signed: e, generation: n, floor: o, signer: i, prev: s, keys: a };
}
function yr(e, t, r) {
  const n = [...t.keys.values()].filter((o) => !e.keys.has(o.keyId));
  for (const o of n) if (o.status !== "current") throw new Error("new key not current");
  for (const o of e.keys.values()) {
    const i = t.keys.get(o.keyId);
    if (!i || i.algorithm !== o.algorithm || i.publicKey !== o.publicKey || i.validFrom !== o.validFrom)
      throw new Error("key identity not preserved");
    if (o.status !== "current") {
      if (i.status !== o.status || i.validUntil !== o.validUntil || i.revokedFrom !== o.revokedFrom)
        throw new Error("terminal key mutation");
    } else {
      if (r && i.status !== "retired")
        throw new Error("old key survives transfer");
      if (i.status === "retired") {
        if (i.validUntil !== Math.min(o.validUntil, t.issuedAt)) throw new Error("invalid retirement window");
      } else if (i.status === "revoked" || i.status === "compromised") {
        if (i.revokedFrom !== t.generation || i.validUntil !== o.validUntil) throw new Error("invalid revocation transition");
      } else if (i.validUntil !== o.validUntil && n.length === 0)
        throw new Error("key window changed without rotation");
    }
  }
}
async function vr(e, t, r) {
  const n = pr(t.signed), o = n.payload;
  Zt(o, "transfer");
  const i = t.keys.get(D(o, "incomingKeyId"));
  if (["keyId", "generation", "issuedAt", "expiresAt", "descriptionLocation", "lifecycleStatus", "effectiveGeneration"].some((s) => s in o) || o.anchorId !== t.anchorId || o.entityId !== t.entityId || o.outgoingKeyId !== r.keyId || o.algorithm !== t.algorithm || o.epochId !== e.epochId || o.newEpochId !== t.epochId || F(o, "recordGeneration") !== t.generation || F(o, "statementFloor") !== t.floor || !ht(i, t.issuedAt) || e.keys.has(i.keyId) || [...t.keys.values()].filter((s) => s.status === "current").length !== 1 || !await Q(n, r.publicKey)) throw new Error("unverified transfer trail");
}
async function gr(e, t, r) {
  const n = [], o = [], i = /* @__PURE__ */ new Set();
  let s;
  try {
    if (t.initialAlgorithm !== "ed25519") throw new K("unsupported binding algorithm");
    await ee({ algorithm: t.initialAlgorithm, keyId: t.initialKeyId, publicKey: t.initialPublicKey });
    for (const f of e) {
      r == null || r.throwIfAborted();
      const u = await mr(f), m = n.at(-1);
      if (u.generation !== n.length) throw new Error("missing or unordered authority generation");
      if (u.anchorId !== t.anchorId || u.entityId !== t.entityId) throw new K("authority identity mismatch");
      if (m) {
        if (u.prev !== o.at(-1) || u.issuedAt < m.issuedAt) throw new Error("authority chain break");
        const p = m.keys.get(u.signer);
        if (!ht(p, u.issuedAt) || p.algorithm !== u.algorithm)
          throw new K("Record signer not authorized by parent");
        if (!await Q(f, p.publicKey)) throw new Error("unverified authority signature");
        const d = u.epochId !== m.epochId;
        if (d) {
          if (u.floor !== 0 || i.has(u.epochId)) throw new Error("invalid epoch transition");
          await vr(m, u, p);
        } else if ("transfer" in f.payload || u.floor !== m.floor) throw new Error("unexpected transfer or floor change");
        yr(m, u, d);
      } else {
        const p = u.keys.get(t.initialKeyId);
        if (u.signer !== t.initialKeyId || u.algorithm !== t.initialAlgorithm || u.epochId !== t.initialEpochId || u.floor !== t.initialStatementFloor || u.issuedAt !== t.initialEpochStart || u.prev !== null || "transfer" in f.payload || u.keys.size !== 1 || !ht(p, u.issuedAt) || p.publicKey !== t.initialPublicKey || p.validFrom !== u.issuedAt)
          throw new K("Record 0 does not match trust binding");
        if (!await Q(f, t.initialPublicKey)) throw new Error("unverified initial Record");
      }
      o.push(await te(f.bytes)), n.push(u), i.add(u.epochId);
    }
  } catch (f) {
    s = f instanceof Error ? f : new Error("authority walk failed");
  }
  const a = t.minimumRecord, l = o[a.generation], c = l !== void 0 && l === a.payloadSha256;
  return l === void 0 ? s ?? (s = new Error("trusted checkpoint not reached")) : c || (s = new Gt("trusted checkpoint mismatch")), { records: n, hashes: o, reachedCheckpoint: c, stop: s };
}
class V extends Error {
  constructor(t, r) {
    super(t), this.reason = t, this.status = r;
  }
}
const Nr = 2 * 1024 * 1024;
async function Er(e) {
  var s;
  const t = (s = e.body) == null ? void 0 : s.getReader();
  if (!t) return new Uint8Array();
  const r = [];
  let n = 0;
  try {
    for (; ; ) {
      const a = await t.read();
      if (a.done) break;
      if (n += a.value.byteLength, n > Nr)
        throw t.cancel().catch(() => {
        }), new V("too-large");
      r.push(a.value);
    }
  } finally {
    t.releaseLock();
  }
  const o = new Uint8Array(n);
  let i = 0;
  for (const a of r)
    o.set(a, i), i += a.byteLength;
  return o;
}
function Y(e) {
  var t;
  (t = e.body) == null || t.cancel().catch(() => {
  });
}
function Rr(e, t) {
  if (!Et.test(t)) throw new TypeError("anchorId must be a lowercase UUID");
  const r = rt(e);
  if (!e.startsWith("https://") || r.protocol !== "https:" || r.username || r.password || /[?#]/.test(e)) throw new TypeError("expected HTTPS service URL without credentials, query or fragment");
  return r.origin + r.pathname.replace(/\/+$/, "") + "/" + t;
}
function br(e) {
  const t = (r) => Number.isSafeInteger(r) && r >= 0;
  try {
    return Et.test(e.anchorId) && !!rt(e.entityId) && !!e.initialEpochId && t(e.initialEpochStart) && t(e.initialStatementFloor) && t(e.minimumRecord.generation) && /^[a-f0-9]{64}$/.test(e.minimumRecord.payloadSha256);
  } catch {
    return !1;
  }
}
class Dr {
  constructor(t) {
    I(this, "bindings", /* @__PURE__ */ new Map());
    I(this, "authorityHashes", /* @__PURE__ */ new Map());
    I(this, "statementMaxima", /* @__PURE__ */ new Map());
    I(this, "pending", /* @__PURE__ */ new Map());
    I(this, "network");
    I(this, "now");
    I(this, "maxAge");
    if (!Number.isFinite(t.maxAuthorityAgeSeconds) || t.maxAuthorityAgeSeconds <= 0)
      throw new TypeError("maxAuthorityAgeSeconds must be finite and positive");
    for (const r of t.trustAnchorBindings) {
      if (!br(r) || this.bindings.has(r.anchorId)) throw new TypeError("invalid or duplicate Trust Anchor Binding");
      this.bindings.set(r.anchorId, { ...r, minimumRecord: { ...r.minimumRecord } });
    }
    this.network = t.resourceNetworkPolicy ?? new Jt(), this.now = t.now, this.maxAge = t.maxAuthorityAgeSeconds;
  }
  /** Does not load AR-XML, follow the L1 Location, or authorize any action. */
  verify(t) {
    const r = { ...t, l1Observation: t.l1Observation && { ...t.l1Observation } };
    if (r.verificationMode !== "statement-only" && r.verificationMode !== "l1-bound") throw new TypeError("explicit L2 mode required");
    const n = Rr(r.resolverService, r.anchorId), o = (this.pending.get(r.anchorId) ?? Promise.resolve()).then(() => this.evaluate(r, n)), i = o.then(() => {
    }, () => {
    });
    return this.pending.set(r.anchorId, i), i.then(() => {
      this.pending.get(r.anchorId) === i && this.pending.delete(r.anchorId);
    }), o;
  }
  async evaluate(t, r) {
    var bt, It;
    const { verificationMode: n, anchorId: o, signal: i } = t, s = (R, A, nt) => ({ verdict: R, verificationMode: n, phase: A, reason: nt }), a = (R, A) => ({
      verdict: "UNVERIFIED",
      verificationMode: n,
      transport: {
        endpoint: R,
        reason: i != null && i.aborted ? "aborted" : A instanceof V ? A.reason : "network",
        ...A instanceof V && A.status !== void 0 ? { status: A.status } : {}
      }
    }), l = r + "?l=2";
    let c;
    try {
      c = await this.material(l, i);
    } catch (R) {
      return a("statement", R);
    }
    if (i != null && i.aborted) return a("statement", i.reason);
    const f = (() => {
      try {
        const R = fr(c), A = R.payload, nt = Qt(A, "resolution"), re = dt(D(A, "keyId")), ne = F(A, "generation"), ot = D(A, "descriptionLocation"), it = rt(ot);
        return !/^https:\/\//i.test(ot) || it.protocol !== "https:" || it.username || it.password || A.lifecycleStatus !== "active" ? void 0 : { ...nt, signer: re, generation: ne, location: ot, signed: R };
      } catch {
        return;
      }
    })();
    if (!f) return s("INVALID", 1, "statement-wire-or-schema");
    if (f.anchorId !== o) return s("ANCHOR_MISMATCH", 2, "unexpected-anchor");
    if (f.algorithm !== "ed25519" || !((bt = globalThis.crypto) != null && bt.subtle)) return s("UNSUPPORTED_ALGORITHM", 3, "ed25519-required");
    let u;
    try {
      u = this.now();
    } catch {
    }
    if (u === void 0 || !Number.isFinite(u) || u < 0 || u > Number.MAX_SAFE_INTEGER) return s("UNVERIFIED", 4, "no-trusted-clock");
    const m = this.bindings.get(o);
    if (!m) return s("UNVERIFIED", 5, "no-trust-anchor-binding");
    try {
      c = await this.material(r + "/authority", i);
    } catch (R) {
      return a("authority", R);
    }
    const p = await gr(lr(c), m, i);
    if (i != null && i.aborted) return a("authority", i.reason);
    const d = p.records.slice().reverse().find((R) => R.issuedAt <= u), h = p.reachedCheckpoint && p.records[m.minimumRecord.generation].issuedAt <= u, N = d && u <= d.expiresAt && u - d.issuedAt <= this.maxAge ? d : void 0, T = this.authorityHashes.get(o), B = T == null ? void 0 : T.some((R, A) => A < p.hashes.length && p.hashes[A] !== R), j = T !== void 0 && p.hashes.length < T.length, b = (R, A = "statement") => i != null && i.aborted ? a(A, i.reason) : (h && !B && !j && this.authorityHashes.set(o, p.hashes), R);
    if (p.stop instanceof pt) return s("UNSUPPORTED_ALGORITHM", 3, "ed25519-unavailable");
    if (p.stop instanceof Gt) return s("CONFLICT", 5, "policy-checkpoint-conflict");
    if (p.stop instanceof K) return b(s("UNKNOWN_AUTHORITY", 5, "untrusted-authority-chain"), "authority");
    if (p.stop) return b(s("UNVERIFIED", 5, "authority-chain-incomplete-or-invalid"), "authority");
    if (!p.records.some((R) => R.keys.has(f.signer)))
      return b(s("UNKNOWN_AUTHORITY", 5, "unknown-statement-signer"), "authority");
    if (!h) return s("UNVERIFIED", 6, "policy-checkpoint-not-effective");
    const L = N == null ? void 0 : N.keys.get(f.signer);
    if (!N || !L)
      return b(s("UNVERIFIED", 6, "no-fresh-effective-authority-snapshot"), "authority");
    if (B) return s("CONFLICT", 7, "authority-record-equivocation");
    if (j) return s("STALE", 7, "authority-rollback");
    try {
      if (!await Q(f.signed, L.publicKey)) return b(s("INVALID", 8, "statement-signature"));
    } catch (R) {
      return R instanceof pt ? s("UNSUPPORTED_ALGORITHM", 3, "ed25519-unavailable") : b(s("INVALID", 8, "statement-signature"));
    }
    if (f.epochId === N.epochId) {
      const R = L.revokedFrom === void 0 ? 1 / 0 : p.records[L.revokedFrom].issuedAt;
      if (L.status === "compromised" || L.status === "revoked" && f.issuedAt >= R)
        return b(s("REVOKED", 9, "signer-revoked-or-compromised"));
      if (((It = N.keys.get(m.initialKeyId)) == null ? void 0 : It.status) === "compromised") return b(s("UNVERIFIED", 9, "policy-rebootstrap-required"));
      if (L.status === "retired" || f.issuedAt < L.validFrom || f.issuedAt > L.validUntil)
        return b(s("UNVERIFIED", 9, "signer-outside-current-window"));
      if (f.entityId !== m.entityId) return b(s("UNKNOWN_AUTHORITY", 9, "entity-identity-mismatch"));
    }
    if (u < f.issuedAt || u > f.expiresAt) return b(s("EXPIRED", 10, "outside-statement-window"));
    if (N.epochId !== f.epochId) return b(s("STALE", 10, "statement-epoch-mismatch"));
    const $ = this.statementMaxima.get(o), U = $ == null ? void 0 : $.get(f.epochId);
    if (f.generation <= N.floor || U && f.generation < U.generation)
      return b(s("STALE", 10, "statement-rollback"));
    const H = await te(f.signed.bytes);
    if (U && f.generation === U.generation && H !== U.hash)
      return b(s("CONFLICT", 10, "statement-equivocation"));
    if (n === "l1-bound") {
      const R = await this.observe(r, t);
      if (i != null && i.aborted) return a("l1", i.reason);
      if (R === void 0) return b(s("UNVERIFIED", 11, "l1-location-unobservable"), "l1");
      if (R !== f.location) return b(s("MISMATCH", 11, "l1-location-differs"), "l1");
    }
    if (i != null && i.aborted) return a("statement", i.reason);
    const Rt = $ ?? /* @__PURE__ */ new Map();
    return Rt.set(f.epochId, { generation: f.generation, hash: H }), this.statementMaxima.set(o, Rt), b({ verdict: "VERIFIED", verificationMode: n, evaluatedAt: u, descriptionLocation: f.location });
  }
  async get(t, r) {
    r == null || r.throwIfAborted();
    const n = new URL(t);
    if (n.protocol !== "https:" || !this.network.permits(n, t)) throw new V("policy");
    return globalThis.fetch(t, {
      method: "GET",
      mode: "cors",
      redirect: "manual",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: r
    });
  }
  async material(t, r) {
    const n = await this.get(t, r);
    if (n.type === "opaqueredirect" || n.type === "opaque")
      throw Y(n), new V("opaque");
    if (n.redirected || n.status >= 300 && n.status < 400)
      throw Y(n), new V("redirect", n.status);
    if (n.status !== 200)
      throw Y(n), new V("http", n.status);
    return Er(n);
  }
  async observe(t, r) {
    try {
      if (r.l1Observation) {
        if (!this.network.permits(new URL(t), t)) return;
        const o = r.l1Observation;
        return o.status !== 303 || o.requestUrl !== t ? void 0 : this.locationField(o.location);
      }
      const n = await this.get(t, r.signal);
      return Y(n), n.status !== 303 || n.redirected || n.type === "opaqueredirect" ? void 0 : this.locationField(n.headers.get("Location"));
    } catch {
      return;
    }
  }
  locationField(t) {
    const r = t == null ? void 0 : t.replace(/^[ \t]+|[ \t]+$/g, "");
    return r && !/[\r\n]/.test(r) ? r : void 0;
  }
}
export {
  kr as ARRuntime,
  P as ARRuntimeError,
  Ur as CapabilityError,
  Ar as ContractError,
  Tr as ContractResolutionError,
  Jt as DefaultResourceNetworkPolicy,
  Ie as EmptySemanticRegistry,
  at as HTTPResponseError,
  se as HTTPSDowngradeError,
  Lr as InMemoryExtensionRegistry,
  Or as InMemorySemanticRegistry,
  g as InterfaceError,
  wt as ManifestError,
  At as ManifestFetchError,
  ct as ManifestParseError,
  M as ManifestValidationError,
  ae as NetworkPolicyError,
  Tt as ParseError,
  x as RepresentationError,
  Dr as ResolverL2Verifier,
  cr as RuntimeCapability,
  ar as RuntimeDocument,
  _ as TransportError,
  w as ValidationError,
  Oe as evaluateCapability,
  Sr as evaluateProfile,
  Vt as evaluateProfileDocument,
  Ae as resolveContract,
  Ue as validateProjection
};
