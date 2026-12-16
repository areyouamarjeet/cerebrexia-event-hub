import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBRPassTokens } from "@/lib/br-qr.functions";
import { useAccountDetails } from "./AccountContext";
import { MyTierBadge } from "@/components/neurons/shared";

function PassQR({ token, code }: { token: string; code: string }) {
  const [png, setPng] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setPng(""); setFailed(false);
    QRCode.toDataURL(token, { width: 600, margin: 4, errorCorrectionLevel: "M" }).then(url => { if (active) setPng(url); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [token]);
  return <>{png ? <img src={png} alt={`Gate entry QR for ${code}`} className="mx-auto mt-4 aspect-square w-56 max-w-full rounded-sm" /> : <p className="mt-4 text-sm" role="status">{failed ? "QR could not be generated." : "Generating QR…"}</p>}<p className="mt-3 break-all text-center font-mono text-sm">{code}</p><Button className="mt-4 w-full" variant="outline" disabled={!png} onClick={() => { const link = document.createElement("a"); link.href = png; link.download = `${code}-QR.png`; link.click(); }}><Download />Download</Button></>;
}
export function BRPasses() {
  const account = useAccountDetails();
  const fetchTokens = useServerFn(getBRPassTokens);
  const passes = account.data?.passes ?? [];
  const ids = passes.filter(p => p.status === "active").map(p => p.id).sort();
  const tokens = useQuery({ queryKey: ["br-qr", account.user?.id, ids], enabled: Boolean(account.user && ids.length), queryFn: () => fetchTokens({ data: { passIds: ids } }), retry: false });
  if (!account.user || !passes.length) return null;
  return <section className="mt-8 border-y border-border py-8"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">YOUR BR PASSES</h2><MyTierBadge /></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{passes.map(pass => {
    const token = tokens.data?.find(t => t.passId === pass.id)?.token;
    return <article key={pass.id} className="rounded-sm border border-border bg-card p-5"><p className="text-sm font-semibold">{pass.status.toUpperCase()}</p>{token ? <PassQR token={token} code={pass.br_code} /> : <><p className="mt-3 break-all font-mono text-sm">{pass.br_code}</p>{pass.status === "active" && <p className="mt-3 text-sm text-muted-foreground">{tokens.isError ? "QR passes could not load." : tokens.isPending ? "Loading QR…" : "Pass is not paid and active."}</p>}</>}</article>;
  })}</div>{tokens.isError && <Button variant="outline" className="mt-4" onClick={() => void tokens.refetch()}>Retry QR passes</Button>}</section>;
}
