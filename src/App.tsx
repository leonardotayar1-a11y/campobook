import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import type { User, Session } from "@supabase/supabase-js";

const supabase = createClient(
  "https://qgpowwaeevqjxhhdnkjg.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFncG93d2FlZXZxanhoaGRua2pnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNTQ3MjEsImV4cCI6MjA5MDczMDcyMX0.RWsv00cWU2uuB3J56Y6zLLP-z0dNe_8E53E7y-WI8nA"
);

interface Game {
  id: string; user_id: string; home_team: string; away_team: string;
  home_score: number; away_score: number; my_team: string;
  result: "W"|"D"|"L"; date: string; day_of_week: string;
  stadium: string; competition: string; scorers: string[]; notes: string;
}
interface FormState {
  homeTeam: string; awayTeam: string; homeScore: string; awayScore: string;
  myTeam: "home"|"away"; date: string; dayOfWeek: string;
  stadium: string; competition: string; scorers: string[]; notes: string;
}

const DAYS = ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
const COMPETITIONS = ["Brasileirão","Copa do Brasil","Libertadores","Copa América","Champions League","Liga Europa","Amistoso","Outro"];

function getStats(games: Game[]) {
  if (!games.length) return null;
  const wins = games.filter(g => g.result === "W").length;
  const draws = games.filter(g => g.result === "D").length;
  const losses = games.filter(g => g.result === "L").length;
  const aproveitamento = Math.round(((wins * 3 + draws) / (games.length * 3)) * 100);
  const scorerCount: Record<string,number> = {};
  games.forEach(g => g.scorers.forEach(s => { scorerCount[s] = (scorerCount[s]||0)+1; }));
  const topScorers = Object.entries(scorerCount).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const stadiumCount: Record<string,number> = {};
  games.forEach(g => { stadiumCount[g.stadium]=(stadiumCount[g.stadium]||0)+1; });
  const topStadiums = Object.entries(stadiumCount).sort((a,b)=>b[1]-a[1]);
  const dayCount: Record<string,number> = {};
  games.forEach(g => { dayCount[g.day_of_week]=(dayCount[g.day_of_week]||0)+1; });
  const topDays = Object.entries(dayCount).sort((a,b)=>b[1]-a[1]);
  const compCount: Record<string,number> = {};
  games.forEach(g => { compCount[g.competition]=(compCount[g.competition]||0)+1; });
  const topComps = Object.entries(compCount).sort((a,b)=>b[1]-a[1]);
  const totalGoals = games.reduce((a,g)=>a+g.home_score+g.away_score,0);
  return { wins, draws, losses, aproveitamento, topScorers, topStadiums, topDays, topComps, totalGoals };
}

function BarChart({data,color=""}:{data:[string,number][];color?:string}) {
  const max = Math.max(...data.map(d=>d[1]));
  return (
    <div>{data.map(([label,count])=>(
      <div key={label} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
        <div style={{fontSize:13,minWidth:80,color:"#e8f0ea"}}>{label}</div>
        <div style={{flex:1,height:8,background:"#162019",borderRadius:4,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:4,background:color==="gold"?"#f5c842":"#2dff6e",width:`${(count/max)*100}%`}}/>
        </div>
        <div style={{fontSize:13,color:"#6b8070",minWidth:24,textAlign:"right"}}>{count}</div>
      </div>
    ))}</div>
  );
}

