import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CAT_META = {
  Food:          { icon:"🍜", color:"#FF6B6B", bg:"rgba(255,107,107,0.15)" },
  Transport:     { icon:"🚗", color:"#4ECDC4", bg:"rgba(78,205,196,0.15)" },
  Shopping:      { icon:"🛍️", color:"#FFE66D", bg:"rgba(255,230,109,0.15)" },
  Bills:         { icon:"📋", color:"#A78BFA", bg:"rgba(167,139,250,0.15)" },
  Entertainment: { icon:"🎮", color:"#F97316", bg:"rgba(249,115,22,0.15)" },
  Health:        { icon:"💊", color:"#34D399", bg:"rgba(52,211,153,0.15)" },
  Other:         { icon:"📦", color:"#94A3B8", bg:"rgba(148,163,184,0.15)" },
  Salary:        { icon:"💼", color:"#06D6A0", bg:"rgba(6,214,160,0.15)" },
  Freelance:     { icon:"💻", color:"#38BDF8", bg:"rgba(56,189,248,0.15)" },
  Investment:    { icon:"📈", color:"#FFD166", bg:"rgba(255,209,102,0.15)" },
  Gift:          { icon:"🎁", color:"#EF476F", bg:"rgba(239,71,111,0.15)" },
};
const EXPENSE_CATS = ["Food","Transport","Shopping","Bills","Entertainment","Health","Other"];
const INCOME_CATS  = ["Salary","Freelance","Investment","Gift","Other"];
const SEED = [
  { id:1,  type:"income",  category:"Salary",        amount:65000, date:"2025-04-01", note:"April salary" },
  { id:2,  type:"expense", category:"Bills",          amount:12000, date:"2025-04-03", note:"Electricity & internet" },
  { id:3,  type:"expense", category:"Food",           amount:4200,  date:"2025-04-05", note:"Groceries" },
  { id:4,  type:"income",  category:"Freelance",      amount:18000, date:"2025-04-10", note:"Design project" },
  { id:5,  type:"expense", category:"Transport",      amount:2800,  date:"2025-04-12", note:"Ola rides" },
  { id:6,  type:"expense", category:"Entertainment",  amount:3500,  date:"2025-04-14", note:"Movies & dining" },
  { id:7,  type:"expense", category:"Shopping",       amount:8900,  date:"2025-04-18", note:"Clothes" },
  { id:8,  type:"income",  category:"Investment",     amount:9200,  date:"2025-04-20", note:"Mutual fund returns" },
  { id:9,  type:"expense", category:"Health",         amount:1500,  date:"2025-04-22", note:"Pharmacy" },
  { id:10, type:"expense", category:"Food",           amount:2600,  date:"2025-04-25", note:"Zomato orders" },
  { id:11, type:"income",  category:"Salary",         amount:65000, date:"2025-03-01", note:"March salary" },
  { id:12, type:"expense", category:"Bills",          amount:5500,  date:"2025-03-02", note:"Rent utilities" },
  { id:13, type:"expense", category:"Food",           amount:5800,  date:"2025-03-10", note:"Weekly groceries" },
  { id:14, type:"income",  category:"Freelance",      amount:12000, date:"2025-03-15", note:"Logo design" },
  { id:15, type:"expense", category:"Shopping",       amount:14200, date:"2025-03-20", note:"Phone accessories" },
  { id:16, type:"income",  category:"Salary",         amount:65000, date:"2025-02-01", note:"Feb salary" },
  { id:17, type:"expense", category:"Transport",      amount:3200,  date:"2025-02-08", note:"Fuel" },
  { id:18, type:"expense", category:"Entertainment",  amount:2200,  date:"2025-02-14", note:"Valentine dinner" },
  { id:19, type:"income",  category:"Gift",           amount:5000,  date:"2025-02-15", note:"Birthday gift" },
  { id:20, type:"expense", category:"Health",         amount:2800,  date:"2025-02-20", note:"Doctor visit" },
];
const fmt = v => "₹" + Math.abs(v).toLocaleString("en-IN");

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Space+Grotesk:wght@500;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.app{font-family:'Nunito',sans-serif;min-height:100vh;background:#0B0B14;color:#F0F0FF}
.nav-btn{border:none;background:transparent;cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:13px;padding:9px 18px;border-radius:999px;transition:all 0.2s;color:#555;white-space:nowrap}
.nav-btn.on{background:white;color:#0B0B14}
.chip{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-size:13px;font-weight:800;cursor:pointer;border:2px solid transparent;transition:all 0.18s;user-select:none}
.chip:hover{transform:scale(1.06)}
.fi{width:100%;padding:12px 14px;background:#131320;border:1.5px solid #252535;border-radius:12px;color:#F0F0FF;font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;outline:none;transition:border-color 0.2s}
.fi:focus{border-color:#FF6B6B}
.fi option{background:#131320}
.row{display:flex;align-items:center;gap:14px;padding:13px 20px;border-bottom:1px solid #151522;transition:background 0.15s}
.row:hover{background:#131320}
.row:last-child{border-bottom:none}
.xbtn{background:none;border:none;cursor:pointer;color:#333;font-size:20px;padding:4px 8px;border-radius:8px;transition:all 0.2s;line-height:1}
.xbtn:hover{color:#FF6B6B;background:rgba(255,107,107,0.15)}
.sav-btn{border:none;border-radius:14px;cursor:pointer;font-family:'Nunito',sans-serif;font-weight:900;font-size:17px;padding:16px;width:100%;transition:transform 0.15s,box-shadow 0.15s}
.sav-btn:hover{transform:translateY(-2px)}
.sav-btn:active{transform:scale(0.98)}
.filt-btn{border:none;background:transparent;cursor:pointer;font-family:'Nunito',sans-serif;font-weight:800;font-size:13px;padding:7px 16px;border-radius:999px;transition:all 0.2s;color:#555}
.filt-btn.on{background:#F0F0FF;color:#0B0B14}
`;

const TTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#1A1A2E", border:"1px solid #252535", borderRadius:12, padding:"10px 16px" }}>
      <p style={{ color:"#666", fontSize:12, marginBottom:6 }}>{label}</p>
      {payload.map(p => <p key={p.name} style={{ color:p.fill, fontSize:13, fontWeight:800 }}>{p.name}: {fmt(p.value)}</p>)}
    </div>
  );
};

export default function App() {
  const [txns, setTxns] = useState(SEED);
  const [nextId, setNextId] = useState(21);
  const [tab, setTab] = useState("dash");
  const [filter, setFilter] = useState("all");
  const [ftype, setFtype] = useState("expense");
  const [cat, setCat] = useState("Food");
  const [amt, setAmt] = useState("");
  const [dt, setDt] = useState(new Date().toISOString().slice(0,10));
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [flash, setFlash] = useState(false);

  const cats = ftype === "income" ? INCOME_CATS : EXPENSE_CATS;
  const ACCENT = ftype === "income" ? "#06D6A0" : "#FF6B6B";

  const inc  = useMemo(() => txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0), [txns]);
  const exp  = useMemo(() => txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0), [txns]);
  const bal  = inc - exp;
  const rate = inc > 0 ? Math.round((bal/inc)*100) : 0;

  const monthly = useMemo(() => {
    const m = {};
    txns.forEach(t => {
      const k = t.date.slice(0,7);
      if (!m[k]) m[k] = { k, income:0, expense:0 };
      m[k][t.type] += t.amount;
    });
    return Object.values(m).sort((a,b)=>a.k.localeCompare(b.k)).slice(-6)
      .map(d => ({ ...d, label: MONTHS[parseInt(d.k.slice(5,7))-1] }));
  }, [txns]);

  const catData = useMemo(() => {
    const m = {};
    txns.filter(t=>t.type==="expense").forEach(t => { m[t.category]=(m[t.category]||0)+t.amount; });
    return Object.entries(m).map(([name,value]) => ({ name, value, color: CAT_META[name]?.color||"#888" }))
      .sort((a,b)=>b.value-a.value);
  }, [txns]);

  const filtered = useMemo(() =>
    txns.filter(t => filter==="all" || t.type===filter).sort((a,b)=>b.date.localeCompare(a.date)),
  [txns, filter]);

  const save = () => {
    if (!amt || isNaN(+amt) || +amt <= 0) { setErr("Please enter a valid amount"); return; }
    setTxns(p => [...p, { id:nextId, type:ftype, category:cat, amount:+amt, date:dt, note:note||cat }]);
    setNextId(n=>n+1);
    setAmt(""); setNote(""); setErr("");
    setFlash(true); setTimeout(()=>setFlash(false), 2200);
  };

  return (
    <div className="app">
      <style>{CSS}</style>

      {/* ── Header ── */}
      <div style={{ background:"#0F0F1C", borderBottom:"1px solid #1A1A2A", position:"sticky", top:0, zIndex:10 }}>
        <div style={{ maxWidth:960, margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 20px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:11, background:"linear-gradient(135deg,#FF6B6B,#FFE66D)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>💸</div>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:21, letterSpacing:"-0.4px" }}>Spendly</span>
          </div>
          <div style={{ background:"#131320", borderRadius:999, padding:4, display:"flex", gap:2, border:"1px solid #1E1E30" }}>
            {[["dash","📊 Dashboard"],["add","➕ Add"],["hist","📋 History"]].map(([v,lbl]) => (
              <button key={v} className={"nav-btn"+(tab===v?" on":"")} onClick={()=>setTab(v)}>{lbl}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:960, margin:"0 auto", padding:"24px 20px" }}>

        {/* ── Summary Cards ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:26 }}>
          {[
            { lbl:"Balance",     val:fmt(bal),      raw:true, color:bal>=0?"#06D6A0":"#FF6B6B", glow:"#06D6A0", icon:"💰" },
            { lbl:"Total Income",val:fmt(inc),      raw:true, color:"#06D6A0", glow:"#06D6A0", icon:"📈" },
            { lbl:"Expenses",    val:fmt(exp),      raw:true, color:"#FF6B6B", glow:"#FF6B6B", icon:"📉" },
            { lbl:"Savings",     val:rate+"%",      raw:true, color:"#FFE66D", glow:"#FFE66D", icon:"🎯" },
          ].map(c => (
            <div key={c.lbl} style={{ borderRadius:20, padding:"18px 20px", background:`rgba(${c.glow==="#06D6A0"?"6,214,160":c.glow==="#FF6B6B"?"255,107,107":"255,230,109"},0.07)`, border:`1px solid ${c.color}30` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <span style={{ fontSize:10, fontWeight:900, letterSpacing:"0.1em", color:c.color, opacity:0.7 }}>{c.lbl.toUpperCase()}</span>
                <span style={{ fontSize:20 }}>{c.icon}</span>
              </div>
              <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, color:c.color, letterSpacing:"-0.5px" }}>{c.val}</p>
            </div>
          ))}
        </div>

        {/* ── DASHBOARD ── */}
        {tab === "dash" && (
          <div style={{ display:"grid", gridTemplateColumns:"1.7fr 1fr", gap:18 }}>
            <div style={{ background:"#0F0F1C", borderRadius:20, padding:"22px 20px", border:"1px solid #1A1A2A" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:15 }}>Monthly Overview</span>
                <div style={{ display:"flex", gap:14 }}>
                  {[["#06D6A0","Income"],["#FF6B6B","Expense"]].map(([c,l])=>(
                    <span key={l} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:"#666" }}>
                      <span style={{ width:9, height:9, background:c, borderRadius:2, display:"inline-block" }}></span>{l}
                    </span>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthly} barGap={4} barCategoryGap="32%">
                  <XAxis dataKey="label" tick={{ fill:"#444", fontSize:12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:"#333", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>"₹"+(v>=1000?(v/1000).toFixed(0)+"k":v)} />
                  <Tooltip content={<TTip/>} />
                  <Bar dataKey="income"  radius={[6,6,0,0]} fill="#06D6A0" name="Income" />
                  <Bar dataKey="expense" radius={[6,6,0,0]} fill="#FF6B6B" name="Expense" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div style={{ background:"#0F0F1C", borderRadius:20, padding:"18px", border:"1px solid #1A1A2A" }}>
                <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:14, marginBottom:4 }}>By Category</p>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={catData} dataKey="value" cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3}>
                      {catData.map(e=><Cell key={e.name} fill={e.color}/>)}
                    </Pie>
                    <Tooltip formatter={v=>["₹"+v.toLocaleString("en-IN")]} contentStyle={{ background:"#1A1A2E", border:"1px solid #252535", borderRadius:10, fontSize:12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {catData.slice(0,5).map(c=>(
                    <span key={c.name} style={{ fontSize:11, fontWeight:800, color:c.color, display:"flex", alignItems:"center", gap:3 }}>
                      <span style={{ width:6, height:6, borderRadius:"50%", background:c.color, display:"inline-block" }}></span>{c.name}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ background:"#0F0F1C", borderRadius:20, padding:"18px", border:"1px solid #1A1A2A", flex:1 }}>
                <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:14, marginBottom:14 }}>Top Spends</p>
                {catData.slice(0,5).map(c=>(
                  <div key={c.name} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:9 }}>
                    <span style={{ fontSize:15 }}>{CAT_META[c.name]?.icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                        <span style={{ fontSize:12, fontWeight:700, color:"#AAA" }}>{c.name}</span>
                        <span style={{ fontSize:12, fontWeight:900, color:c.color }}>{fmt(c.value)}</span>
                      </div>
                      <div style={{ height:4, background:"#1A1A2A", borderRadius:4, overflow:"hidden" }}>
                        <div style={{ width:(c.value/catData[0].value*100)+"%", height:"100%", background:c.color, borderRadius:4 }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ADD TAB ── */}
        {tab === "add" && (
          <div style={{ maxWidth:540, margin:"0 auto" }}>
            <div style={{ background:"#0F0F1C", borderRadius:24, overflow:"hidden", border:`2px solid ${ACCENT}35` }}>
              {/* Type Toggle */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr" }}>
                {[["expense","💸 Expense","#FF6B6B"],["income","💰 Income","#06D6A0"]].map(([v,lbl,col])=>(
                  <button key={v} onClick={()=>{ setFtype(v); setCat(v==="income"?"Salary":"Food"); setErr(""); }}
                    style={{ border:"none", padding:"18px", cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontWeight:900, fontSize:17, transition:"all 0.22s",
                      background: ftype===v ? col : "#131320",
                      color: ftype===v ? "#0B0B14" : "#444" }}>
                    {lbl}
                  </button>
                ))}
              </div>

              <div style={{ padding:26 }}>
                {/* Amount input */}
                <div style={{ marginBottom:26 }}>
                  <label style={{ display:"block", fontSize:11, fontWeight:900, letterSpacing:"0.12em", color:ACCENT, marginBottom:10 }}>AMOUNT</label>
                  <div style={{ position:"relative" }}>
                    <span style={{ position:"absolute", left:16, top:"50%", transform:"translateY(-50%)", fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:26, color:ACCENT, pointerEvents:"none" }}>₹</span>
                    <input type="number" min="0" placeholder="0" value={amt}
                      onChange={e=>{ setAmt(e.target.value); setErr(""); }}
                      style={{ width:"100%", padding:"18px 18px 18px 48px", background:"#0B0B14", border:`2px solid ${ACCENT}45`, borderRadius:16,
                        color:"#F0F0FF", fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:30, outline:"none" }} />
                  </div>
                  {err && <p style={{ color:"#FF6B6B", fontSize:13, fontWeight:800, marginTop:8 }}>⚠️ {err}</p>}
                </div>

                {/* Category */}
                <div style={{ marginBottom:22 }}>
                  <label style={{ display:"block", fontSize:11, fontWeight:900, letterSpacing:"0.12em", color:"#555", marginBottom:12 }}>CATEGORY</label>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                    {cats.map(c => {
                      const m = CAT_META[c]; const on = cat===c;
                      return (
                        <button key={c} className="chip" onClick={()=>setCat(c)}
                          style={{ background: on ? m.color : m.bg, color: on ? "#0B0B14" : m.color, borderColor: on ? m.color : m.color+"55" }}>
                          {m.icon} {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date + Note */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr", gap:12, marginBottom:22 }}>
                  <div>
                    <label style={{ display:"block", fontSize:11, fontWeight:900, letterSpacing:"0.12em", color:"#555", marginBottom:8 }}>DATE</label>
                    <input type="date" value={dt} onChange={e=>setDt(e.target.value)} className="fi" />
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:11, fontWeight:900, letterSpacing:"0.12em", color:"#555", marginBottom:8 }}>NOTE (optional)</label>
                    <input placeholder="e.g. Zomato order" value={note} onChange={e=>setNote(e.target.value)} className="fi" />
                  </div>
                </div>

                {/* Save button */}
                <button className="sav-btn" onClick={save}
                  style={{ background: flash ? "#22c55e" : ACCENT, color:"#0B0B14", boxShadow:`0 10px 32px ${ACCENT}50` }}>
                  {flash ? "✅ Saved!" : `Save ${ftype === "expense" ? "Expense" : "Income"}`}
                </button>
              </div>
            </div>

            {/* Quick recent */}
            <div style={{ marginTop:18, background:"#0F0F1C", borderRadius:20, border:"1px solid #1A1A2A", overflow:"hidden" }}>
              <p style={{ padding:"14px 20px", fontSize:11, fontWeight:900, letterSpacing:"0.1em", color:"#444", borderBottom:"1px solid #1A1A2A" }}>RECENT</p>
              {txns.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(t => {
                const m = CAT_META[t.category];
                return (
                  <div key={t.id} className="row">
                    <div style={{ width:38, height:38, borderRadius:12, background:m?.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{m?.icon}</div>
                    <div style={{ flex:1 }}>
                      <p style={{ fontSize:13, fontWeight:700, color:"#DDD" }}>{t.note}</p>
                      <p style={{ fontSize:11, color:"#444", marginTop:2 }}>{t.category} · {t.date}</p>
                    </div>
                    <span style={{ fontSize:14, fontWeight:900, color: t.type==="income"?"#06D6A0":"#FF6B6B" }}>
                      {t.type==="income"?"+":"-"}{fmt(t.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {tab === "hist" && (
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18 }}>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:16, flex:1 }}>
                Transactions <span style={{ fontSize:13, color:"#444", fontWeight:400 }}>({filtered.length})</span>
              </span>
              <div style={{ background:"#0F0F1C", borderRadius:999, padding:4, display:"flex", gap:2, border:"1px solid #1A1A2A" }}>
                {[["all","All"],["income","💚 Income"],["expense","🔴 Expenses"]].map(([v,lbl])=>(
                  <button key={v} className={"filt-btn"+(filter===v?" on":"")} onClick={()=>setFilter(v)}>{lbl}</button>
                ))}
              </div>
            </div>
            <div style={{ background:"#0F0F1C", borderRadius:20, border:"1px solid #1A1A2A", overflow:"hidden" }}>
              {filtered.length===0 && <p style={{ padding:48, textAlign:"center", color:"#333", fontSize:15 }}>No transactions yet</p>}
              {filtered.map(t => {
                const m = CAT_META[t.category];
                return (
                  <div key={t.id} className="row">
                    <div style={{ width:42, height:42, borderRadius:14, background:m?.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{m?.icon}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:14, fontWeight:700, color:"#E0E0FF" }}>{t.note||t.category}</p>
                      <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:3 }}>
                        <span style={{ fontSize:11, fontWeight:800, color:m?.color, background:m?.bg, padding:"2px 9px", borderRadius:999 }}>{t.category}</span>
                        <span style={{ fontSize:11, color:"#444" }}>{t.date}</span>
                      </div>
                    </div>
                    <div style={{ textAlign:"right", marginRight:4 }}>
                      <p style={{ fontSize:16, fontWeight:900, color: t.type==="income"?"#06D6A0":"#FF6B6B" }}>
                        {t.type==="income"?"+":"-"}{fmt(t.amount)}
                      </p>
                    </div>
                    <button className="xbtn" onClick={()=>setTxns(p=>p.filter(x=>x.id!==t.id))}>×</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}