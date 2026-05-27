import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  ExternalLink,
  BarChart3,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Users,
  FileDown,
  PlusCircle,
  Building2,
  GripVertical,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const etapasIniciais = [
  { id: 1, titulo: "Tratativas iniciais", cor: "bg-slate-600", itens: ["Receita Federal", "Polícia Federal", "SEPM", "ISP", "SENASP", "CNJ", "ANTT", "Procon", "Queimados"] },
  { id: 2, titulo: "Aprovado pelo SEC", cor: "bg-blue-600", itens: ["São José do Vale do Rio Preto"] },
  { id: 3, titulo: "SESP/ASSJUR e saneamento", cor: "bg-violet-600", itens: ["Casimiro de Abreu", "Miracema", "Quissamã", "Arraial do Cabo", "Pinheiral", "Paty do Alferes"] },
  { id: 4, titulo: "PRODERJ/ASSJUR", cor: "bg-fuchsia-600", itens: ["Varre-Sai", "São Pedro da Aldeia", "Valença", "Tanguá", "Nilópolis", "Cabo Frio"] },
  { id: 5, titulo: "Inclusão da versão final", cor: "bg-amber-500", itens: ["Documento final em consolidação"] },
  { id: 6, titulo: "Assinatura", cor: "bg-emerald-600", itens: ["Aguardando assinatura institucional"] },
];

const assinadosIniciais = [
  { nome: "Correios", foto: "" },
  { nome: "Disque Denúncia", foto: "" },
  { nome: "Prefeitura de Maricá", foto: "" },
  { nome: "Prefeitura de Volta Redonda", foto: "" },
  { nome: "SEDEC", foto: "" },
  { nome: "Gabriel", foto: "" },
];

const mapaFrentesInicial = [
  {
    parceiro: "Disque Denúncia (MovRio)",
    logo: "DD",
    cor: "from-red-500/20 to-black/20",
    frentes: [
      { frente: "DD Mulher", objetivo: "Classificação de risco das denúncias e encaminhamento às DEAMs e Patrulha Maria da Penha.", etapa: "B - Alinhamento técnico", status: "Em alinhamento", acao: "Aguardando retorno quanto à viabilidade de fornecimento via API." },
      { frente: "Barricadas", objetivo: "Abastecimento do Escaneamento Territorial com dados oriundos de denúncias.", etapa: "B - Definição de escopo", status: "Dependência externa", acao: "Última cobrança realizada em 14/05." },
    ],
  },
  {
    parceiro: "Gabriel Tecnologia",
    logo: "GT",
    cor: "from-blue-500/20 to-indigo-500/20",
    frentes: [
      { frente: "Tracking de veículos", objetivo: "Alertas de roubo, furto e clonagem de veículos.", etapa: "D - Padronização dos dados", status: "Aguardando endpoint", acao: "Aguardando disponibilização de endpoint para consumo pelo SISP." },
      { frente: "Streaming de imagens", objetivo: "Cruzamento de imagens com BNMP e geração de alertas.", etapa: "A - Negociação estratégica", status: "Dependência estratégica", acao: "Liberação condicionada às entregas do tracking de veículos." },
    ],
  },
  {
    parceiro: "Prefeitura de Maricá",
    logo: "PM",
    cor: "from-emerald-500/20 to-cyan-500/20",
    frentes: [
      { frente: "Dados de Segurança Pública", objetivo: "Enriquecimento da base e cruzamento com BNMP.", etapa: "B - Definição de escopo", status: "Em análise", acao: "Definição dos conjuntos de dados disponíveis pelo município." },
      { frente: "Câmeras", objetivo: "Alertas de roubo, furto e mandado de prisão.", etapa: "B - Alinhamento técnico", status: "Infraestrutura pendente", acao: "Aguardando definição do fluxo de disponibilização das imagens." },
    ],
  },
];

const mapaVazio = {
  parceiro: "",
  logo: "",
  cor: "from-sky-500/20 to-violet-500/20",
  frente: "",
  objetivo: "",
  etapa: "",
  status: "Em andamento",
  acao: "",
};

