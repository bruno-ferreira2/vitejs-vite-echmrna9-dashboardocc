import React, { useMemo, useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { 
  AlertCircle, AlertOctagon, ShieldAlert, Activity,
  MessageSquare, Phone, Calendar,
  CheckCircle2, Timer, FastForward,
  Zap, AlertTriangle, Flame, X, RefreshCcw, UserCheck
} from 'lucide-react';

// --- CONSTANTES DE DADOS (Estatutárias para evitar ReferenceErrors) ---

const CRISES_DATA = [
  { id: 1, criticidade: 1, squad: "Bills & Payments", canal: "Chat", reason: "Altacriacao_Crash/Incidente", data: "22/01", hora: "08:45" },
  { id: 2, criticidade: 2, squad: "Chargeback", canal: "Telefone", reason: "Baixafinalizacao_Aderencia", data: "22/01", hora: "10:20" },
  { id: 3, criticidade: 1, squad: "Investments", canal: "Chat", reason: "Altacriacao_Forecast", data: "22/01", hora: "08:15" },
  { id: 4, criticidade: 3, squad: "Collections", canal: "E-mail", reason: "Baixafinalizacao_Produtividade", data: "22/01", hora: "13:40" },
  { id: 5, criticidade: 2, squad: "Lending", canal: "Chat", reason: "Baixafinalizacao_Crash/Incidente", data: "22/01", hora: "14:55" },
  { id: 6, criticidade: 1, squad: "Marketplace", canal: "Chat", reason: "Altacriacao_Crash/Incidente", data: "22/01", hora: "15:10" },
  { id: 7, criticidade: 2, squad: "NuCoin", canal: "Chat", reason: "Baixafinalizacao_Produtividade", data: "22/01", hora: "16:05" },
  { id: 8, criticidade: 1, squad: "Lending", canal: "Telefone", reason: "Baixafinalizacao_Aderencia", data: "22/01", hora: "16:45" },
  { id: 9, criticidade: 1, squad: "Bills & Payments", canal: "Chat", reason: "Altacriacao_Forecast", data: "22/01", hora: "17:20" },
  { id: 10, criticidade: 1, squad: "Nupay", canal: "Chat", reason: "Altacriacao_Crash/Incidente", data: "22/01", hora: "08:55" },
];

const BPO_CHAT_DATA = [
  { name: "Marketplace", total: 42, partners: [{ name: "Starlink", val: 42 }] },
  { name: "Collections", total: 58, partners: [{ name: "Galileo", val: 56 }, { name: "Luna", val: 60 }] },
  { name: "Nucoin", total: 65, partners: [{ name: "Galileo", val: 65 }] },
  { name: "Savings", total: 70, partners: [{ name: "Voyager", val: 68 }, { name: "Starlink", val: 70 }, { name: "Luna", val: 72 }] },
  { name: "Lending", total: 78, partners: [{ name: "Voyager", val: 76 }, { name: "Galileo", val: 80 }] },
  { name: "Investments", total: 85, partners: [{ name: "Starlink", val: 84 }, { name: "Galileo", val: 86 }] },
  { name: "PJ", total: 89, partners: [{ name: "Voyager", val: 88 }, { name: "Rosetta", val: 90 }] },
  { name: "Bills & Payments", total: 94, partners: [{ name: "Starlink", val: 92 }, { name: "Sputnik", val: 94 }, { name: "Voyager", val: 96 }] },
  { name: "Chargeback", total: 98, partners: [{ name: "Starlink", val: 97 }, { name: "Sputnik", val: 98 }, { name: "Voyager", val: 99 }] },
].sort((a, b) => a.total - b.total);

const BPO_PHONE_DATA = [
  { name: "Savings", total: 46, partners: [{ name: "Voyager", val: 45 }, { name: "Starlink", val: 47 }] },
  { name: "Marketplace", total: 52, partners: [{ name: "Starlink", val: 52 }] },
  { name: "Lending", total: 55, partners: [{ name: "Voyager", val: 50 }, { name: "Galileo", val: 60 }] },
  { name: "Collections", total: 62, partners: [{ name: "Galileo", val: 60 }, { name: "Starlink", val: 62 }, { name: "Luna", val: 64 }] },
  { name: "Nucoin", total: 71, partners: [{ name: "Galileo", val: 71 }] },
  { name: "Investments", total: 78, partners: [{ name: "Starlink", val: 75 }, { name: "Galileo", val: 81 }] },
  { name: "Bills & Payments", total: 86, partners: [{ name: "Starlink", val: 85 }, { name: "Sputnik", val: 86 }, { name: "Voyager", val: 87 }] },
  { name: "PJ", total: 92, partners: [{ name: "Voyager", val: 90 }, { name: "Rosetta", val: 94 }] },
  { name: "Chargeback", total: 95, partners: [{ name: "Starlink", val: 94 }, { name: "Sputnik", val: 95 }, { name: "Voyager", val: 96 }] },
].sort((a, b) => a.total - b.total);

const REVERTED_DATA = [
  { squad: "Marketplace", count: 10 },
  { squad: "Bills & Payments", count: 8 },
  { squad: "Lending", count: 6 },
  { squad: "Chargeback", count: 5 },
  { squad: "Investments", count: 5 },
  { squad: "Collections", count: 3 },
  { squad: "NuCoin", count: 3 },
];

const INCIDENTES_LIST_DATA = [
  { id: 1, criticidade: 1, dataAbertura: "22/01", horaAbertura: "08:15", nome: "Lentidão no Processamento Pix", segmento: "Savings", status: "Resolvido" },
  { id: 2, criticidade: 1, dataAbertura: "21/01", horaAbertura: "09:30", nome: "Instabilidade Ferramenta Shuffle", segmento: "OCC", status: "Em Acompanhamento" },
  { id: 3, criticidade: 2, dataAbertura: "22/01", horaAbertura: "10:45", nome: "Falha de Envio SMS (Twilio)", segmento: "OCC", status: "Resolvido" },
  { id: 4, criticidade: 2, dataAbertura: "22/01", horaAbertura: "11:20", nome: "Erro no Resgate de Investimentos CDB", segmento: "Investments", status: "Em Acompanhamento" },
  { id: 5, criticidade: 1, dataAbertura: "22/01", horaAbertura: "13:05", nome: "Timeout Fluxo de Chargeback", segmento: "Chargeback", status: "Resolvido" },
  { id: 6, criticidade: 2, dataAbertura: "21/01", horaAbertura: "14:40", nome: "Indisponibilidade API de Conta PJ", segmento: "PJ", status: "Em Acompanhamento" },
  { id: 7, criticidade: 3, dataAbertura: "22/01", horaAbertura: "15:15", nome: "Deslogue Repentino no Zendesk", segmento: "OCC", status: "Resolvido" },
  { id: 8, criticidade: 3, dataAbertura: "20/01", horaAbertura: "16:25", nome: "Erro na Visualização de Extrato", segmento: "Savings", status: "On Road" },
  { id: 9, criticidade: 1, dataAbertura: "22/01", horaAbertura: "17:50", nome: "Latência no Fluxo de Empréstimos", segmento: "Lending", status: "Resolvido" },
  { id: 10, criticidade: 3, dataAbertura: "19/01", horaAbertura: "18:35", nome: "Falha na Sincronização NuReserve", segmento: "Investments", status: "On Road" },
];

const COLORS = {
  C1: '#2E0561',
  C2: '#820AD1',
  C3: '#DAB8F3',
  REVERTED: ['#2E0561', '#4B0082', '#6A0DAD', '#820AD1', '#9D33D3', '#B583E1', '#DAB8F3']
};

// --- COMPONENTES AUXILIARES ---

const checkAge = (dataStr) => {
  if (!dataStr) return false;
  const dia = parseInt(dataStr.split('/')[0]);
  return (22 - dia) >= 3;
};

const BadgeStatus = ({ status }) => {
  let style = "bg-gray-100 text-gray-500";
  let icon = null;
  if (status === "Resolvido") { style = "bg-green-100 text-green-700"; icon = <CheckCircle2 size={10} />; }
  if (status === "Em Acompanhamento") { style = "bg-blue-100 text-blue-700 animate-pulse"; icon = <Timer size={10} />; }
  if (status === "On Road") { style = "bg-gray-200 text-gray-600"; icon = <FastForward size={10} />; }
  
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${style}`}>
      {icon} {status}
    </span>
  );
};

const CustomBpoTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-2 border border-gray-200 shadow-lg rounded-lg text-left" style={{ minWidth: '130px' }}>
        <p className="text-[10px] font-black text-purple-700 uppercase mb-1 border-b pb-1">{data.name}</p>
        {data.partners.map((p, idx) => (
          <div key={idx} className="flex justify-between gap-3 text-[9px]">
            <span className="text-gray-500 font-bold">{p.name}:</span>
            <span className="text-gray-900 font-black">{p.val}%</span>
          </div>
        ))}
        <div className="mt-1 pt-1 border-t border-dashed flex justify-between text-[9px] font-black text-purple-800">
          <span>Média:</span><span>{data.total}%</span>
        </div>
      </div>
    );
  }
  return null;
};

const App = () => {
  // --- INJEÇÃO DE SEGURANÇA TAILWIND ---
  useEffect(() => {
    if (!document.getElementById('tailwind-play-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-play-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  const [activeCriticidade, setActiveCriticidade] = useState(null);
  const [activeReason, setActiveReason] = useState(null);
  const [selectedHour, setSelectedHour] = useState(null);

  const otdValue = 84; 
  const otdMeta = 80;
  const isOtdOk = otdValue >= otdMeta;

  // Cálculos dinâmicos
  const avgAdhChat = useMemo(() => (BPO_CHAT_DATA.reduce((acc, curr) => acc + curr.total, 0) / BPO_CHAT_DATA.length).toFixed(1), []);
  const avgAdhPhone = useMemo(() => (BPO_PHONE_DATA.reduce((acc, curr) => acc + curr.total, 0) / BPO_PHONE_DATA.length).toFixed(1), []);

  const filteredCrises = useMemo(() => {
    return CRISES_DATA.filter(c => {
      const matchHour = selectedHour === null || parseInt(c.hora.split(':')[0]) === selectedHour;
      const matchCrit = activeCriticidade === null || c.criticidade === activeCriticidade;
      const matchReason = activeReason === null || c.reason === activeReason;
      return matchHour && matchCrit && matchReason;
    });
  }, [selectedHour, activeCriticidade, activeReason]);

  const sortedIncidentes = useMemo(() => {
    return [...INCIDENTES_LIST_DATA].sort((a, b) => (a.status === "Resolvido" && b.status !== "Resolvido" ? 1 : -1));
  }, []);

  const heatmapData = useMemo(() => {
    const slots = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    CRISES_DATA.forEach(c => {
      const h = parseInt(c.hora.split(':')[0]);
      slots[h].count += 1;
    });
    return slots;
  }, []);

  const reasonStatsData = useMemo(() => {
    const counts = CRISES_DATA.reduce((acc, curr) => {
      acc[curr.reason] = (acc[curr.reason] || 0) + 1;
      return acc;
    }, {});
    const palette = [COLORS.C1, '#4B0082', COLORS.C2, '#9D33D3', COLORS.C3];
    return Object.entries(counts).filter(([_, v]) => v > 0).map(([name, value], index) => ({
      name, value, color: palette[index % palette.length]
    }));
  }, []);

  const squadChartData = useMemo(() => {
    const counts = filteredCrises.reduce((acc, curr) => {
      if (!acc[curr.squad]) acc[curr.squad] = { name: curr.squad, chat: 0, fone: 0, email: 0, c1: 0, c2: 0, c3: 0 };
      if (curr.canal === 'Chat') acc[curr.squad].chat += 1;
      else if (curr.canal === 'Telefone') acc[curr.squad].fone += 1;
      else if (curr.canal === 'E-mail') acc[curr.squad].email += 1;
      if (curr.criticidade === 1) acc[curr.squad].c1 += 1;
      else if (curr.criticidade === 2) acc[curr.squad].c2 += 1;
      else if (curr.criticidade === 3) acc[curr.squad].c3 += 1;
      return acc;
    }, {});
    return Object.values(counts).sort((a, b) => (b.chat + b.fone + b.email) - (a.chat + a.fone + a.email));
  }, [filteredCrises]);

  const getHeatmapColor = (count, hour) => {
    const isSelected = selectedHour === hour;
    if (count === 0) return isSelected ? 'bg-purple-50 border-purple-400' : 'bg-gray-50 border-gray-100';
    if (count === 1) return isSelected ? 'bg-purple-300 ring-2 ring-purple-600' : 'bg-purple-200 border-purple-300 text-purple-700';
    if (count === 2) return isSelected ? 'bg-purple-600 ring-2 ring-purple-800' : 'bg-purple-500 border-purple-600 text-white';
    return isSelected ? 'bg-purple-950 ring-2 ring-black' : 'bg-purple-900 border-purple-950 text-white';
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 p-4 lg:p-8 font-sans antialiased text-left overflow-x-hidden">
      {/* Header */}
      <header className="bg-purple-700 text-white rounded-2xl shadow-xl p-6 mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-xl text-purple-700 font-black italic text-lg shadow-inner">Nu</div>
          <div className="text-left">
            <h1 className="text-2xl font-black tracking-tight leading-none text-left">Dashboard de Governança OCC</h1>
            <p className="text-[10px] uppercase font-bold tracking-widest opacity-70 mt-1 text-left">Operações & Control Desk • Daily Report</p>
          </div>
        </div>
        <div className="bg-purple-800/50 px-4 py-2 rounded-full border border-purple-400/30 flex items-center gap-2 text-xs font-bold">
          <Calendar size={14} /> 22 de Janeiro de 2024
        </div>
      </header>

      {/* Grid KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-xl text-purple-600"><Activity size={24}/></div>
          <div className="text-left"><p className="text-[10px] text-gray-400 font-black uppercase tracking-widest text-left">Total Incidentes</p><p className="text-2xl font-black text-gray-800 text-left">10</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 border-l-4 border-l-red-500">
          <div className="bg-red-50 p-3 rounded-xl text-red-600"><ShieldAlert size={24}/></div>
          <div className="text-left"><p className="text-[10px] text-gray-400 font-black uppercase tracking-widest text-red-600 text-left">Crises Ativas</p><p className="text-2xl font-black text-red-600 text-left">10</p></div>
        </div>
        <div className={`bg-white p-6 rounded-2xl shadow-sm border flex items-center gap-4 ${isOtdOk ? 'border-green-200' : 'border-red-200'}`}>
          <div className={`p-3 rounded-xl shadow-sm ${isOtdOk ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}><Zap size={24}/></div>
          <div className="text-left"><p className="text-[10px] text-gray-400 font-black uppercase tracking-widest text-left">OTD Global</p><p className={`text-2xl font-black text-left ${isOtdOk ? 'text-green-600' : 'text-red-600'}`}>{otdValue}%</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between px-8">
          <div className="text-left">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 text-left">ADH Chat</p>
            <p className="text-2xl font-black text-blue-700 leading-none text-left">{avgAdhChat}%</p>
          </div>
          <div className="h-10 w-px bg-gray-100"></div>
          <div className="text-left">
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 text-left">ADH Phone</p>
            <p className="text-2xl font-black text-indigo-700 leading-none text-left">{avgAdhPhone}%</p>
          </div>
        </div>
      </section>

      {/* Cenário de Crise Detalhado */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8 text-left">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center gap-2">
          <ShieldAlert className="text-purple-600" size={20} />
          <h2 className="text-lg font-black text-gray-700 text-left">Cenário de Crise Detalhado</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {/* Criticidade */}
          <div className="flex flex-col items-center border-r border-gray-100 pr-4 last:border-0 h-full text-left">
            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-6">Volume por Criticidade</h3>
            <div className="w-full h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={[ { name: 'C1', value: 5, color: COLORS.C1 }, { name: 'C2', value: 4, color: COLORS.C2 }, { name: 'C3', value: 1, color: COLORS.C3 } ]} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none" onClick={(d) => setActiveCriticidade(activeCriticidade === parseInt(d.name.split('C')[1]) ? null : parseInt(d.name.split('C')[1]))} className="cursor-pointer">
                    {[ { name: 'C1', color: COLORS.C1 }, { name: 'C2', color: COLORS.C2 }, { name: 'C3', color: COLORS.C3 } ].map((e, i) => <Cell key={i} fill={e.color} opacity={activeCriticidade && activeCriticidade !== parseInt(e.name.split('C')[1]) ? 0.3 : 1} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-3 mt-4">
              {['C1', 'C2', 'C3'].map((n, i) => (<div key={i} className="flex items-center gap-1 text-[9px] font-bold text-gray-500 uppercase"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[`C${i+1}`] }}></div>{n}</div>))}
            </div>
          </div>

          {/* Motivo */}
          <div className="flex flex-col items-center border-r border-gray-100 pr-4 last:border-0 h-full text-left">
            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-6 text-center">Volume por Motivo</h3>
            <div className="w-full h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={reasonStatsData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none" onClick={(d) => setActiveReason(activeReason === d.name ? null : d.name)} className="cursor-pointer">
                    {reasonStatsData.map((e, i) => <Cell key={i} fill={e.color} opacity={activeReason && activeReason !== e.name ? 0.3 : 1} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Squads Impacto */}
          <div className="flex flex-col text-left">
            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-6 text-center">Impacto por Squad</h3>
            <div className="w-full h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={squadChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 9, fontWeight: 'bold' }} width={80} />
                  {activeReason ? (
                    <React.Fragment>
                      <Bar dataKey="c1" stackId="a" fill={COLORS.C1} barSize={12} />
                      <Bar dataKey="c2" stackId="a" fill={COLORS.C2} barSize={12} />
                      <Bar dataKey="c3" stackId="a" fill={COLORS.C3} barSize={12} radius={[0, 2, 2, 0]} />
                    </React.Fragment>
                  ) : (
                    <React.Fragment>
                      <Bar dataKey="chat" stackId="a" fill={COLORS.C1} barSize={12} />
                      <Bar dataKey="fone" stackId="a" fill="#B583E1" barSize={12} />
                      <Bar dataKey="email" stackId="a" fill={COLORS.C3} barSize={12} radius={[0, 2, 2, 0]} />
                    </React.Fragment>
                  )}
                  <RechartsTooltip />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Aderência BPO */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8 text-left">
        <div className="p-4 border-b border-gray-50 bg-gray-50/50 flex items-center gap-2">
          <UserCheck className="text-purple-600" size={18} />
          <h2 className="text-sm font-black text-gray-700 text-left text-left">Cenário de Aderência das BPO's</h2>
        </div>
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
          <div className="space-y-4 text-left">
            <h3 className="text-[9px] font-black uppercase text-gray-400 tracking-widest text-left">Chat por Squad</h3>
            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BPO_CHAT_DATA} layout="vertical" margin={{ left: 5, right: 35 }}>
                  <CartesianGrid strokeDasharray="2 2" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 8, fontWeight: 'bold' }} width={90} />
                  <Bar dataKey="total" fill={COLORS.C2} radius={[0, 4, 4, 0]} barSize={10} label={{ position: 'right', fill: COLORS.C2, fontSize: 9, fontWeight: 'black', formatter: (v) => `${v}%` }} />
                  <RechartsTooltip content={<CustomBpoTooltip />} cursor={{ fill: '#f8f8f8' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-4 border-l border-gray-100 pl-6 text-left">
            <h3 className="text-[9px] font-black uppercase text-gray-400 tracking-widest text-left">Fone por Squad</h3>
            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BPO_PHONE_DATA} layout="vertical" margin={{ left: 5, right: 35 }}>
                  <CartesianGrid strokeDasharray="2 2" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 8, fontWeight: 'bold' }} width={90} />
                  <Bar dataKey="total" fill={COLORS.C1} radius={[0, 4, 4, 0]} barSize={10} label={{ position: 'right', fill: COLORS.C1, fontSize: 9, fontWeight: 'black', formatter: (v) => `${v}%` }} />
                  <RechartsTooltip content={<CustomBpoTooltip />} cursor={{ fill: '#f8f8f8' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Crises (Tabela Preta) */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8 text-left">
        <div className="p-6 border-b border-gray-50 bg-gray-900 flex justify-between items-center text-left">
          <h2 className="text-lg font-black flex items-center gap-2 text-white text-left">
            <AlertOctagon className="text-red-500" size={20} /> Cenário de Crises
          </h2>
        </div>
        <div className="overflow-x-auto text-left">
          <table className="w-full text-left">
            <thead><tr className="bg-gray-900 text-gray-500 uppercase text-[11px] font-black tracking-wider border-b border-gray-800 text-left"><th className="px-6 py-4 text-left">Nível</th><th className="px-6 py-4 text-left">Squad</th><th className="px-6 py-4 text-left">Reason</th><th className="px-6 py-4 text-right text-left">Ocorrência</th></tr></thead>
            <tbody className="divide-y divide-gray-100 text-left">
              {filteredCrises.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors text-left">
                  <td className="px-6 py-4 text-left"><div className={`w-9 h-9 rounded-xl flex items-center justify-center border font-black text-sm ${c.criticidade === 1 ? 'bg-red-100 text-red-700 border-red-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>C{c.criticidade}</div></td>
                  <td className="px-6 py-4 text-sm font-black text-gray-800 text-left">{c.squad}</td>
                  <td className="px-6 py-4 text-[12px] font-mono text-purple-700 font-bold text-left">{c.reason}</td>
                  <td className="px-6 py-4 text-right flex flex-col text-[10px] font-black text-gray-400 mt-4 uppercase text-left"><span>{c.data}</span><span className="text-purple-600 text-left">{c.hora}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mapa Calor */}
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mb-8 text-left">
        <div className="flex justify-between items-center mb-6 text-left border-b pb-4 text-left">
          <div className="flex items-center gap-2 text-left"><Flame className="text-orange-500" size={18}/><h3 className="text-sm font-black uppercase text-gray-500 tracking-widest text-left">Mapa de Calor</h3></div>
        </div>
        <div className="grid grid-cols-6 md:grid-cols-12 gap-2 text-left">
          {heatmapData.map((s) => (<button key={s.hour} onClick={() => setSelectedHour(selectedHour === s.hour ? null : s.hour)} className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${getHeatmapColor(s.count, s.hour)}`}><span className="text-[9px] font-black opacity-50 text-left">{s.hour.toString().padStart(2, '0')}h</span><span className="text-sm font-black text-left">{s.count}</span></button>))}
        </div>
      </section>

      {/* Instabilidades Revertidas */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8 text-left">
        <div className="p-6 border-b border-gray-50 bg-purple-50/30 flex items-center gap-2">
          <RefreshCcw className="text-purple-600" size={20} />
          <h2 className="text-lg font-black text-purple-800 text-left">Instabilidades Revertidas</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-start text-left">
          <div className="space-y-6 text-left">
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-inner text-left">
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest text-left">Total Revertidas</p>
              <p className="text-5xl font-black text-purple-700 leading-none text-left">40</p>
            </div>
          </div>
          <div className="flex flex-col items-center text-left">
            <div className="w-full h-[220px] relative text-left">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={REVERTED_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="count" nameKey="squad" stroke="none">
                    {REVERTED_DATA.map((e, i) => <Cell key={i} fill={COLORS.REVERTED[i % COLORS.REVERTED.length]} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none text-center">
                <p className="text-3xl font-black text-purple-800 text-center leading-none">40</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 max-w-sm text-left">
              {REVERTED_DATA.map((item, idx) => (<div key={idx} className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.REVERTED[idx % COLORS.REVERTED.length] }}></div><span className="text-[9px] font-bold text-gray-500 uppercase text-left">{item.squad} ({item.count})</span></div>))}
            </div>
          </div>
        </div>
      </section>

      {/* Lista Incidentes */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden text-left">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
          <div className="flex items-center gap-2 text-left"><AlertCircle className="text-blue-500" size={20} /><h2 className="text-lg font-black text-gray-700 text-left">Lista de Incidentes (D-1)</h2></div>
        </div>
        <div className="overflow-x-auto text-left">
          <table className="w-full text-left">
            <thead><tr className="bg-white text-gray-400 uppercase text-[10px] font-black border-b border-gray-100 tracking-widest text-left"><th className="px-6 py-4 text-left">Abertura</th><th className="px-6 py-4 text-left text-left">Sev</th><th className="px-6 py-4 text-left">Incidente</th><th className="px-6 py-4 text-left text-left">Squad</th><th className="px-6 py-4 text-left">Impacto</th><th className="px-6 py-4 text-center text-left">Status</th></tr></thead>
            <tbody className="divide-y divide-gray-50 text-left">
              {sortedIncidentes.map((item) => {
                const isOld = checkAge(item.dataAbertura);
                const isTool = item.segmento === 'OCC';
                return (
                  <tr key={item.id} className="hover:bg-purple-50/30 transition-colors text-left">
                    <td className="px-6 py-4 text-left"><div className="flex flex-col gap-1 text-[11px] text-left"><div className="flex items-center gap-1 font-black text-left"><span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 text-left">{item.dataAbertura}</span><span>{item.horaAbertura}</span></div>{isOld && <div className="flex items-center gap-1 text-[9px] font-black text-red-600 italic bg-red-50 w-fit px-1.5 py-0.5 rounded-full"><AlertTriangle size={8} /> Age {'>'} 3d</div>}</div></td>
                    <td className="px-6 py-4 text-left"><div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white ${item.criticidade === 1 ? 'bg-red-600' : item.criticidade === 2 ? 'bg-orange-500' : 'bg-indigo-400'}`}>{item.criticidade}</div></td>
                    <td className="px-6 py-4 text-sm font-black text-gray-800 leading-tight text-left">{item.nome}</td>
                    <td className="px-6 py-4 text-xs text-gray-400 font-bold italic text-left">{item.segmento}</td>
                    <td className="px-6 py-4 text-xs text-left"><span className={`px-2 py-1 rounded-lg font-black uppercase tracking-tighter ${isTool ? 'bg-gray-100 text-gray-800' : 'bg-purple-50 text-purple-700'}`}>{isTool ? 'All' : item.segmento}</span></td>
                    <td className="px-6 py-4 text-center text-left"><BadgeStatus status={item.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default App;