import { useState } from "react";

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&family=Teko:wght@500;600&display=swap');

  :root {
    --bg: #080c0a;
    --surface: #0f1712;
    --surface2: #162019;
    --border: #1e2e22;
    --green: #2dff6e;
    --green-dim: #1a9940;
    --gold: #f5c842;
    --red: #ff4d4d;
    --draw: #7a8fa0;
    --text: #e8f0ea;
    --text-muted: #6b8070;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
  .app { display: flex; flex-direction: column; min-height: 100vh; }

  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 32px; border-bottom: 1px solid var(--border);
    background: linear-gradient(180deg, #0c140e 0%, transparent 100%);
    position: sticky; top: 0; z-index: 100; backdrop-filter: blur(12px);
  }
  .logo { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 2px; color: var(--green); display: flex; align-items: center; gap: 10px; }
  .logo span { color: var(--text); }
  .add-btn {
    background: var(--green); color: #080c0a; border: none; cursor: pointer;
    font-family: 'Teko', sans-serif; font-size: 16px; font-weight: 600;
    padding: 9px 20px; border-radius: 8px; letter-spacing: 0.5px; transition: all 0.2s;
  }
  .add-btn:hover { background: #52ff8a; transform: translateY(-1px); }

  .hero {
    padding: 40px 32px 32px;
    background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(45,255,110,0.07) 0%, transparent 70%);
  }
  .hero-title { font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 3px; color: var(--text-muted); margin-bottom: 6px; }
  .hero-name { font-family: 'Bebas Neue', sans-serif; font-size: 42px; letter-spacing: 1px; line-height: 1; margin-bottom: 28px; }
  .hero-name span { color: var(--green); }

  .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 18px 20px; position: relative; overflow: hidden; transition: border-color 0.2s;
  }
  .stat-card:hover { border-color: var(--green-dim); }
  .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, var(--green), transparent); opacity: 0.4; }
  .stat-card.gold::before { background: linear-gradient(90deg, var(--gold), transparent); }
  .stat-value { font-family: 'Bebas Neue', sans-serif; font-size: 38px; line-height: 1; color: var(--green); }
  .stat-card.gold .stat-value { color: var(--gold); }
  .stat-label { font-size: 12px; color: var(--text-muted); margin-top: 4px; font-weight: 500; }
  .stat-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

  .main { padding: 0 32px 60px; flex: 1; }
  .section { margin-bottom: 40px; }

  .tab-bar { display: flex; gap: 4px; margin-bottom: 24px; border-bottom: 1px solid var(--border); }
  .tab {
    font-family: 'Teko', sans-serif; font-size: 17px; font-weight: 600;
    padding: 10px 20px; cursor: pointer; background: none; border: none;
    color: var(--text-muted); border-bottom: 2px solid transparent;
    margin-bottom: -1px; transition: all 0.2s; letter-spacing: 0.3px;
  }
  .tab:hover { color: var(--text); }
  .tab.active { color: var(--green); border-bottom-color: var(--green); }

  .insights-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  .insight-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
  .insight-title { font-size: 12px; color: var(--text-muted); font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 14px; }

  .bar-item { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .bar-label { font-size: 13px; color: var(--text); min-width: 80px; }
  .bar-track { flex: 1; height: 8px; background: var(--surface2); border-radius: 4px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 4px; background: var(--green); transition: width 0.6s ease; }
  .bar-fill.gold { background: var(--gold); }
  .bar-count { font-size: 13px; color: var(--text-muted); min-width: 24px; text-align: right; }

  .result-row { display: flex; gap: 8px; margin-top: 4px; }
  .result-pill { flex: 1; padding: 10px 6px; border-radius: 8px; text-align: center; font-family: 'Teko', sans-serif; }
  .result-pill .rp-num { font-size: 26px; font-weight: 600; line-height: 1; }
  .result-pill .rp-label { font-size: 11px; margin-top: 2px; opacity: 0.7; }
  .result-pill.win { background: rgba(45,255,110,0.1); color: var(--green); }
  .result-pill.draw { background: rgba(122,143,160,0.15); color: var(--draw); }
  .result-pill.loss { background: rgba(255,77,77,0.1); color: var(--red); }

  .scorer-item { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .scorer-rank { font-family: 'Bebas Neue', sans-serif; font-size: 18px; color: var(--text-muted); min-width: 24px; }
  .scorer-rank.top { color: var(--gold); }
  .scorer-name { flex: 1; font-size: 14px; font-weight: 500; }
  .scorer-goals { font-family: 'Teko', sans-serif; font-size: 18px; color: var(--green); font-weight: 600; }

  .games-filters { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
  .filter-chip {
    background: var(--surface); border: 1px solid var(--border); color: var(--text-muted);
    font-size: 13px; font-weight: 500; padding: 6px 14px; border-radius: 20px;
    cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif;
  }
  .filter-chip:hover { border-color: var(--green-dim); color: var(--text); }
  .filter-chip.active { border-color: var(--green); color: var(--green); background: rgba(45,255,110,0.08); }

  .games-list { display: flex; flex-direction: column; gap: 10px; }
  .game-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
    padding: 16px 20px; display: grid; grid-template-columns: auto 1fr auto;
    gap: 16px; align-items: center; transition: border-color 0.2s, transform 0.2s; cursor: pointer;
  }
  .game-card:hover { border-color: var(--green-dim); transform: translateX(2px); }
  .game-result-badge { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: 14px; flex-shrink: 0; }
  .game-result-badge.W { background: rgba(45,255,110,0.15); color: var(--green); }
  .game-result-badge.D { background: rgba(122,143,160,0.15); color: var(--draw); }
  .game-result-badge.L { background: rgba(255,77,77,0.12); color: var(--red); }
  .game-info { min-width: 0; }
  .game-matchup { font-size: 15px; font-weight: 600; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .game-meta { display: flex; gap: 10px; flex-wrap: wrap; }
  .game-meta-tag { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; }
  .game-score { font-family: 'Bebas Neue', sans-serif; font-size: 26px; color: var(--text); text-align: right; flex-shrink: 0; }
  .game-scorers { font-size: 11px; color: var(--text-muted); text-align: right; margin-top: 2px; }

  .stadiums-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
  .stadium-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; transition: border-color 0.2s; }
  .stadium-card:hover { border-color: var(--green-dim); }
  .stadium-name { font-weight: 600; font-size: 14px; margin-bottom: 8px; }
  .stadium-count { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: var(--green); line-height: 1; }
  .stadium-label { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.75);
    display: flex; align-items: center; justify-content: center;
    z-index: 200; padding: 20px; backdrop-filter: blur(4px);
  }
  .modal { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 28px; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; }
  .modal-title { font-family: 'Bebas Neue', sans-serif; font-size: 28px; letter-spacing: 1px; margin-bottom: 24px; color: var(--green); }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.full { grid-column: 1 / -1; }
  .form-label { font-size: 12px; color: var(--text-muted); font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; }
  .form-input, .form-select {
    background: var(--surface2); border: 1px solid var(--border); color: var(--text);
    font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 10px 14px;
    border-radius: 8px; outline: none; transition: border-color 0.2s; width: 100%;
  }
  .form-input:focus, .form-select:focus { border-color: var(--green); }
  .form-select option { background: #0f1712; }
  .scorers-input { display: flex; flex-direction: column; gap: 8px; }
  .scorer-row { display: flex; gap: 8px; align-items: center; }
  .scorer-row .form-input { flex: 1; }
  .rm-btn { background: none; border: 1px solid var(--border); color: var(--text-muted); width: 32px; height: 32px; border-radius: 6px; cursor: pointer; font-size: 16px; flex-shrink: 0; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
  .rm-btn:hover { border-color: var(--red); color: var(--red); }
  .add-scorer-btn { background: none; border: 1px dashed var(--border); color: var(--text-muted); font-size: 13px; padding: 8px; border-radius: 8px; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
  .add-scorer-btn:hover { border-color: var(--green); color: var(--green); }
  .modal-actions { display: flex; gap: 10px; margin-top: 24px; justify-content: flex-end; }
  .btn-cancel { background: none; border: 1px solid var(--border); color: var(--text-muted); padding: 10px 20px; border-radius: 8px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 14px; transition: all 0.2s; }
  .btn-cancel:hover { border-color: var(--text-muted); color: var(--text); }
  .btn-save { background: var(--green); color: #080c0a; border: none; padding: 10px 24px; border-radius: 8px; cursor: pointer; font-family: 'Teko', sans-serif; font-size: 16px; font-weight: 600; transition: all 0.2s; }
  .btn-save:hover { background: #52ff8a; }

  .progress-track { background: var(--surface2); border-radius: 100px; height: 6px; margin-top: 12px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 100px; background: linear-gradient(90deg, var(--green-dim), var(--green)); transition: width 1s ease; }

  .empty { text-align: center; padding: 60px 20px; border: 1px dashed var(--border); border-radius: 16px; }
  .empty-icon { font-size: 48px; margin-bottom: 16px; }
  .empty-title { font-family: 'Teko', sans-serif; font-size: 22px; margin-bottom: 8px; }
  .empty-text { font-size: 14px; color: var(--text-muted); }

  .ad-slot { background: var(--surface); border: 1px dashed #1e3a28; border-radius: 10px; padding: 16px; text-align: center; font-size: 11px; color: var(--text-muted); letter-spacing: 1px; text-transform: uppercase; margin: 24px 0; min-height: 90px; display: flex; align-items: center; justify-content: center; }

  .login-screen { min-height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column; background: radial-gradient(ellipse 60% 50% at 50% 0%, rgba(45,255,110,0.08) 0%, transparent 70%); padding: 20px; }
  .login-logo { font-family: 'Bebas Neue', sans-serif; font-size: 56px; letter-spacing: 3px; color: var(--green); margin-bottom: 6px; line-height: 1; }
  .login-logo span { color: var(--text); }
  .login-tagline { font-size: 16px; color: var(--text-muted); margin-bottom: 48px; text-align: center; }
  .login-card { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 40px; width: 100%; max-width: 400px; text-align: center; }
  .login-card h2 { font-family: 'Teko', sans-serif; font-size: 24px; margin-bottom: 8px; }
  .login-card p { font-size: 14px; color: var(--text-muted); margin-bottom: 28px; }
  .google-btn { width: 100%; background: #fff; color: #1a1a1a; border: none; padding: 14px 20px; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
  .google-btn:hover { background: #f0f0f0; transform: translateY(-1px); }
  .login-features { display: flex; flex-direction: column; gap: 10px; margin-top: 28px; text-align: left; }
  .login-feature { display: flex; gap: 10px; font-size: 13px; color: var(--text-muted); align-items: flex-start; }
  .login-feature span { color: var(--green); font-size: 16px; flex-shrink: 0; }

  @media (max-width: 600px) {
    .header { padding: 14px 16px; }
    .hero, .main { padding-left: 16px; padding-right: 16px; }
    .form-grid { grid-template-columns: 1fr; }
    .form-group.full { grid-column: 1; }
    .stats-row { grid-template-columns: 1fr 1fr; }
  }
`;

// ─── TYPES ──────────────────────────────────────────────────────────────────
interface Game {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  myTeam: "home" | "away";
  result: "W" | "D" | "L";
  date: string;
  dayOfWeek: string;
  stadium: string;
  competition: string;
  scorers: string[];
  notes: string;
}

interface FormState {
  homeTeam: string;
  awayTeam: string;
  homeScore: string;
  awayScore: string;
  myTeam: "home" | "away";
  date: string;
  dayOfWeek: string;
  stadium: string;
  competition: string;
  scorers: string[];
  notes: string;
}

// ─── SAMPLE DATA ────────────────────────────────────────────────────────────
const SAMPLE_GAMES: Game[] = [
  { id: 1, homeTeam: "Flamengo", awayTeam: "Fluminense", homeScore: 3, awayScore: 1, myTeam: "home", result: "W", date: "2024-11-10", dayOfWeek: "Dom", stadium: "Maracanã", competition: "Brasileirão", scorers: ["Gabigol", "Pedro", "Arrascaeta"], notes: "Clássico épico!" },
  { id: 2, homeTeam: "Flamengo", awayTeam: "Palmeiras", homeScore: 1, awayScore: 1, myTeam: "home", result: "D", date: "2024-09-22", dayOfWeek: "Dom", stadium: "Maracanã", competition: "Brasileirão", scorers: ["Pedro"], notes: "" },
  { id: 3, homeTeam: "Botafogo", awayTeam: "Flamengo", homeScore: 2, awayScore: 0, myTeam: "away", result: "L", date: "2024-08-14", dayOfWeek: "Qua", stadium: "Nilton Santos", competition: "Copa do Brasil", scorers: [], notes: "" },
  { id: 4, homeTeam: "Flamengo", awayTeam: "Athletico PR", homeScore: 4, awayScore: 0, myTeam: "home", result: "W", date: "2024-07-07", dayOfWeek: "Dom", stadium: "Maracanã", competition: "Brasileirão", scorers: ["Gabigol", "Gabigol", "Pedro", "Everton Cebolinha"], notes: "" },
  { id: 5, homeTeam: "Flamengo", awayTeam: "Boca Juniors", homeScore: 2, awayScore: 1, myTeam: "home", result: "W", date: "2024-05-30", dayOfWeek: "Qui", stadium: "Maracanã", competition: "Libertadores", scorers: ["Arrascaeta", "Pedro"], notes: "Libertadores! Inesquecível" },
];

const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const COMPETITIONS = ["Brasileirão", "Copa do Brasil", "Libertadores", "Copa América", "Champions League", "Liga Europa", "Amistoso", "Outro"];

// ─── HELPERS ────────────────────────────────────────────────────────────────
function getStats(games: Game[]) {
  if (!games.length) return null;
  const wins = games.filter(g => g.result === "W").length;
  const draws = games.filter(g => g.result === "D").length;
  const losses = games.filter(g => g.result === "L").length;
  const aproveitamento = Math.round(((wins * 3 + draws) / (games.length * 3)) * 100);

  const scorerCount: Record<string, number> = {};
  games.forEach(g => g.scorers.forEach(s => { scorerCount[s] = (scorerCount[s] || 0) + 1; }));
  const topScorers = Object.entries(scorerCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const stadiumCount: Record<string, number> = {};
  games.forEach(g => { stadiumCount[g.stadium] = (stadiumCount[g.stadium] || 0) + 1; });
  const topStadiums = Object.entries(stadiumCount).sort((a, b) => b[1] - a[1]);

  const dayCount: Record<string, number> = {};
  games.forEach(g => { dayCount[g.dayOfWeek] = (dayCount[g.dayOfWeek] || 0) + 1; });
  const topDays = Object.entries(dayCount).sort((a, b) => b[1] - a[1]);

  const compCount: Record<string, number> = {};
  games.forEach(g => { compCount[g.competition] = (compCount[g.competition] || 0) + 1; });
  const topComps = Object.entries(compCount).sort((a, b) => b[1] - a[1]);

  const totalGoals = games.reduce((a, g) => a + g.homeScore + g.awayScore, 0);

  return { wins, draws, losses, aproveitamento, topScorers, topStadiums, topDays, topComps, totalGoals };
}

// ─── SUB COMPONENTS ─────────────────────────────────────────────────────────
function BarChart({ data, color = "" }: { data: [string, number][]; color?: string }) {
  const max = Math.max(...data.map(d => d[1]));
  return (
    <div>
      {data.map(([label, count]) => (
        <div className="bar-item" key={label}>
          <div className="bar-label">{label}</div>
          <div className="bar-track">
            <div className={`bar-fill ${color}`} style={{ width: `${(count / max) * 100}%` }} />
          </div>
          <div className="bar-count">{count}</div>
        </div>
      ))}
    </div>
  );
}

function AddGameModal({ onSave, onClose }: { onSave: (g: Game) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormState>({
    homeTeam: "", awayTeam: "", homeScore: "", awayScore: "",
    myTeam: "home", date: "", dayOfWeek: "Domingo",
    stadium: "", competition: "Brasileirão", scorers: [""], notes: ""
  });

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm(f => ({ ...f, [k]: v }));

  const result: "W" | "D" | "L" | null = (() => {
    const h = parseInt(form.homeScore), a = parseInt(form.awayScore);
    if (isNaN(h) || isNaN(a)) return null;
    const myGoals = form.myTeam === "home" ? h : a;
    const oppGoals = form.myTeam === "home" ? a : h;
    if (myGoals > oppGoals) return "W";
    if (myGoals === oppGoals) return "D";
    return "L";
  })();

  const save = () => {
    if (!form.homeTeam || !form.awayTeam || form.homeScore === "" || form.awayScore === "" || !form.date || !form.stadium || !result) return;
    onSave({
      ...form,
      id: Date.now(),
      homeScore: parseInt(form.homeScore),
      awayScore: parseInt(form.awayScore),
      result,
      scorers: form.scorers.filter(Boolean)
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">⚽ Registrar Jogo</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Time da Casa</label>
            <input className="form-input" placeholder="Ex: Cruzeiro" value={form.homeTeam} onChange={e => set("homeTeam", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Time Visitante</label>
            <input className="form-input" placeholder="Ex: Atlético" value={form.awayTeam} onChange={e => set("awayTeam", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Placar (Casa)</label>
            <input className="form-input" type="number" min="0" placeholder="0" value={form.homeScore} onChange={e => set("homeScore", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Placar (Visitante)</label>
            <input className="form-input" type="number" min="0" placeholder="0" value={form.awayScore} onChange={e => set("awayScore", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Meu time estava</label>
            <select className="form-select" value={form.myTeam} onChange={e => set("myTeam", e.target.value as "home" | "away")}>
              <option value="home">Jogando em casa</option>
              <option value="away">Jogando fora</option>
            </select>
          </div>
          <div className="form-group" style={{ alignItems: "center", justifyContent: "flex-end", paddingTop: 20 }}>
            {result && (
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
                <span style={{ color: "var(--text-muted)" }}>Resultado:</span>
                <span style={{ fontFamily: "'Bebas Neue'", fontSize: 22, color: result === "W" ? "var(--green)" : result === "D" ? "var(--draw)" : "var(--red)" }}>
                  {result === "W" ? "✓ Vitória" : result === "D" ? "= Empate" : "✗ Derrota"}
                </span>
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Data</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set("date", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Dia da Semana</label>
            <select className="form-select" value={form.dayOfWeek} onChange={e => set("dayOfWeek", e.target.value)}>
              {DAYS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Estádio</label>
            <input className="form-input" placeholder="Ex: Mineirão" value={form.stadium} onChange={e => set("stadium", e.target.value)} />
          </div>
          <div className="form-group full">
            <label className="form-label">Campeonato</label>
            <select className="form-select" value={form.competition} onChange={e => set("competition", e.target.value)}>
              {COMPETITIONS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group full">
            <label className="form-label">Goleadores (do seu time)</label>
            <div className="scorers-input">
              {form.scorers.map((s, i) => (
                <div className="scorer-row" key={i}>
                  <input className="form-input" placeholder={`Jogador ${i + 1}`} value={s}
                    onChange={e => { const arr = [...form.scorers]; arr[i] = e.target.value; set("scorers", arr); }} />
                  {form.scorers.length > 1 && (
                    <button className="rm-btn" onClick={() => set("scorers", form.scorers.filter((_, j) => j !== i))}>×</button>
                  )}
                </div>
              ))}
              <button className="add-scorer-btn" onClick={() => set("scorers", [...form.scorers, ""])}>+ Adicionar goleador</button>
            </div>
          </div>
          <div className="form-group full">
            <label className="form-label">Anotações pessoais</label>
            <input className="form-input" placeholder="Algo especial nesse jogo?" value={form.notes} onChange={e => set("notes", e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancelar</button>
          <button className="btn-save" onClick={save}>Salvar Jogo</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [games, setGames] = useState<Game[]>(SAMPLE_GAMES);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filter, setFilter] = useState("todos");

  const stats = getStats(games);

  const filteredGames = games
    .filter(g => {
      if (filter === "todos") return true;
      if (filter === "vitórias") return g.result === "W";
      if (filter === "empates") return g.result === "D";
      if (filter === "derrotas") return g.result === "L";
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!loggedIn) return (
    <>
      <style>{STYLE}</style>
      <div className="login-screen">
        <div className="login-logo">⚽ CAMPO<span>BOOK</span></div>
        <div className="login-tagline">Registre cada jogo que você viveu nas arquibancadas</div>
        <div className="login-card">
          <h2>Bem-vindo</h2>
          <p>Faça login para acessar seu diário de estádios</p>
          <button className="google-btn" onClick={() => setLoggedIn(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continuar com Google
          </button>
          <div className="login-features">
            <div className="login-feature"><span>📊</span> Estatísticas automáticas dos seus jogos</div>
            <div className="login-feature"><span>🏟️</span> Histórico completo de estádios visitados</div>
            <div className="login-feature"><span>⚽</span> Ranking dos artilheiros que você presenciou</div>
            <div className="login-feature"><span>☁️</span> Dados salvos na nuvem, acesse de qualquer lugar</div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{STYLE}</style>
      <div className="app">
        <header className="header">
          <div className="logo">⚽ CAMPO<span>BOOK</span></div>
          <button className="add-btn" onClick={() => setShowModal(true)}>＋ Registrar Jogo</button>
        </header>

        <div className="hero">
          <div className="hero-title">SEU HISTÓRICO NAS ARQUIBANCADAS</div>
          <div className="hero-name">Olá, <span>Torcedor</span> 👋</div>
          {stats && (
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">{games.length}</div>
                <div className="stat-label">Jogos ao vivo</div>
                <div className="stat-sub">na vida toda</div>
              </div>
              <div className="stat-card gold">
                <div className="stat-value">{stats.aproveitamento}%</div>
                <div className="stat-label">Aproveitamento</div>
                <div className="stat-sub">{stats.wins}V {stats.draws}E {stats.losses}D</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.totalGoals}</div>
                <div className="stat-label">Gols presenciados</div>
                <div className="stat-sub">média {(stats.totalGoals / games.length).toFixed(1)}/jogo</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.topStadiums.length}</div>
                <div className="stat-label">Estádios visitados</div>
                <div className="stat-sub">favorito: {stats.topStadiums[0]?.[0]}</div>
              </div>
              <div className="stat-card gold">
                <div className="stat-value">{stats.topScorers[0]?.[0]?.split(" ").pop() ?? "—"}</div>
                <div className="stat-label">Top goleador visto</div>
                <div className="stat-sub">{stats.topScorers[0]?.[1] ?? 0} gols presenciados</div>
              </div>
            </div>
          )}
        </div>

        <div className="main">
          <div className="tab-bar">
            <button className={`tab ${activeTab === "dashboard" ? "active" : ""}`} onClick={() => setActiveTab("dashboard")}>📊 Dashboard</button>
            <button className={`tab ${activeTab === "jogos" ? "active" : ""}`} onClick={() => setActiveTab("jogos")}>🗓 Meus Jogos</button>
            <button className={`tab ${activeTab === "estadios" ? "active" : ""}`} onClick={() => setActiveTab("estadios")}>🏟 Estádios</button>
          </div>

          {activeTab === "dashboard" && stats && (
            <>
              <div className="ad-slot">📢 Espaço reservado para Google AdSense</div>
              <div className="insights-grid">
                <div className="insight-card">
                  <div className="insight-title">Resultados</div>
                  <div className="result-row">
                    <div className="result-pill win"><div className="rp-num">{stats.wins}</div><div className="rp-label">Vitórias</div></div>
                    <div className="result-pill draw"><div className="rp-num">{stats.draws}</div><div className="rp-label">Empates</div></div>
                    <div className="result-pill loss"><div className="rp-num">{stats.losses}</div><div className="rp-label">Derrotas</div></div>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.aproveitamento}%` }} />
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>{stats.aproveitamento}% de aproveitamento</div>
                </div>
                <div className="insight-card">
                  <div className="insight-title">🗓 Dias com mais jogos</div>
                  <BarChart data={stats.topDays} />
                </div>
                <div className="insight-card">
                  <div className="insight-title">⚽ Maiores artilheiros vistos</div>
                  {stats.topScorers.map(([name, goals], i) => (
                    <div className="scorer-item" key={name}>
                      <div className={`scorer-rank ${i === 0 ? "top" : ""}`}>{i + 1}</div>
                      <div className="scorer-name">{name}</div>
                      <div className="scorer-goals">{goals} gols</div>
                    </div>
                  ))}
                </div>
                <div className="insight-card">
                  <div className="insight-title">🏆 Por campeonato</div>
                  <BarChart data={stats.topComps} color="gold" />
                </div>
              </div>
            </>
          )}

          {activeTab === "jogos" && (
            <div className="section">
              <div className="games-filters">
                {["todos", "vitórias", "empates", "derrotas"].map(f => (
                  <button key={f} className={`filter-chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
              {filteredGames.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">🏟️</div>
                  <div className="empty-title">Nenhum jogo encontrado</div>
                  <div className="empty-text">Registre seu primeiro jogo clicando em "Registrar Jogo"</div>
                </div>
              ) : (
                <div className="games-list">
                  {filteredGames.map(g => (
                    <div className="game-card" key={g.id}>
                      <div className={`game-result-badge ${g.result}`}>{g.result}</div>
                      <div className="game-info">
                        <div className="game-matchup">{g.homeTeam} vs {g.awayTeam}</div>
                        <div className="game-meta">
                          <span className="game-meta-tag">🏟 {g.stadium}</span>
                          <span className="game-meta-tag">📅 {g.date} · {g.dayOfWeek}</span>
                          <span className="game-meta-tag">🏆 {g.competition}</span>
                          {g.notes && <span className="game-meta-tag" style={{ color: "var(--gold)" }}>★ {g.notes}</span>}
                        </div>
                      </div>
                      <div>
                        <div className="game-score">{g.homeScore}–{g.awayScore}</div>
                        {g.scorers.length > 0 && <div className="game-scorers">⚽ {g.scorers.join(", ")}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "estadios" && stats && (
            <div className="section">
              <div style={{ marginBottom: 16, color: "var(--text-muted)", fontSize: 14 }}>{stats.topStadiums.length} estádios visitados</div>
              <div className="stadiums-grid">
                {stats.topStadiums.map(([name, count]) => (
                  <div className="stadium-card" key={name}>
                    <div className="stadium-name">🏟 {name}</div>
                    <div className="stadium-count">{count}</div>
                    <div className="stadium-label">{count === 1 ? "visita" : "visitas"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && <AddGameModal onSave={g => setGames(gs => [g, ...gs])} onClose={() => setShowModal(false)} />}
    </>
  );
}
