import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Camera, CameraOff, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkBRGate } from "@/lib/br-qr.functions";
import { getScanTargets, scanNeurons } from "@/lib/neurons-admin.functions";

type Night = "opening" | "star" | "pro";
type Mode = "gate" | "attendance" | "stall" | "redeem";
type Shown = { headline: string; tone: "gate-valid" | "gate-repeat" | "gate-invalid"; lines: string[] };
const modes: { id: Mode; label: string }[] = [{ id: "gate", label: "Pronite gate entry" }, { id: "attendance", label: "Event attendance (+30 Neurons)" }, { id: "stall", label: "Sponsor stall visit (+15 Neurons)" }, { id: "redeem", label: "Reward redemption" }];
const select = "mt-2 w-full rounded-sm border border-border bg-background px-4 py-3";
const when = (at: string | null) => at ? new Date(at).toLocaleString() : "";
export function GateScanner() {
  const check = useServerFn(checkBRGate);
  const scan = useServerFn(scanNeurons);
  const loadTargets = useServerFn(getScanTargets);
  const [mode, setMode] = useState<Mode>("gate");
  const [night, setNight] = useState<Night>("opening");
  const [target, setTarget] = useState("");
  const [code, setCode] = useState("");
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Shown | null>(null);
  const processing = useRef(false);
  const submit = useRef<(token: string) => void>(() => undefined);
  const targets = useQuery({ queryKey: ["admin-scan-targets"], enabled: mode === "attendance" || mode === "stall", queryFn: () => loadTargets() });
  const options = mode === "attendance" ? (targets.data?.events ?? []).map(e => ({ id: e.slug, label: e.title })) : mode === "stall" ? (targets.data?.stalls ?? []).map(s => ({ id: s.id, label: s.name })) : [];
  const chosen = options.some(o => o.id === target) ? target : options[0]?.id ?? "";
  async function verify(input: { token: string } | { code: string }) {
    if (processing.current) return;
    processing.current = true; setBusy(true); setError(""); setResult(null); setCamera(false);
    try {
      if (mode === "gate") {
        const r = await check({ data: { night, ...("token" in input ? { token: input.token } : { brCode: input.code }) } });
        setResult({ headline: r.result, tone: r.result === "VALID" ? "gate-valid" : r.result === "ALREADY CHECKED IN" ? "gate-repeat" : "gate-invalid",
          lines: [r.brCode ?? "", r.holder ?? "", r.status ? `Pass status: ${r.status}` : "", r.scannedAt ? `${r.result === "ALREADY CHECKED IN" ? "Earlier entry" : "Checked in"}: ${when(r.scannedAt)}` : ""].filter(Boolean) });
      } else {
        const r = await scan({ data: { mode, ...(mode === "redeem" ? {} : { target: chosen }), ...input } });
        const good = r.result === "AWARDED" || r.result === "REDEEMED"; const repeat = r.result === "ALREADY AWARDED" || r.result === "ALREADY USED";
        setResult({ headline: r.result, tone: good ? "gate-valid" : repeat ? "gate-repeat" : "gate-invalid",
          lines: [r.holder ?? "", r.detail ?? "", r.at ? `${repeat ? (r.result === "ALREADY USED" ? "Used earlier" : "Awarded earlier") : good && r.result === "REDEEMED" ? "Marked used" : "Recorded"}: ${when(r.at)}` : ""].filter(Boolean) });
      }
    }
    catch { setError(mode === "gate" ? "Gate check failed. Confirm admin access and try again; no entry is confirmed." : "Scan failed. Confirm admin access and try again; nothing was recorded."); }
    finally { processing.current = false; setBusy(false); }
  }
  submit.current = token => { void verify({ token }); };
  useEffect(() => {
    if (!camera) return;
    let cancelled = false;
    let scanner: import("html5-qrcode").Html5Qrcode | undefined;
    const start = async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        scanner = new Html5Qrcode("br-gate-camera");
        await scanner.start({ facingMode: "environment" }, { fps: 8, qrbox: { width: 240, height: 240 } }, text => { if (!cancelled) submit.current(text); }, () => undefined);
        if (cancelled && scanner.isScanning) await scanner.stop();
      } catch {
        if (!cancelled) { setCamera(false); setError("Camera unavailable. Allow camera access or enter the code below."); }
      }
    };
    void start();
    return () => { cancelled = true; if (scanner?.isScanning) void scanner.stop().catch(() => undefined); };
  }, [camera]);
  const codeLabel = mode === "gate" ? "BR code" : mode === "redeem" ? "Redemption code" : "BR code or user ID";
  const needsTarget = (mode === "attendance" || mode === "stall") && !chosen;
  return <section className="mt-8 max-w-xl">
    <label htmlFor="scan-mode" className="text-sm font-semibold">Scan for</label>
    <select id="scan-mode" className={select} value={mode} disabled={busy || camera} onChange={e => { const next = modes.find(m => m.id === e.target.value); if (next) { setMode(next.id); setTarget(""); setCode(""); setResult(null); setError(""); } }}>{modes.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
    {mode === "gate" && <><label htmlFor="gate-night" className="mt-5 block text-sm font-semibold">Entry night</label>
      <select id="gate-night" className={select} value={night} disabled={busy || camera} onChange={e => { const value = e.target.value; if (value === "opening" || value === "star" || value === "pro") { setNight(value); setResult(null); } }}><option value="opening">Opening Night</option><option value="star">Star Night</option><option value="pro">Pro Night</option></select></>}
    {(mode === "attendance" || mode === "stall") && <><label htmlFor="scan-target" className="mt-5 block text-sm font-semibold">{mode === "attendance" ? "Event" : "Sponsor stall"}</label>
      {targets.isPending ? <p role="status" className="mt-2 text-sm text-muted-foreground">Loading…</p> : targets.isError ? <p role="alert" className="mt-2 text-sm text-destructive">The list could not load. Confirm admin access and reopen this page.</p> : options.length
        ? <select id="scan-target" className={select} value={chosen} disabled={busy || camera} onChange={e => { setTarget(e.target.value); setResult(null); }}>{options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
        : <p className="mt-2 text-sm text-muted-foreground">{mode === "stall" ? "No stalls yet. Add active sponsors in the admin Sponsors tab." : "No events found."}</p>}</>}
    <Button className="mt-5 w-full" disabled={busy || needsTarget} onClick={() => { setError(""); setResult(null); setCamera(v => !v); }}>{camera ? <CameraOff /> : <Camera />}{camera ? "Stop camera" : mode === "redeem" ? "Scan redemption QR" : "Scan QR pass"}</Button>
    <div id="br-gate-camera" className={camera ? "mt-4 min-h-64 overflow-hidden rounded-sm border border-border" : "hidden"} />
    <form className="mt-6" onSubmit={e => { e.preventDefault(); void verify({ code: code.trim() }); }}><label htmlFor="gate-br-code" className="text-sm">{codeLabel}</label><input id="gate-br-code" value={code} onChange={e => setCode(e.target.value)} required maxLength={80} autoComplete="off" className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 font-mono" /><Button type="submit" variant="outline" className="mt-3 w-full" disabled={busy || needsTarget || !code.trim()}><ScanLine />{busy ? "Checking…" : `Check ${codeLabel}`}</Button></form>
    {error && <p role="alert" className="mt-5 text-destructive">{error}</p>}
    {result && <div role="status" aria-live="assertive" className={`gate-result ${result.tone} mt-6 rounded-sm border p-6`}><h2 className="text-3xl font-bold">{result.headline}</h2>{result.lines.map((line, i) => <p key={line} className={i === 0 ? "mt-4 break-all text-lg font-semibold" : "mt-2 break-all"}>{line}</p>)}</div>}
  </section>;
}