function Modal({user,onSave,onClose}:{user:User;onSave:(g:Game)=>void;onClose:()=>void}) {
  const [form,setForm] = useState<FormState>({homeTeam:"",awayTeam:"",homeScore:"",awayScore:"",myTeam:"home",date:"",dayOfWeek:"Domingo",stadium:"",competition:"Brasileirão",scorers:[""],notes:""});
  const [saving,setSaving] = useState(false);
  const set = <K extends keyof FormState>(k:K,v:FormState[K]) => setForm(f=>({...f,[k]:v}));

  const getResult = (): "W"|"D"|"L"|null => {
    const h=parseInt(form.homeScore), a=parseInt(form.awayScore);
    if(isNaN(h)||isNaN(a)) return null;
    const my=form.myTeam==="home"?h:a, opp=form.myTeam==="home"?a:h;
    return my>opp?"W":my===opp?"D":"L";
  };

  const save = async () => {
    const r = getResult();
    if(!form.homeTeam||!form.awayTeam||!form.homeScore||!form.awayScore||!form.date||!form.stadium||!r) return;
    setSaving(true);
    const {data,error} = await supabase.from("games").insert({
      user_id:user.id, home_team:form.homeTeam, away_team:form.awayTeam,
      home_score:parseInt(form.homeScore), away_score:parseInt(form.awayScore),
      my_team:form.myTeam, result:r, date:form.date, day_of_week:form.dayOfWeek,
      stadium:form.stadium, competition:form.competition,
      scorers:form.scorers.filter(Boolean), notes:form.notes,
    }).select().single();
    setSaving(false);
    if(!error&&data){onSave(data);onClose();}
  };

  const inp: React.CSSProperties = {background:"#162019",border:"1px solid #1e2e22",color:"#e8f0ea",padding:"10px 14px",borderRadius:8,outline:"none",fontSize:14,width:"100%"};
  const lbl: React.CSSProperties = {fontSize:12,color:"#6b8070",fontWeight:600,textTransform:"uppercase",marginBottom:6,display:"block"};
  const r = getResult();

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:16,padding:28,width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:"#2dff6e",marginBottom:24}}>⚽ Registrar Jogo</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div><label style={lbl}>Time da Casa</label><input style={inp} placeholder="Ex: Cruzeiro" value={form.homeTeam} onChange={e=>set("homeTeam",e.target.value)}/></div>
          <div><label style={lbl}>Time Visitante</label><input style={inp} placeholder="Ex: Atlético" value={form.awayTeam} onChange={e=>set("awayTeam",e.target.value)}/></div>
          <div><label style={lbl}>Placar Casa</label><input type="number" style={inp} placeholder="0" value={form.homeScore} onChange={e=>set("homeScore",e.target.value)}/></div>
          <div><label style={lbl}>Placar Visitante</label><input type="number" style={inp} placeholder="0" value={form.awayScore} onChange={e=>set("awayScore",e.target.value)}/></div>
          <div><label style={lbl}>Meu time</label><select style={inp} value={form.myTeam} onChange={e=>set("myTeam",e.target.value as "home"|"away")}><option value="home">Em casa</option><option value="away">Fora</option></select></div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",paddingTop:20}}>
            {r&&<span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:r==="W"?"#2dff6e":r==="D"?"#7a8fa0":"#ff4d4d"}}>{r==="W"?"✓ Vitória":r==="D"?"= Empate":"✗ Derrota"}</span>}
          </div>
          <div><label style={lbl}>Data</label><input type="date" style={inp} value={form.date} onChange={e=>set("date",e.target.value)}/></div>
          <div><label style={lbl}>Dia</label><select style={inp} value={form.dayOfWeek} onChange={e=>set("dayOfWeek",e.target.value)}>{DAYS.map(d=><option key={d}>{d}</option>)}</select></div>
          <div style={{gridColumn:"1/-1"}}><label style={lbl}>Estádio</label><input style={inp} placeholder="Ex: Mineirão" value={form.stadium} onChange={e=>set("stadium",e.target.value)}/></div>
          <div style={{gridColumn:"1/-1"}}><label style={lbl}>Campeonato</label><select style={inp} value={form.competition} onChange={e=>set("competition",e.target.value)}>{COMPETITIONS.map(c=><option key={c}>{c}</option>)}</select></div>
          <div style={{gridColumn:"1/-1"}}>
            <label style={lbl}>Goleadores</label>
            {form.scorers.map((s,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8}}>
                <input style={{...inp,flex:1}} placeholder={`Jogador ${i+1}`} value={s} onChange={e=>{const a=[...form.scorers];a[i]=e.target.value;set("scorers",a);}}/>
                {form.scorers.length>1&&<button onClick={()=>set("scorers",form.scorers.filter((_,j)=>j!==i))} style={{background:"none",border:"1px solid #1e2e22",color:"#6b8070",width:32,borderRadius:6,cursor:"pointer",fontSize:16}}>×</button>}
              </div>
            ))}
            <button onClick={()=>set("scorers",[...form.scorers,""])} style={{background:"none",border:"1px dashed #1e2e22",color:"#6b8070",padding:8,borderRadius:8,cursor:"pointer",width:"100%",fontSize:13}}>+ Adicionar goleador</button>
          </div>
          <div style={{gridColumn:"1/-1"}}><label style={lbl}>Anotações</label><input style={inp} placeholder="Algo especial?" value={form.notes} onChange={e=>set("notes",e.target.value)}/></div>
        </div>
        <div style={{display:"flex",gap:10,marginTop:24,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{background:"none",border:"1px solid #1e2e22",color:"#6b8070",padding:"10px 20px",borderRadius:8,cursor:"pointer",fontSize:14}}>Cancelar</button>
          <button onClick={save} disabled={saving} style={{background:"#2dff6e",color:"#080c0a",border:"none",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:16,opacity:saving?0.5:1}}>{saving?"Salvando...":"Salvar Jogo"}</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session,setSession] = useState<Session|null>(null);
  const [loading,setLoading] = useState(true);
  const [games,setGames] = useState<Game[]>([]);
  const [showModal,setShowModal] = useState(false);
  const [tab,setTab] = useState("dashboard");
  const [filter,setFilter] = useState("todos");
  const [signingIn,setSigningIn] = useState(false);

  useEffect(()=>{
    supabase.auth.getSession().then(({data:{session}})=>{setSession(session);setLoading(false);});
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event: unknown,session: Session|null)=>{setSession(session);setLoading(false);});
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{if(session?.user) loadGames();},[session]);

  const loadGames = async () => {
    const {data} = await supabase.from("games").select("*").order("date",{ascending:false});
    setGames(data||[]);
  };

  const signIn = async () => {
    setSigningIn(true);
    await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin}});
  };

  const signOut = async () => {await supabase.auth.signOut();setGames([]);};

  if(loading) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:"#080c0a",color:"#2dff6e",fontFamily:"'Bebas Neue',sans-serif",fontSize:24,letterSpacing:2}}>⚽ Carregando...</div>;

  if(!session) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"#080c0a",padding:20}}>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600&display=swap" rel="stylesheet"/>
      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:56,letterSpacing:3,color:"#2dff6e",marginBottom:6}}>⚽ CAMPO<span style={{color:"#e8f0ea"}}>BOOK</span></div>
      <div style={{fontSize:16,color:"#6b8070",marginBottom:48}}>Registre cada jogo que você viveu nas arquibancadas</div>
      <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:20,padding:40,width:"100%",maxWidth:400,textAlign:"center"}}>
        <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:24,marginBottom:8,color:"#e8f0ea"}}>Bem-vindo</h2>
        <p style={{fontSize:14,color:"#6b8070",marginBottom:28}}>Faça login para acessar seu diário</p>
        <button onClick={signIn} disabled={signingIn} style={{width:"100%",background:"#fff",color:"#1a1a1a",border:"none",padding:"14px 20px",borderRadius:10,fontSize:15,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
          <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          {signingIn?"Redirecionando...":"Continuar com Google"}
        </button>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:28,textAlign:"left"}}>
          {[["📊","Estatísticas automáticas"],["🏟️","Estádios visitados"],["⚽","Artilheiros presenciados"],["☁️","Dados salvos na nuvem"]].map(([icon,text])=>(
            <div key={text} style={{display:"flex",gap:10,fontSize:13,color:"#6b8070"}}><span style={{color:"#2dff6e"}}>{icon}</span>{text}</div>
          ))}
        </div>
      </div>
    </div>
  );

  const user = session.user;
  const firstName = user.user_metadata?.full_name?.split(" ")[0]||user.email?.split("@")[0]||"Torcedor";
  const stats = getStats(games);
  const filtered = games.filter(g=>filter==="todos"?true:filter==="vitórias"?g.result==="W":filter==="empates"?g.result==="D":g.result==="L");

  return (
    <div style={{minHeight:"100vh",background:"#080c0a",color:"#e8f0ea",fontFamily:"'DM Sans',sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600&display=swap" rel="stylesheet"/>
      <header style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"18px 32px",borderBottom:"1px solid #1e2e22",position:"sticky",top:0,zIndex:100,background:"rgba(8,12,10,0.95)"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:2,color:"#2dff6e"}}>⚽ CAMPO<span style={{color:"#e8f0ea"}}>BOOK</span></div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:13,color:"#6b8070"}}>👤 {firstName}</span>
          <button onClick={()=>setShowModal(true)} style={{background:"#2dff6e",color:"#080c0a",border:"none",cursor:"pointer",fontWeight:700,padding:"9px 20px",borderRadius:8,fontSize:15}}>＋ Registrar Jogo</button>
          <button onClick={signOut} style={{background:"none",border:"1px solid #1e2e22",color:"#6b8070",padding:"8px 14px",borderRadius:8,cursor:"pointer",fontSize:13}}>Sair</button>
        </div>
      </header>

      <div style={{padding:"40px 32px 32px",background:"radial-gradient(ellipse 80% 60% at 50% -10%,rgba(45,255,110,0.07) 0%,transparent 70%)"}}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:13,letterSpacing:3,color:"#6b8070",marginBottom:6}}>SEU HISTÓRICO NAS ARQUIBANCADAS</div>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:42,lineHeight:1,marginBottom:28}}>Olá, <span style={{color:"#2dff6e"}}>{firstName}</span> 👋</div>
        {stats?(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:12}}>
            {[
              {val:games.length,label:"Jogos ao vivo",gold:false},
              {val:`${stats.aproveitamento}%`,label:`${stats.wins}V ${stats.draws}E ${stats.losses}D`,gold:true},
              {val:stats.totalGoals,label:"Gols presenciados",gold:false},
              {val:stats.topStadiums.length,label:"Estádios visitados",gold:false},
              {val:stats.topScorers[0]?.[0]?.split(" ").pop()??"—",label:"Top artilheiro visto",gold:true},
            ].map((s,i)=>(
              <div key={i} style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:"18px 20px"}}>
                <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:38,lineHeight:1,color:s.gold?"#f5c842":"#2dff6e"}}>{s.val}</div>
                <div style={{fontSize:12,color:"#6b8070",marginTop:4}}>{s.label}</div>
              </div>
            ))}
          </div>
        ):<div style={{color:"#6b8070",fontSize:14}}>Registre seu primeiro jogo para ver as estatísticas! ⚽</div>}
      </div>

      <div style={{padding:"0 32px 60px"}}>
        <div style={{display:"flex",gap:4,marginBottom:24,borderBottom:"1px solid #1e2e22"}}>
          {[["dashboard","📊 Dashboard"],["jogos","🗓 Meus Jogos"],["estadios","🏟 Estádios"]].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{fontWeight:700,padding:"10px 20px",cursor:"pointer",background:"none",border:"none",borderBottom:tab===id?"2px solid #2dff6e":"2px solid transparent",marginBottom:-1,fontSize:15,color:tab===id?"#2dff6e":"#6b8070"}}>{label}</button>
          ))}
        </div>

        {tab==="dashboard"&&(<>
          <div style={{background:"#0f1712",border:"1px dashed #1e3a28",borderRadius:10,padding:16,textAlign:"center",fontSize:11,color:"#6b8070",letterSpacing:1,textTransform:"uppercase",margin:"0 0 24px",minHeight:90,display:"flex",alignItems:"center",justifyContent:"center"}}>📢 Espaço para Google AdSense</div>
          {stats?(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16}}>
              <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:20}}>
                <div style={{fontSize:12,color:"#6b8070",fontWeight:600,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>Resultados</div>
                <div style={{display:"flex",gap:8}}>
                  <div style={{flex:1,padding:"10px 6px",borderRadius:8,textAlign:"center",background:"rgba(45,255,110,0.1)",color:"#2dff6e"}}><div style={{fontSize:26,fontWeight:700}}>{stats.wins}</div><div style={{fontSize:11,opacity:0.7}}>Vitórias</div></div>
                  <div style={{flex:1,padding:"10px 6px",borderRadius:8,textAlign:"center",background:"rgba(122,143,160,0.15)",color:"#7a8fa0"}}><div style={{fontSize:26,fontWeight:700}}>{stats.draws}</div><div style={{fontSize:11,opacity:0.7}}>Empates</div></div>
                  <div style={{flex:1,padding:"10px 6px",borderRadius:8,textAlign:"center",background:"rgba(255,77,77,0.1)",color:"#ff4d4d"}}><div style={{fontSize:26,fontWeight:700}}>{stats.losses}</div><div style={{fontSize:11,opacity:0.7}}>Derrotas</div></div>
                </div>
                <div style={{background:"#162019",borderRadius:100,height:6,marginTop:12,overflow:"hidden"}}><div style={{height:"100%",borderRadius:100,background:"linear-gradient(90deg,#1a9940,#2dff6e)",width:`${stats.aproveitamento}%`}}/></div>
                <div style={{fontSize:12,color:"#6b8070",marginTop:6}}>{stats.aproveitamento}% aproveitamento</div>
              </div>
              <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:20}}>
                <div style={{fontSize:12,color:"#6b8070",fontWeight:600,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>🗓 Dias com mais jogos</div>
                <BarChart data={stats.topDays}/>
              </div>
              <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:20}}>
                <div style={{fontSize:12,color:"#6b8070",fontWeight:600,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>⚽ Maiores artilheiros vistos</div>
                {stats.topScorers.map(([name,goals],i)=>(
                  <div key={name} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:i===0?"#f5c842":"#6b8070",minWidth:24}}>{i+1}</div>
                    <div style={{flex:1,fontSize:14}}>{name}</div>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:"#2dff6e"}}>{goals} gols</div>
                  </div>
                ))}
              </div>
              <div style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:20}}>
                <div style={{fontSize:12,color:"#6b8070",fontWeight:600,letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>🏆 Por campeonato</div>
                <BarChart data={stats.topComps} color="gold"/>
              </div>
            </div>
          ):<div style={{textAlign:"center",padding:"60px 20px",border:"1px dashed #1e2e22",borderRadius:16}}><div style={{fontSize:48,marginBottom:16}}>📊</div><div style={{fontSize:22,marginBottom:8}}>Nenhuma estatística ainda</div><div style={{fontSize:14,color:"#6b8070"}}>Registre seu primeiro jogo!</div></div>}
        </>)}

        {tab==="jogos"&&(
          <div>
            <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
              {["todos","vitórias","empates","derrotas"].map(f=>(
                <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?"rgba(45,255,110,0.08)":"#0f1712",border:filter===f?"1px solid #2dff6e":"1px solid #1e2e22",color:filter===f?"#2dff6e":"#6b8070",padding:"6px 14px",borderRadius:20,cursor:"pointer",fontSize:13}}>
                  {f.charAt(0).toUpperCase()+f.slice(1)}
                </button>
              ))}
            </div>
            {filtered.length===0
              ?<div style={{textAlign:"center",padding:"60px 20px",border:"1px dashed #1e2e22",borderRadius:16}}><div style={{fontSize:48,marginBottom:16}}>🏟️</div><div style={{fontSize:22,marginBottom:8}}>Nenhum jogo encontrado</div><div style={{fontSize:14,color:"#6b8070"}}>Registre seu primeiro jogo!</div></div>
              :filtered.map(g=>(
                <div key={g.id} style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:"16px 20px",display:"grid",gridTemplateColumns:"auto 1fr auto",gap:16,alignItems:"center",marginBottom:10}}>
                  <div style={{width:36,height:36,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14,background:g.result==="W"?"rgba(45,255,110,0.15)":g.result==="D"?"rgba(122,143,160,0.15)":"rgba(255,77,77,0.12)",color:g.result==="W"?"#2dff6e":g.result==="D"?"#7a8fa0":"#ff4d4d"}}>{g.result}</div>
                  <div>
                    <div style={{fontSize:15,fontWeight:600,marginBottom:4}}>{g.home_team} vs {g.away_team}</div>
                    <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                      <span style={{fontSize:12,color:"#6b8070"}}>🏟 {g.stadium}</span>
                      <span style={{fontSize:12,color:"#6b8070"}}>📅 {g.date} · {g.day_of_week}</span>
                      <span style={{fontSize:12,color:"#6b8070"}}>🏆 {g.competition}</span>
                      {g.notes&&<span style={{fontSize:12,color:"#f5c842"}}>★ {g.notes}</span>}
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:26}}>{g.home_score}–{g.away_score}</div>
                    {g.scorers.length>0&&<div style={{fontSize:11,color:"#6b8070"}}>⚽ {g.scorers.join(", ")}</div>}
                  </div>
                </div>
              ))
            }
          </div>
        )}

        {tab==="estadios"&&(
          stats
            ?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12}}>
              {stats.topStadiums.map(([name,count])=>(
                <div key={name} style={{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:16}}>
                  <div style={{fontWeight:600,fontSize:14,marginBottom:8}}>🏟 {name}</div>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:32,color:"#2dff6e",lineHeight:1}}>{count}</div>
                  <div style={{fontSize:11,color:"#6b8070",marginTop:2}}>{count===1?"visita":"visitas"}</div>
                </div>
              ))}
            </div>
            :<div style={{textAlign:"center",padding:"60px 20px",border:"1px dashed #1e2e22",borderRadius:16}}><div style={{fontSize:48,marginBottom:16}}>🏟️</div><div style={{fontSize:22,marginBottom:8}}>Nenhum estádio ainda</div><div style={{fontSize:14,color:"#6b8070"}}>Registre jogos para ver aqui!</div></div>
        )}
      </div>
      {showModal&&<Modal user={user} onSave={g=>setGames(gs=>[g,...gs])} onClose={()=>setShowModal(false)}/>}
    </div>
  );
}