const statusConfig = {
  risco: { label: "Atenção", icon: AlertTriangle, classe: "text-amber-200 bg-amber-500/15 border-amber-300/20" },
  andamento: { label: "Em andamento", icon: Clock3, classe: "text-blue-100 bg-blue-500/15 border-blue-300/20" },
  ok: { label: "Concluído", icon: CheckCircle2, classe: "text-emerald-100 bg-emerald-500/15 border-emerald-300/20" },
};

function slug(texto = "") {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export default function DashboardSispInterativo() {
  const [etapas, setEtapas] = useState(etapasIniciais);
  const [busca, setBusca] = useState("");
  const [etapaAtiva, setEtapaAtiva] = useState("todas");
  const [novoParceiro, setNovoParceiro] = useState("");
  const [etapaCadastro, setEtapaCadastro] = useState("1");
  const [assinados, setAssinados] = useState(assinadosIniciais);
  const [novoAssinado, setNovoAssinado] = useState("");
  const [fotoAssinado, setFotoAssinado] = useState("");
  const [mapaFrentes, setMapaFrentes] = useState(mapaFrentesInicial);
  const [formMapa, setFormMapa] = useState(mapaVazio);
  const [editandoMapa, setEditandoMapa] = useState(null);

  const totalItens = etapas.reduce((acc, etapa) => acc + etapa.itens.length, 0);
  const maiorEtapa = etapas.reduce((a, b) => (a.itens.length > b.itens.length ? a : b));
  const progresso = Math.round(((etapas[1].itens.length + etapas[4].itens.length + etapas[5].itens.length) / Math.max(totalItens, 1)) * 100);

  const filtradas = useMemo(() => {
    return etapas
      .filter((etapa) => etapaAtiva === "todas" || String(etapa.id) === etapaAtiva)
      .map((etapa) => ({ ...etapa, itens: etapa.itens.filter((item) => slug(item).includes(slug(busca))) }))
      .filter((etapa) => etapa.itens.length > 0);
  }, [busca, etapaAtiva, etapas]);

  function moverParceiro(nome, etapaDestino) {
    const parceiro = nome.trim();
    if (!parceiro) return;
    setEtapas((atuais) =>
      atuais.map((etapa) => {
        const itensSemParceiro = etapa.itens.filter((item) => slug(item) !== slug(parceiro));
        return String(etapa.id) === String(etapaDestino) ? { ...etapa, itens: [...itensSemParceiro, parceiro] } : { ...etapa, itens: itensSemParceiro };
      })
    );
    setEtapaAtiva(String(etapaDestino));
  }

  function cadastrarParceiro(event) {
    event.preventDefault();
    moverParceiro(novoParceiro, etapaCadastro);
    setNovoParceiro("");
  }

  function iniciarArraste(event, nome) {
    event.dataTransfer.setData("text/plain", nome);
    event.dataTransfer.effectAllowed = "move";
  }

  function permitirSoltar(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  function soltarNaEtapa(event, etapaDestino) {
    event.preventDefault();
    moverParceiro(event.dataTransfer.getData("text/plain"), etapaDestino);
  }

  function carregarFotoAssinado(event) {
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setFotoAssinado(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  }

  function cadastrarAssinado(event) {
    event.preventDefault();
    const nome = novoAssinado.trim();
    if (!nome) return;
    setAssinados((atuais) => [...atuais.filter((item) => slug(item.nome) !== slug(nome)), { nome, foto: fotoAssinado }]);
    setEtapas((atuais) => atuais.map((etapa) => ({ ...etapa, itens: etapa.itens.filter((item) => slug(item) !== slug(nome)) })));
    setNovoAssinado("");
    setFotoAssinado("");
  }

  function atualizarCampoMapa(campo, valor) {
    setFormMapa((atual) => ({ ...atual, [campo]: valor }));
  }

  function limparFormularioMapa() {
    setFormMapa(mapaVazio);
    setEditandoMapa(null);
  }

  function salvarMapaFrente(event) {
    event.preventDefault();
    const parceiro = formMapa.parceiro.trim();
    const frente = formMapa.frente.trim();
    if (!parceiro || !frente) return;
    const novaFrente = {
      frente,
      objetivo: formMapa.objetivo.trim(),
      etapa: formMapa.etapa.trim(),
      status: formMapa.status.trim() || "Em andamento",
      acao: formMapa.acao.trim(),
    };

    setMapaFrentes((atuais) => {
      let lista = atuais;
      if (editandoMapa) {
        lista = atuais
          .map((grupo) => ({ ...grupo, frentes: grupo.frentes.filter((_, idx) => !(grupo.parceiro === editandoMapa.parceiro && idx === editandoMapa.frenteIndex)) }))
          .filter((grupo) => grupo.frentes.length > 0);
      }
      const indice = lista.findIndex((grupo) => slug(grupo.parceiro) === slug(parceiro));
      if (indice >= 0) {
        return lista.map((grupo, idx) => (idx === indice ? { ...grupo, logo: formMapa.logo || grupo.logo, cor: formMapa.cor || grupo.cor, frentes: [...grupo.frentes, novaFrente] } : grupo));
      }
      return [...lista, { parceiro, logo: formMapa.logo || parceiro.slice(0, 2).toUpperCase(), cor: formMapa.cor, frentes: [novaFrente] }];
    });
    limparFormularioMapa();
  }

  function editarMapaFrente(grupo, frente, frenteIndex) {
    setFormMapa({ parceiro: grupo.parceiro, logo: grupo.logo, cor: grupo.cor, frente: frente.frente, objetivo: frente.objetivo, etapa: frente.etapa, status: frente.status, acao: frente.acao });
    setEditandoMapa({ parceiro: grupo.parceiro, frenteIndex });
  }

  return (
    <main className="min-h-screen bg-[#1800ad] text-white">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="relative mb-10 overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/10 shadow-2xl backdrop-blur">
          <img
            src="https://drive.google.com/uc?export=view&id=1zYebgtiF62LlyaGpQgLx8zA1eVdmErIX"
            alt="Banner institucional SISP"
            className="h-[320px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1800ad]/90 via-[#1800ad]/40 to-black/20" />

          <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
            <div className="max-w-4xl">
              <p className="mb-4 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 backdrop-blur">
                Sistema Integrado de Segurança Pública
              </p>

              <h1 className="text-5xl font-black tracking-tight text-white md:text-7xl">
                Dashboard Executivo SISP
              </h1>

              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/75 md:text-xl">
                Plataforma de monitoramento institucional, governança de integrações e acompanhamento estratégico das frentes operacionais do SISP.
              </p>
            </div>
          </div>
        </div>
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/80">Painel executivo • SISP</p>
            <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">Roadmap institucional</h1>
            <p className="mt-4 max-w-3xl text-lg text-white/75">Acompanhamento visual das tratativas, saneamento jurídico e avanço das integrações do SISP.</p>
          </div>
          <Button className="w-fit rounded-2xl bg-white px-5 py-6 font-semibold text-[#1800ad] hover:bg-white/90"><FileDown className="mr-2 h-5 w-5" /> Exportar relatório</Button>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card className="rounded-3xl border-white/10 bg-white/10 text-white shadow-xl backdrop-blur"><CardContent className="p-5"><Users className="mb-4 h-6 w-6 text-white/70" /><p className="text-3xl font-bold">{totalItens}</p><p className="text-sm text-white/65">entes/órgãos monitorados</p></CardContent></Card>
          <Card className="rounded-3xl border-white/10 bg-white/10 text-white shadow-xl backdrop-blur"><CardContent className="p-5"><BarChart3 className="mb-4 h-6 w-6 text-white/70" /><p className="text-3xl font-bold">{progresso}%</p><p className="text-sm text-white/65">avanço estimado</p></CardContent></Card>
          <Card className="rounded-3xl border-white/10 bg-white/10 text-white shadow-xl backdrop-blur"><CardContent className="p-5"><Clock3 className="mb-4 h-6 w-6 text-white/70" /><p className="text-3xl font-bold">{maiorEtapa.itens.length}</p><p className="text-sm text-white/65">em {maiorEtapa.titulo}</p></CardContent></Card>
          <Card className="rounded-3xl border-white/10 bg-white/10 text-white shadow-xl backdrop-blur"><CardContent className="p-5"><CheckCircle2 className="mb-4 h-6 w-6 text-white/70" /><p className="text-3xl font-bold">6</p><p className="text-sm text-white/65">fases do fluxo</p></CardContent></Card>
          <Card className="rounded-3xl border-emerald-300/10 bg-emerald-400/10 text-white shadow-xl backdrop-blur">
            <CardContent className="p-5">
              <CheckCircle2 className="mb-4 h-6 w-6 text-emerald-200" />
              <p className="text-3xl font-bold">{assinados.length}</p>
              <p className="text-sm text-white/65">parcerias assinadas</p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-7 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
          <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur md:flex-row">
            <div className="relative flex-1"><Search className="absolute left-4 top-3.5 h-5 w-5 text-white/50" /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar órgão, município ou etapa..." className="w-full rounded-2xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 outline-none placeholder:text-white/45" /></div>
            <div className="relative md:w-72"><Filter className="absolute left-4 top-3.5 h-5 w-5 text-white/50" /><select value={etapaAtiva} onChange={(e) => setEtapaAtiva(e.target.value)} className="w-full appearance-none rounded-2xl border border-white/10 bg-black/20 py-3 pl-12 pr-4 outline-none"><option value="todas">Todas as etapas</option>{etapas.map((e) => <option key={e.id} value={e.id}>{e.id} — {e.titulo}</option>)}</select></div>
          </div>
          <form onSubmit={cadastrarParceiro} className="rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/80"><Building2 className="h-4 w-4" /> Cadastro de órgão/parceiro</div>
            <div className="grid gap-3 xl:grid-cols-[1fr_150px_auto]"><input value={novoParceiro} onChange={(e) => setNovoParceiro(e.target.value)} placeholder="Nome do órgão ou município" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><select value={etapaCadastro} onChange={(e) => setEtapaCadastro(e.target.value)} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none">{etapas.map((e) => <option key={e.id} value={e.id}>Etapa {e.id}</option>)}</select><Button type="submit" className="rounded-2xl bg-emerald-300 px-5 py-6 font-bold text-slate-950 hover:bg-emerald-200"><PlusCircle className="mr-2 h-5 w-5" /> Incluir</Button></div>
          </form>
        </div>

        <div className="mb-10 overflow-hidden rounded-full bg-white/15"><motion.div initial={{ width: 0 }} animate={{ width: `${progresso}%` }} transition={{ duration: 0.9 }} className="h-4 rounded-full bg-emerald-300" /></div>

        <div className="mb-16 grid gap-5 lg:grid-cols-3">
          {filtradas.map((etapa, index) => {
            const status = index <= 1 ? statusConfig.ok : index === 2 ? statusConfig.andamento : statusConfig.risco;
            const Icon = status.icon;
            return (
              <motion.article key={etapa.id} onDragOver={permitirSoltar} onDrop={(event) => soltarNaEtapa(event, etapa.id)} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="rounded-3xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
                <div className={`mb-4 rounded-2xl ${etapa.cor} p-4 shadow-lg`}><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold uppercase text-white/75">Etapa {etapa.id}</p><h2 className="text-xl font-bold leading-tight">{etapa.titulo}</h2></div><span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${status.classe}`}><Icon className="h-3.5 w-3.5" />{status.label}</span></div></div>
                <div className="space-y-3">{etapa.itens.map((item) => <div key={item} draggable onDragStart={(event) => iniciarArraste(event, item)} className="group flex w-full cursor-grab items-center justify-between rounded-2xl bg-[#e9ffd8] px-4 py-3 text-left font-semibold text-slate-950 transition hover:scale-[1.015] hover:bg-white active:cursor-grabbing"><span className="flex items-center gap-2"><GripVertical className="h-4 w-4 text-slate-500" />{item}</span><ExternalLink className="h-4 w-4 opacity-0 transition group-hover:opacity-70" /></div>)}</div>
              </motion.article>
            );
          })}
        </div>

        <section className="mb-16">
          <div className="mb-6 flex items-center justify-between"><div><p className="text-sm uppercase tracking-[0.2em] text-white/50">Parcerias formalizadas</p><h2 className="text-4xl font-bold">Assinados</h2></div><span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100">{assinados.length} integrações formalizadas</span></div>
          <form onSubmit={cadastrarAssinado} className="mb-6 rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/80"><CheckCircle2 className="h-4 w-4" /> Cadastro de parceria assinada</div>
            <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]"><input value={novoAssinado} onChange={(e) => setNovoAssinado(e.target.value)} placeholder="Nome do órgão, município ou parceiro assinado" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><label className="flex cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10">{fotoAssinado ? "Foto selecionada" : "Adicionar foto/logo"}<input type="file" accept="image/*" onChange={carregarFotoAssinado} className="hidden" /></label><Button type="submit" className="rounded-2xl bg-emerald-300 px-5 py-6 font-bold text-slate-950 hover:bg-emerald-200"><PlusCircle className="mr-2 h-5 w-5" /> Cadastrar assinado</Button></div>
            {fotoAssinado && <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3"><img src={fotoAssinado} alt="Prévia da foto/logo" className="h-16 w-16 rounded-2xl bg-white object-contain p-2" /><div><p className="font-semibold">Prévia da imagem</p><p className="text-sm text-white/60">A imagem será exibida no card do assinado.</p></div></div>}
          </form>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">{assinados.map((parceiro, index) => <motion.div key={parceiro.nome} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="group rounded-3xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur transition hover:-translate-y-1 hover:bg-white/15"><div className="flex aspect-square items-center justify-center rounded-3xl bg-white p-6 text-center text-lg font-bold text-slate-900 shadow-inner">{parceiro.foto ? <img src={parceiro.foto} alt={parceiro.nome} className="h-full w-full object-contain" /> : parceiro.nome}</div><div className="mt-4 text-center"><h3 className="font-semibold">{parceiro.nome}</h3><p className="mt-1 text-sm text-white/60">Convênio e integração ativa</p></div></motion.div>)}</div>
        </section>

        <section className="mb-16">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"><div><p className="text-sm uppercase tracking-[0.2em] text-white/50">Monitoramento operacional</p><h2 className="text-5xl font-bold tracking-tight">Mapa de frentes</h2><p className="mt-3 max-w-3xl text-white/70">Painel executivo consolidado com as principais frentes de integração, estágio das tratativas e pendências estratégicas.</p></div><div className="flex gap-3"><div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur"><p className="text-sm text-white/60">Frentes monitoradas</p><p className="text-3xl font-bold">{mapaFrentes.reduce((acc, grupo) => acc + grupo.frentes.length, 0)}</p></div><div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur"><p className="text-sm text-white/60">Parceiros ativos</p><p className="text-3xl font-bold">{mapaFrentes.length}</p></div></div></div>

          <form onSubmit={salvarMapaFrente} className="mb-8 rounded-[2rem] border border-white/10 bg-white/10 p-5 shadow-xl backdrop-blur">
            <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between"><div><p className="text-sm uppercase tracking-[0.2em] text-white/50">Cadastro e edição</p><h3 className="text-2xl font-bold">{editandoMapa ? "Editar frente" : "Cadastrar nova frente"}</h3></div>{editandoMapa && <Button type="button" onClick={limparFormularioMapa} className="rounded-2xl bg-white/10 px-4 py-5 text-white hover:bg-white/20">Cancelar edição</Button>}</div>
            <div className="grid gap-3 md:grid-cols-3"><input value={formMapa.parceiro} onChange={(e) => atualizarCampoMapa("parceiro", e.target.value)} placeholder="Parceiro" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><input value={formMapa.logo} onChange={(e) => atualizarCampoMapa("logo", e.target.value)} placeholder="Sigla. Ex.: DD" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><select value={formMapa.cor} onChange={(e) => atualizarCampoMapa("cor", e.target.value)} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"><option value="from-sky-500/20 to-violet-500/20">Azul/Violeta</option><option value="from-red-500/20 to-black/20">Vermelho/Escuro</option><option value="from-blue-500/20 to-indigo-500/20">Azul/Índigo</option><option value="from-emerald-500/20 to-cyan-500/20">Verde/Ciano</option><option value="from-amber-500/20 to-orange-500/20">Âmbar/Laranja</option></select><input value={formMapa.frente} onChange={(e) => atualizarCampoMapa("frente", e.target.value)} placeholder="Frente" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><input value={formMapa.etapa} onChange={(e) => atualizarCampoMapa("etapa", e.target.value)} placeholder="Etapa" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><input value={formMapa.status} onChange={(e) => atualizarCampoMapa("status", e.target.value)} placeholder="Status" className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45" /><textarea value={formMapa.objetivo} onChange={(e) => atualizarCampoMapa("objetivo", e.target.value)} placeholder="Objetivo" className="min-h-24 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45 md:col-span-3" /><textarea value={formMapa.acao} onChange={(e) => atualizarCampoMapa("acao", e.target.value)} placeholder="Ação / Pendência" className="min-h-24 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none placeholder:text-white/45 md:col-span-3" /></div>
            <Button type="submit" className="mt-4 rounded-2xl bg-emerald-300 px-5 py-6 font-bold text-slate-950 hover:bg-emerald-200"><PlusCircle className="mr-2 h-5 w-5" /> {editandoMapa ? "Salvar alterações" : "Cadastrar no mapa"}</Button>
          </form>

          <div className="space-y-8">
            {mapaFrentes.map((grupo, index) => <motion.div key={grupo.parceiro} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 shadow-2xl backdrop-blur"><div className={`bg-gradient-to-r ${grupo.cor} border-b border-white/10 p-6`}><div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-center gap-5"><div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white text-3xl font-black text-[#1800ad] shadow-xl">{grupo.logo}</div><div><p className="mb-2 text-sm uppercase tracking-[0.2em] text-white/60">Parceiro estratégico</p><h3 className="text-4xl font-bold tracking-tight">{grupo.parceiro}</h3></div></div><div className="flex flex-wrap gap-3"><span className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-white/80">{grupo.frentes.length} frentes ativas</span><span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100">Monitoramento contínuo</span></div></div></div><div className="grid gap-5 p-6 lg:grid-cols-2">{grupo.frentes.map((frente, frenteIndex) => <div key={`${grupo.parceiro}-${frente.frente}-${frenteIndex}`} className="rounded-3xl border border-white/10 bg-black/20 p-5 transition hover:bg-black/30"><div className="mb-4 flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.2em] text-white/45">Frente</p><h4 className="mt-1 text-2xl font-bold leading-tight">{frente.frente}</h4></div><div className="flex flex-col items-end gap-2"><span className="rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1 text-xs font-semibold text-blue-100">{frente.status}</span><button type="button" onClick={() => editarMapaFrente(grupo, frente, frenteIndex)} className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold text-white/75 transition hover:bg-white/20">Editar</button></div></div><div className="space-y-4 text-sm leading-relaxed text-white/80"><div><p className="mb-1 text-xs uppercase tracking-[0.2em] text-white/40">Objetivo</p><p>{frente.objetivo}</p></div><div><p className="mb-1 text-xs uppercase tracking-[0.2em] text-white/40">Etapa</p><div className="inline-flex rounded-2xl border border-amber-300/20 bg-amber-400/10 px-3 py-2 font-semibold text-amber-100">{frente.etapa}</div></div><div><p className="mb-1 text-xs uppercase tracking-[0.2em] text-white/40">Ação / Pendência</p><div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/75">{frente.acao}</div></div></div></div>)}</div></motion.div>)}
          </div>
        </section>
      </section>
    </main>
  );
}
