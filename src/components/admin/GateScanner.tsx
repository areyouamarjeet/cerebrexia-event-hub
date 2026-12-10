import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, CameraOff, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkBRGate } from "@/lib/br-qr.functions";

type Night = "opening" | "star" | "pro";
type Result = Awaited<ReturnType<typeof checkBRGate>>;
export function GateScanner() {
  const check = useServerFn(checkBRGate);
  const [night, setNight] = useState<Night>("opening");
  const [code, setCode] = useState("");
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const processing = useRef(false);
  const submit = useRef<(token: string) => void>(() => undefined);
  async function verify(input: { token: string } | { brCode: string }) {
    if (processing.current) return;
    processing.current = true; setBusy(true); setError(""); setResult(null); setCamera(false);
    try { setResult(await check({ data: { night, ...input } })); }
    catch { setError("Gate check failed. Confirm admin access and try again; no entry is confirmed."); }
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
        if (!cancelled) { setCamera(false); setError("Camera unavailable. Allow camera access or enter the BR code below."); }
      }
    };
    void start();
    return () => { cancelled = true; if (scanner?.isScanning) void scanner.stop().catch(() => undefined); };
  }, [camera]);
  const tone = result?.result === "VALID" ? "gate-valid" : result?.result === "ALREADY CHECKED IN" ? "gate-repeat" : "gate-invalid";
  return <section className="mt-8 max-w-xl">
    <label htmlFor="gate-night" className="text-sm font-semibold">Entry night</label>
    <select id="gate-night" className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3" value={night} disabled={busy || camera} onChange={e => { const value = e.target.value; if (value === "opening" || value === "star" || value === "pro") { setNight(value); setResult(null); } }}><option value="opening">Opening Night</option><option value="star">Star Night</option><option value="pro">Pro Night</option></select>
    <Button className="mt-5 w-full" disabled={busy} onClick={() => { setError(""); setResult(null); setCamera(v => !v); }}>{camera ? <CameraOff /> : <Camera />}{camera ? "Stop camera" : "Scan QR pass"}</Button>
    <div id="br-gate-camera" className={camera ? "mt-4 min-h-64 overflow-hidden rounded-sm border border-border" : "hidden"} />
    <form className="mt-6" onSubmit={e => { e.preventDefault(); void verify({ brCode: code.trim() }); }}><label htmlFor="gate-br-code" className="text-sm">BR code</label><input id="gate-br-code" value={code} onChange={e => setCode(e.target.value)} required maxLength={80} autoComplete="off" className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 font-mono" /><Button type="submit" variant="outline" className="mt-3 w-full" disabled={busy || !code.trim()}><ScanLine />{busy ? "Checking…" : "Check BR code"}</Button></form>
    {error && <p role="alert" className="mt-5 text-destructive">{error}</p>}
    {result && <div role="status" aria-live="assertive" className={`gate-result ${tone} mt-6 rounded-sm border p-6`}><h2 className="text-3xl font-bold">{result.result}</h2>{result.brCode && <p className="mt-4 break-all font-mono">{result.brCode}</p>}{result.holder && <p className="mt-2 text-lg font-semibold">{result.holder}</p>}{result.status && <p className="mt-2">Pass status: {result.status}</p>}{result.scannedAt && <p className="mt-3">{result.result === "ALREADY CHECKED IN" ? "Earlier entry" : "Checked in"}: {new Date(result.scannedAt).toLocaleString()}</p>}</div>}
  </section>;
}
