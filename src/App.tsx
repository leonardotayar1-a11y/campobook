import { useState, useEffect } from "react";
import { createClient, User, Session } from "@supabase/supabase-js";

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

const S: Record<string,React.CSSProperties> = {
  bg:{minHeight:"100vh",background:"#080c0a",color:"#e8f0ea",fontFamily:"'DM Sans',sans-serif"},
  header:{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"18px 32px",borderBottom:"1px solid #1e2e22",position:"sticky",top:0,zIndex:100,backdropFilter:"blur(12px)",background:"rgba(8,12,10,0.9)"},
  logo:{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,letterSpacing:2,color:"#2dff6e"},
  headerRight:{display:"flex",alignItems:"center",gap:12},
  addBtn:{background:"#2dff6e",color:"#080c0a",border:"none",cursor:"pointer",fontWeight:700,padding:"9px 20px",borderRadius:8,fontSize:15},
  outBtn:{background:"none",border:"1px solid #1e2e22",color:"#6b8070",padding:"8px 14px",borderRadius:8,cursor:"pointer",fontSize:13},
  hero:{padding:"40px 32px 32px",background:"radial-gradient(ellipse 80% 60% at 50% -10%, rgba(45,255,110,0.07) 0%, transparent 70%)"},
  heroLabel:{fontFamily:"'Bebas Neue',sans-serif",fontSize:13,letterSpacing:3,color:"#6b8070",marginBottom:6},
  heroName:{fontFamily:"'Bebas Neue',sans-serif",fontSize:42,lineHeight:1,marginBottom:28},
  statsRow:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:12},
  statCard:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:"18px 20px"},
  statVal:{fontFamily:"'Bebas Neue',sans-serif",fontSize:38,lineHeight:1,color:"#2dff6e"},
  statValGold:{fontFamily:"'Bebas Neue',sans-serif",fontSize:38,lineHeight:1,color:"#f5c842"},
  statLabel:{fontSize:12,color:"#6b8070",marginTop:4},
  main:{padding:"0 32px 60px"},
  tabBar:{display:"flex",gap:4,marginBottom:24,borderBottom:"1px solid #1e2e22"},
  tab:{fontWeight:700,padding:"10px 20px",cursor:"pointer",background:"none",border:"none",color:"#6b8070",borderBottom:"2px solid transparent",marginBottom:-1,fontSize:15},
  tabActive:{fontWeight:700,padding:"10px 20px",cursor:"pointer",background:"none",border:"none",color:"#2dff6e",borderBottom:"2px solid #2dff6e",marginBottom:-1,fontSize:15},
  grid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16},
  card:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:20},
  cardTitle:{fontSize:12,color:"#6b8070",fontWeight:600,letterSpacing:1,textTransform:"uppercase" as const,marginBottom:14},
  resultRow:{display:"flex",gap:8,marginTop:4},
  pill:(c:string)=>({flex:1,padding:"10px 6px",borderRadius:8,textAlign:"center" as const,background:c==="W"?"rgba(45,255,110,0.1)":c==="D"?"rgba(122,143,160,0.15)":"rgba(255,77,77,0.1)",color:c==="W"?"#2dff6e":c==="D"?"#7a8fa0":"#ff4d4d"}),
  pillNum:{fontSize:26,fontWeight:700,lineHeight:1},
  pillLabel:{fontSize:11,marginTop:2,opacity:0.7},
  progress:{background:"#162019",borderRadius:100,height:6,marginTop:12,overflow:"hidden"},
  progressFill:(p:number)=>({height:"100%",borderRadius:100,background:"linear-gradient(90deg,#1a9940,#2dff6e)",width:`${p}%`}),
  gameCard:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:"16px 20px",display:"grid",gridTemplateColumns:"auto 1fr auto",gap:16,alignItems:"center",marginBottom:10},
  badge:(r:string)=>({width:36,height:36,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14,background:r==="W"?"rgba(45,255,110,0.15)":r==="D"?"rgba(122,143,160,0.15)":"rgba(255,77,77,0.12)",color:r==="W"?"#2dff6e":r==="D"?"#7a8fa0":"#ff4d4d"}),
  stGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12},
  stCard:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:12,padding:16},
  overlay:{position:"fixed" as const,inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20},
  modal:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:16,padding:28,width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto" as const},
  inp:{background:"#162019",border:"1px solid #1e2e22",color:"#e8f0ea",padding:"10px 14px",borderRadius:8,outline:"none",fontSize:14,width:"100%"},
  lbl:{fontSize:12,color:"#6b8070",fontWeight:600,textTransform:"uppercase" as const,marginBottom:6,display:"block"},
  empty:{textAlign:"center" as const,padding:"60px 20px",border:"1px dashed #1e2e22",borderRadius:16},
  loading:{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",fontFamily:"'Bebas Neue',sans-serif",fontSize:24,color:"#2dff6e",letterSpacing:2},
  loginScreen:{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column" as const,background:"radial-gradient(ellipse 60% 50% at 50% 0%,rgba(45,255,110,0.08) 0%,transparent 70%)",padding:20},
  loginCard:{background:"#0f1712",border:"1px solid #1e2e22",borderRadius:20,padding:40,width:"100%",maxWidth:400,textAlign:"center" as const},
  gBtn:{width:"100%",background:"#fff",color:"#1a1a1a",border:"none",padding:"14px 20px",borderRadius:10,fontSize:15,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10},
  ad:{background:"#0f1712",border:"1px dashed #1e3a28",borderRadius:10,padding:16,textAlign:"center" as const,fontSize:11,color:"#6b8070",letterSpacing:1,textTransform:"uppercase" as const,margin:"24px 0",minHeight:90,display:"flex",alignItems:"center",justifyContent:"center"},
};

function Modal({user,onSave,onClose}:{user:User;onSave:(g:Game)=>void;onClose:()=>void}) {
  const [form,setForm]=useState<FormState>({homeTeam:"",awayTeam:"",homeScore:"",awayScore:"",myTeam:"home",date:"",dayOfWeek:"Domingo",stadium:"",competition:"Brasileirão",scorers:[""],notes:""});
  const [saving,setSaving]=useState(false);
  const set=<K extends keyof FormState>(k:K,v:FormState[K])=>setForm(f=>({...f,[k]:v}));
  const result:(()=>"W"|"D"|"L"|null)=()=>{
    const h=parseInt(form.homeScore),a=parseInt(form.awayScore);
    if(isNaN(h)||isNaN(a))return null;
    const my=form.myTeam==="home"?h:a,opp=form.myTeam==="home"?a:h;
    return my>opp?"W":my===opp?"D":"L";
  };
  const r=result();
  const save=async()=>{
    if(!form.homeTeam||!form.awayTeam||!form.homeScore||!form.awayScore||!form.date||!form.stadium||!r)return;
    setSaving(true);
    const{data,error}=await supabase.from("games").insert({user_id:user.id,home_team:form.homeTeam,away_team:form.awayTeam,home_score:parseInt(form.homeScore),away_score:parseInt(form.awayScore),my_team:form.myTeam,result:r,date:form.date,day_of_week:form.dayOfWeek,stadium:form.stadium,competition:form.competition,scorers:form.scorers.filter(Boolean),notes:form.notes}).select().single();
    setSaving(false);
    if(!error&&data){onSave(data);onClose();}
  };
  return(
    <div style={S.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={S.modal}>
        <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:"#2dff6e",marginBottom:24}}>⚽ Registrar Jogo</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div><label style={S.lbl}>Time da Casa</label><input style={S.inp} placeholder="Ex: Cruzeiro" value={form.homeTeam} onChange={e=>set("homeTeam",e.target.value)}/></div>
          <div><label style={S.lbl}>Time Visitante</label><input style={S.inp} placeholder="Ex: Atlético" value={form.awayTeam} onChange={e=>set("awayTeam",e.target.value)}/></div>
          <div><label style={S.lbl}>Placar Casa</label><input type="number" style={S.inp} placeholder="0" value={form.homeScore} onChange={e=>set("homeScore",e.target.value)}/></div>
          <div><label style={S.lbl}>Placar Visitante</label><input type="number" style={S.inp} placeholder="0" value={form.awayScore} onChange={e=>set("awayScore",e.target.value)}/></div>
          <div><label style={S.lbl}>Meu time</label><select style={S.inp} value={form.myTeam} onChange={e=>set("myTeam",e.target.value as any)}><option value="home">Em casa</option><option value="away">Fora</option></select></div>
          <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",paddingTop:20}}>{r&&<span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:r==="W"?"#2dff6e":r==="D"?"#7a8fa0":"#ff4d4d"}}>{r==="W"?"✓ Vitória":r==="D"?"= Empate":"✗ Derrota"}</span>}</div>
          <div><label style={S.lbl}>Data</label><input type="date" style={S.inp} value={form.date} onChange={e=>set("date",e.target.value)}/></div>
          <div><label style={S.lbl}>Dia</label><select style={S.inp} value={form.dayOfWeek} onChange={e=>set("dayOfWeek",e.target.value)}>{DAYS.map(d=><option key={d}>{d}</option>)}</select></div>
          <div style={{gridColumn:"1/-1"}}><label style={S.lbl}>Estádio</label><input style={S.inp} placeholder="Ex: Mineirão" value={form.stadium} onChange={e=>set("stadium",e.target.value)}/></div>
          <div style={{gridColumn:"1/-1"}}><label style={S.lbl}>Campeonato</label><select style={S.inp} value={form.competition} onChange={e=>set("competition",e.target.value)}>{COMPETITIONS.map(c=><option key={c}>{c}</option>)}</select></div>
          <div style={{gridColumn:"1/-1"}}>
            <label style={S.lbl}>Goleadores</label>
            {form.scorers.map((s,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:8}}>
                <input style={{...S.inp,flex:1}} placeholder={`Jogador ${i+1}`} value={s} onChange={e=>{const a=[...form.scorers];a[i]=e.target.value;set("scorers",a);}}/>
                {form.scorers.length>1&&<button onClick={()=>set("scorers",form.scorers.filter((_,j)=>j!==i))} style={{background:"none",border:"1px solid #1e2e22",color:"#6b8070",width:32,borderRadius:6,cursor:"pointer"}}>×</button>}
              </div>
            ))}
            <button onClick={()=>set("scorers",[...form.scorers,""])} style={{background:"none",border:"1px dashed #1e2e22",color:"#6b8070",padding:8,borderRadius:8,cursor:"pointer",width:"100%",fontSize:13}}>+ Adicionar goleador</button>
          </div>
          <div style={{gridColumn:"1/-1"}}><label style={S.lbl}>Anotações</label><input style={S.inp} placeholder="Algo especial?" value={form.notes} onChange={e=>set("notes",e.target.value)}/></div>
        </div>
        <div style={{display:"flex",gap:10,marginTop:24,justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{background:"none",border:"1px solid #1e2e22",color:"#6b8070",padding:"10px 20px",borderRadius:8,cursor:"pointer"}}>Cancelar</button>
          <button onClick={save} disabled={saving} style={{background:"#2dff6e",color:"#080c0a",border:"none",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontWeight:700,opacity:saving?0.5:1}}>{saving?"Salvando...":"Salvar Jogo"}</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session,setSession]=useState<Session|null>(null);
  const [loading,setLoading]=useState(true);
  const [games,setGames]=useState<Game[]>([]);
  const [showModal,setShowModal]=useState(false);
  const [tab,setTab]=useState("dashboard");
  const [filter,setFilter]=useState("todos");
  const [signingIn,setSigningIn]=useState(false);

  useEffect(()=>{
    supabase.auth.getSession().then(({data:{session}})=>{setSession(session);setLoading(false);});
    const{data:{subscription}}=supabase.auth.onAuthStateChange((_,session)=>{setSession(session);setLoading(false);});
    return()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{if(session?.user)loadGames();},[session]);

  const loadGames=async()=>{
    const{data}=await supabase.from("games").select("*").order("date",{ascending:false});
    setGames(data||[]);
  };

  const signIn=async()=>{
    setSigningIn(true);
    await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin}});
  };

  const signOut=async()=>{await supabase.auth.signOut();setGames([]);};

  if(loading)return<div style={S.loading}>⚽ Carregando...</div>;

  if(!session)return(
    <div style={S.loginScreen}>
      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:56,letterSpacing:3,color:"#2dff6e",marginBottom:6}}>⚽ CAMPO<span style={{color:"#e8f0ea"}}>BOOK</span></div>
      <div style={{fontSize:16,color:"#6b8070",marginBottom:48}}>Registre cada jogo que você viveu nas arquibancadas</div>
      <div style={S.loginCard}>
        <h2 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:24,marginBottom:8}}>Bem-vindo</h2>
        <p style={{fontSize:14,color:"#6b8070",marginBottom:28}}>Faça login para acessar seu diário</p>
        <button style={S.gBtn} onClick={signIn} disabled={signingIn}>
          <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          {signingIn?"Redirecionando...":"Continuar com Google"}
        </button>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:28,textAlign:"left"}}>
          {[["📊","Estatísticas automáticas dos seus jogos"],["🏟️","Histórico completo de estádios visitados"],["⚽","Ranking dos artilheiros que você presenciou"],["☁️","Dados salvos na nuvem"]].map(([icon,text])=>(
            <div key={text} style={{display:"flex",gap:10,fontSize:13,color:"#6b8070"}}><span style={{color:"#2dff6e"}}>{icon}</span>{text}</div>
          ))}
        </div>
      </div>
    </div>
  );

  const user=session.user;
  const firstName=user.user_metadata?.full_name?.split(" ")[0]||user.email?.split("@")[0]||"Torcedor";
  const stats=getStats(games);
  const filtered=games.filter(g=>filter==="todos"?true:filter==="vitórias"?g.result==="W":filter==="empates"?g.result==="D":g.result==="L");

  return(
    <div style={S.bg}>
      <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet"/>
      <header style={S.header}>
        <div style={S.logo}>⚽ CAMPO<span style={{color:"#e8f0ea"}}>BOOK</span></div>
        <div style={S.headerRight}>
          <span style={{fontSize:13,color:"#6b8070"}}>👤 {firstName}</span>
          <button style={S.addBtn} onClick={()=>setShowModal(true)}>＋ Registrar Jogo</button>
          <button style={S.outBtn} onClick={signOut}>Sair</button>
        </div>
      </header>

      <div style={S.hero}>
        <div style={S.heroLabel}>SEU HISTÓRICO NAS ARQUIBANCADAS</div>
        <div style={S.heroName}>Olá, <span style={{color:"#2dff6e"}}>{firstName}</span> 👋</div>
        {stats?(
          <div style={S.statsRow}>
            <div style={S.statCard}><div style={S.statVal}>{games.length}</div><div style={S.statLabel}>Jogos ao vivo</div></div>
            <div style={S.statCard}><div style={S.statValGold}>{stats.aproveitamento}%</div><div style={S.statLabel}>{stats.wins}V {stats.draws}E {stats.losses}D</div></div>
            <div style={S.statCard}><div style={S.statVal}>{stats.totalGoals}</div><div style={S.statLabel}>Gols presenciados</div></div>
            <div style={S.statCard}><div style={S.statVal}>{stats.topStadiums.length}</div><div style={S.statLabel}>Estádios visitados</div></div>
            <div style={S.statCard}><div style={S.statValGold}>{stats.topScorers[0]?.[0]?.split(" ").pop()??"—"}</div><div style={S.statLabel}>Top artilheiro visto</div></div>
          </div>
        ):<div style={{color:"#6b8070",fontSize:14}}>Registre seu primeiro jogo para ver as estatísticas! ⚽</div>}
      </div>

      <div style={S.main}>
        <div style={S.tabBar}>
          {[["dashboard","📊 Dashboard"],["jogos","🗓 Meus Jogos"],["estadios","🏟 Estádios"]].map(([id,label])=>(
            <button key={id} style={tab===id?S.tabActive:S.tab} onClick={()=>setTab(id)}>{label}</button>
          ))}
        </div>

        {tab==="dashboard"&&(<>
          <div style={S.ad}>📢 Espaço para Google AdSense</div>
          {stats?(
            <div style={S.grid}>
              <div style={S.card}>
                <div style={S.cardTitle}>Resultados</div>
                <div style={S.resultRow}>
                  <div style={S.pill("W")}><div style={S.pillNum}>{stats.wins}</div><div style={S.pillLabel}>Vitórias</div></div>
                  <div style={S.pill("D")}><div style={S.pillNum}>{stats.draws}</div><div style={S.pillLabel}>Empates</div></div>
                  <div style={S.pill("L")}><div style={S.pillNum}>{stats.losses}</div><div style={S.pillLabel}>Derrotas</div></div>
                </div>
                <div style={S.progress}><div style={S.progressFill(stats.aproveitamento)}/></div>
                <div style={{fontSize:12,color:"#6b8070",marginTop:6}}>{stats.aproveitamento}% aproveitamento</div>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>🗓 Dias com mais jogos</div>
                <BarChart data={stats.topDays}/>
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>⚽ Maiores artilheiros vistos</div>
                {stats.topScorers.map(([name,goals],i)=>(
                  <div key={name} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:i===0?"#f5c842":"#6b8070",minWidth:24}}>{i+1}</div>
                    <div style={{flex:1,fontSize:14}}>{name}</div>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:"#2dff6e"}}>{goals} gols</div>
                  </div>
                ))}
              </div>
              <div style={S.card}>
                <div style={S.cardTitle}>🏆 Por campeonato</div>
                <BarChart data={stats.topComps} color="gold"/>
              </div>
            </div>
          ):<div style={S.empty}><div style={{fontSize:48,marginBottom:16}}>📊</div><div style={{fontSize:22,marginBottom:8}}>Nenhuma estatística ainda</div><div style={{fontSize:14,color:"#6b8070"}}>Registre seu primeiro jogo!</div></div>}
        </>)}

        {tab==="jogos"&&(
          <div>
            <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap" as const}}>
              {["todos","vitórias","empates","derrotas"].map(f=>(
                <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?"rgba(45,255,110,0.08)":"#0f1712",border:filter===f?"1px solid #2dff6e":"1px solid #1e2e22",color:filter===f?"#2dff6e":"#6b8070",padding:"6px 14px",borderRadius:20,cursor:"pointer",fontSize:13}}>
                  {f.charAt(0).toUpperCase()+f.slice(1)}
                </button>
              ))}
            </div>
            {filtered.length===0
              ?<div style={S.empty}><div style={{fontSize:48,marginBottom:16}}>🏟️</div><div style={{fontSize:22,marginBottom:8}}>Nenhum jogo encontrado</div><div style={{fontSize:14,color:"#6b8070"}}>Registre seu primeiro jogo!</div></div>
              :filtered.map(g=>(
                <div key={g.id} style={S.gameCard}>
                  <div style={S.badge(g.result)}>{g.result}</div>
                  <div>
                    <div style={{fontSize:15,fontWeight:600,marginBottom:4}}>{g.home_team} vs {g.away_team}</div>
                    <div style={{display:"flex",gap:10,flexWrap:"wrap" as const}}>
                      <span style={{fontSize:12,color:"#6b8070"}}>🏟 {g.stadium}</span>
                      <span style={{fontSize:12,color:"#6b8070"}}>📅 {g.date} · {g.day_of_week}</span>
                      <span style={{fontSize:12,color:"#6b8070"}}>🏆 {g.competition}</span>
                      {g.notes&&<span style={{fontSize:12,color:"#f5c842"}}>★ {g.notes}</span>}
                    </div>
                  </div>
                  <div style={{textAlign:"right" as const}}>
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
            ?<div style={S.stGrid}>{stats.topStadiums.map(([name,count])=>(
                <div key={name} style={S.stCard}>
                  <div style={{fontWeight:600,fontSize:14,marginBottom:8}}>🏟 {name}</div>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:32,color:"#2dff6e",lineHeight:1}}>{count}</div>
                  <div style={{fontSize:11,color:"#6b8070",marginTop:2}}>{count===1?"visita":"visitas"}</div>
                </div>
              ))}</div>
            :<div style={S.empty}><div style={{fontSize:48,marginBottom:16}}>🏟️</div><div style={{fontSize:22,marginBottom:8}}>Nenhum estádio ainda</div><div style={{fontSize:14,color:"#6b8070"}}>Registre jogos para ver aqui!</div></div>
        )}
      </div>
      {showModal&&<Modal user={user} onSave={g=>setGames(gs=>[g,...gs])} onClose={()=>setShowModal(false)}/>}
    </div>
  );
}

function BarChart({data,color=""}:{data:[string,number][];color?:string}){
  const max=Math.max(...data.map(d=>d[1]));
  return(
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
