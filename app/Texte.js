const gras=t=>t.split(/\*\*(.+?)\*\*/g).map((p,i)=>i%2?<strong key={i}>{p}</strong>:p.replace(/\*/g,""));
export default function Texte({t}){return <div className="space-y-2 leading-relaxed">{String(t||"").split("\n").map((l,i)=>{const s=l.trim();return s?<p key={i}>{gras(s)}</p>:null})}</div>}
