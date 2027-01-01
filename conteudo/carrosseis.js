// Gera os carrosséis em PDF da MM Sports para o LinkedIn (documento, 1080x1350 por página, sem preços).
// Uso: NODE_PATH=$(npm root -g) node conteudo/carrosseis.js <nome> [pasta de saída]
// Saída padrão: site/social/carrosseis/<nome>.pdf e <nome>-capa.jpg
// (URL pública https://mmsports.me/social/carrosseis/<nome>.pdf depois do deploy).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NOME = process.argv[2];
const OUT = process.argv[3] || path.resolve(__dirname, '..', 'site', 'social', 'carrosseis');
const L = '/mnt/project-files/logo/novo/svg/';
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const logoNeg = 'data:image/svg+xml;base64,' + Buffer.from(fs.readFileSync(L + 'mmsports-horizontal-negativo.svg', 'utf8').replace(/<rect[^>]*fill="#0E1B3D"\/>/, '')).toString('base64');
const logoCor = uri(L + 'mmsports-horizontal-cor.svg', 'image/svg+xml');
const F = '/mnt/project-files/fotos/';
// Foto sempre inteira: contain sobre a própria foto desfocada.
const box = (f, h) => { const src = uri(F + f, 'image/jpeg'); return `<div class="ph" style="height:${h}px"><div class="b" style="background-image:url('${src}')"></div><div class="f" style="background-image:url('${src}')"></div></div>`; };

const C = { tinta: '#0E1B3D', cobalto: '#2B4BFF', creme: '#FFF6E8', laranja: '#FF6A2B', nevoa: '#DDE4FF' };
const TEMAS = {
  navy: { bg: C.tinta, fg: C.creme, acc: C.laranja, card: '#17264f', logo: logoNeg },
  creme: { bg: C.creme, fg: C.tinta, acc: C.cobalto, card: '#FFFFFF', logo: logoCor },
};

// Tipos de página: capa, texto (titulo + paragrafos), lista (titulo + itens, numeração a partir de 'inicio'),
// modelo (titulo + cards com selo), foto (foto real inteira + titulo + legenda), fim.
function pagina(p, i, total) {
  const t = TEMAS[p.tema || (p.tipo === 'capa' || p.tipo === 'fim' ? 'navy' : 'creme')];
  const conta = p.tipo === 'capa' ? '' : `<div class="conta" style="color:${t.acc}">${i + 1}/${total}</div>`;
  let corpo = '';
  if (p.tipo === 'capa') {
    corpo = `<div class="k" style="color:${t.acc}">${p.kicker}</div><h1 class="capa">${p.titulo}</h1>
      <p class="sub">${p.sub}</p><div class="seta" style="background:${t.acc}">Arraste para o lado →</div>`;
  } else if (p.tipo === 'texto') {
    corpo = `${p.kicker ? `<div class="k" style="color:${t.acc}">${p.kicker}</div>` : ''}<h2>${p.titulo}</h2>
      ${p.paragrafos.map(x => `<p class="par">${x}</p>`).join('')}`;
  } else if (p.tipo === 'lista') {
    corpo = `${p.kicker ? `<div class="k" style="color:${t.acc}">${p.kicker}</div>` : ''}<h2>${p.titulo}</h2>
      <div class="lista">${p.itens.map((x, n) => `<div class="it"><div class="n" style="background:${t.acc}">${(p.inicio || 1) + n}</div><div>${x}</div></div>`).join('')}</div>`;
  } else if (p.tipo === 'modelo') {
    corpo = `<div class="k" style="color:${t.acc}">${p.kicker}</div><h2>${p.titulo}</h2>
      <div class="cards">${p.cards.map(c => `<div class="card" style="background:${t.card}"><div class="selo" style="color:${t.acc}">${c.selo}</div><div class="ct">${c.texto}</div></div>`).join('')}</div>`;
  } else if (p.tipo === 'foto') {
    corpo = `${box(p.foto, p.altura || 560)}${p.kicker ? `<div class="k" style="color:${t.acc};margin-top:44px">${p.kicker}</div>` : '<div style="height:44px"></div>'}<h2 class="ft">${p.titulo}</h2>
      <p class="par">${p.legenda}</p>`;
  } else if (p.tipo === 'fim') {
    corpo = `<div class="k" style="color:${t.acc}">${p.kicker}</div><h1 class="fim">${p.titulo}</h1>
      <p class="sub">${p.sub}</p><div class="cta" style="border-color:${t.acc}">${p.cta}</div>`;
  }
  return `<section style="background:${t.bg};color:${t.fg}">${conta}<div class="in">${corpo}</div>
    <div class="foot"><img src="${t.logo}"><span>mmsports.me · @mmsports.me</span></div></section>`;
}

const css = `
@page{size:1080px 1350px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Figtree,sans-serif}
section{width:1080px;height:1350px;position:relative;overflow:hidden;page-break-after:always}
.in{position:absolute;top:120px;bottom:180px;left:90px;right:90px;display:flex;flex-direction:column;justify-content:center}
h1,h2,.n{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.03em}
.k{font-weight:800;font-size:28px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:26px}
h1.capa{font-size:124px;line-height:.98;font-weight:800}
h1.fim{font-size:98px;line-height:1;font-weight:800}
h1 em,h2 em{font-style:normal;color:${C.laranja}}
section[style*="FFF6E8"] h2 em{color:${C.cobalto}}
h2{font-size:88px;line-height:1;font-weight:800;margin-bottom:56px}
.sub{font-size:42px;line-height:1.35;margin-top:44px;opacity:.85;font-weight:500}
.par{font-size:44px;line-height:1.4;margin-bottom:40px;font-weight:500}
.par b{font-weight:800}
.seta{align-self:flex-start;display:inline-block;margin-top:70px;padding:22px 34px;border-radius:999px;color:${C.creme};font-weight:800;font-size:30px}
.lista{display:flex;flex-direction:column;gap:40px}
.it{display:flex;gap:30px;align-items:flex-start;font-size:41px;line-height:1.32;font-weight:600}
.it b{font-weight:800}
.n{flex:none;width:72px;height:72px;border-radius:50%;color:${C.creme};font-weight:800;font-size:32px;display:flex;align-items:center;justify-content:center;margin-top:-4px}
.cards{display:flex;flex-direction:column;gap:30px}
.card{border-radius:28px;padding:38px 42px;box-shadow:0 2px 0 rgba(14,27,61,.08)}
.selo{font-weight:800;font-size:28px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:10px}
.ct{font-size:40px;line-height:1.35;font-weight:600}
.cta{align-self:flex-start;display:inline-block;margin-top:60px;padding:26px 38px;border:4px solid;border-radius:22px;font-weight:800;font-size:36px}
.conta{position:absolute;top:56px;right:90px;font-weight:800;font-size:26px;letter-spacing:.08em}
.foot{position:absolute;left:90px;right:90px;bottom:60px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:26px}
.foot img{height:62px}
.ph{position:relative;width:100%;border-radius:28px;overflow:hidden;flex:none}
.ph .b{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(24px) brightness(.75)}
.ph .f{position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:center}
h2.ft{font-size:64px;margin-bottom:26px}
h2.ft+.par{font-size:38px;margin-bottom:0}`;

const html = paginas => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${paginas.map((p, i) => pagina(p, i, paginas.length)).join('')}</body></html>`;

const CARROSSEIS = {
  'pay-per-use-rateio-pacote': [
    { tipo: 'capa', kicker: 'Guia para síndicos e administradoras', titulo: 'Pay per use, rateio ou <em>pacote</em>?', sub: 'Como funciona cada modelo de aulas esportivas no condomínio, e quando cada um faz sentido.' },
    { tipo: 'modelo', kicker: 'Em uma frase', titulo: 'Três jeitos de levar aulas ao condomínio', cards: [
      { selo: 'Pay per use', texto: 'As famílias inscrevem os alunos e pagam direto.' },
      { selo: 'Rateio', texto: 'O condomínio paga, e as aulas ficam abertas a todos os moradores.' },
      { selo: 'Pacote', texto: 'O condomínio monta mais de uma turma, para públicos diferentes.' } ] },
    { tipo: 'texto', kicker: 'Modelo 1', titulo: 'Pay <em>per use</em>', paragrafos: [
      '<b>Quem paga:</b> cada família, pelo aluno inscrito.',
      '<b>O condomínio:</b> cede o espaço e o horário. Não entra nada na cota.',
      '<b>Funciona melhor quando</b> há muitas crianças da mesma faixa de idade e parte dos moradores não quer custo novo.' ] },
    { tipo: 'texto', kicker: 'Modelo 2', titulo: '<em>Rateio</em>', paragrafos: [
      '<b>Quem paga:</b> o condomínio, com um valor fixo na cota.',
      '<b>Quem participa:</b> todos os moradores, dentro das vagas de cada turma.',
      '<b>Funciona melhor quando</b> o condomínio quer oferecer o benefício a todos e valorizar a área de lazer.' ] },
    { tipo: 'texto', kicker: 'Modelo 3', titulo: '<em>Pacote</em> de turmas', paragrafos: [
      '<b>O que é:</b> duas ou mais turmas para públicos diferentes, como crianças no fim da tarde e 60+ pela manhã.',
      '<b>Funciona melhor</b> em condomínios grandes, com procura variada e espaço para mais de um horário.',
      'As atividades são escolhidas conforme a procura dos moradores.' ] },
    { tipo: 'lista', kicker: 'Na assembleia', titulo: 'O que precisa de <em>aprovação</em>', itens: [
      '<b>Em todos os modelos:</b> o uso do espaço, os dias e os horários das aulas.',
      '<b>No rateio e no pacote:</b> também a nova despesa, conforme a convenção do condomínio.',
      '<b>Antes da votação:</b> uma aula experimental ajuda os moradores a decidir vendo, não só lendo.' ] },
    { tipo: 'lista', kicker: 'No contrato', titulo: 'O que pedir por <em>escrito</em>', itens: [
      'Professores qualificados e com experiência na faixa de idade',
      'Turmas separadas por idade e limite de alunos por espaço',
      'Dias, horários e regras de cancelamento',
      'Aula experimental antes de começar',
      'Relatório de frequência para o síndico' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Não existe modelo certo. Existe o que combina com os <em>moradores</em>.', sub: 'A MM Sports monta a proposta conforme o perfil do condomínio, em qualquer um dos três modelos.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'regras-da-quadra': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: '7 regras para dividir a <em>quadra</em> sem briga', sub: 'O que colocar no regulamento quando o condomínio passa a ter aulas esportivas.' },
    { tipo: 'texto', kicker: 'Antes das regras', titulo: 'A briga não é pela <em>quadra</em>', paragrafos: [
      'É pela falta de combinado. Quando ninguém sabe quem usa e quando, cada morador decide por conta própria.',
      'Aula e jogo livre cabem no mesmo espaço. O que resolve é <b>regra escrita, aprovada e publicada</b>.' ] },
    { tipo: 'lista', kicker: 'Tempo', titulo: 'Quem usa e <em>quando</em>', itens: [
      '<b>Grade fixa e publicada</b> no mural e no app do condomínio, com dias e horários das aulas.',
      '<b>Jogo livre garantido:</b> horários reservados para os moradores usarem a quadra sem aula.',
      '<b>Prioridade clara:</b> no horário da aula, a turma tem preferência. Fora dele, vale a reserva.' ] },
    { tipo: 'lista', kicker: 'Segurança', titulo: 'Quantos e <em>como</em>', inicio: 4, itens: [
      '<b>Limite de alunos por espaço,</b> conforme o tamanho da quadra e a atividade.',
      '<b>Material guardado e conferido:</b> o professor confere bolas, redes e cones no fim de cada aula.' ] },
    { tipo: 'lista', kicker: 'Convivência', titulo: 'Como <em>conviver</em>', inicio: 6, itens: [
      '<b>Crianças pequenas com responsável</b> fora do horário de aula.',
      '<b>Um canal só para sugestões e problemas:</b> por escrito, para o síndico ou a administradora. O grupo de WhatsApp não é canal oficial.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Regra escrita evita a <em>discussão</em> na assembleia.', sub: 'Quando a MM Sports começa num condomínio, a proposta já leva uma sugestão de regras de uso da quadra.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'da-ideia-a-assembleia': [
    { tipo: 'capa', kicker: 'Passo a passo para síndicos', titulo: 'Da ideia à <em>assembleia</em>', sub: 'Como levar aulas esportivas ao condomínio, do primeiro pedido dos moradores até a primeira aula.' },
    { tipo: 'lista', kicker: 'Antes de tudo', titulo: '<em>Ouvir</em> e mapear', itens: [
      '<b>Ouvir os moradores:</b> uma pesquisa rápida com idades, interesses e horários livres.',
      '<b>Mapear o espaço:</b> quadra, salão de festas, área verde e os horários em que ficam vazios.',
      '<b>Pedir proposta por escrito:</b> turmas, horários, modelo de contratação e regras de uso.' ] },
    { tipo: 'lista', kicker: 'Mostrar antes de votar', titulo: 'Ver para <em>decidir</em>', inicio: 4, itens: [
      '<b>Visita técnica:</b> o professor conhece o espaço e ajusta a proposta à realidade do prédio.',
      '<b>Aula experimental aberta:</b> os moradores decidem vendo a aula, não só lendo a proposta.' ] },
    { tipo: 'lista', kicker: 'Aprovar e começar', titulo: 'Assembleia e <em>largada</em>', inicio: 6, itens: [
      '<b>Pauta clara no edital:</b> uso do espaço, dias, horários e, se houver, a nova despesa.',
      '<b>Comunicar e começar:</b> grade publicada, inscrições abertas e data da primeira aula.' ] },
    { tipo: 'texto', kicker: 'Cuidado', titulo: 'Três erros que <em>travam</em> a aprovação', paragrafos: [
      '<b>Votar em "assuntos gerais".</b> Despesa nova precisa estar na pauta do edital.',
      '<b>Levar só a ideia.</b> Sem proposta escrita, a discussão vira opinião contra opinião.',
      '<b>Esquecer quem não tem filhos.</b> Mostre turmas para adultos e 60+ e as regras do jogo livre.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Assembleia bem preparada aprova em <em>uma</em> reunião.', sub: 'A MM Sports faz a visita técnica, a proposta por escrito e a aula experimental antes da votação.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'bastidores-das-aulas': [
    { tipo: 'capa', kicker: 'Bastidores reais', titulo: 'O que acontece numa <em>aula</em> no condomínio', sub: 'Desde 2023, mais de 50 crianças por semana no Misti Morumbi. Por dentro do nosso jeito de dar aula.' },
    { tipo: 'modelo', kicker: 'Em números', titulo: 'Uma operação <em>real</em>', cards: [
      { selo: 'Desde 2023', texto: 'No mesmo condomínio, o Misti Morumbi, em São Paulo.' },
      { selo: '50+ crianças por semana', texto: 'Em turmas separadas por idade.' },
      { selo: 'Pay per use', texto: 'As famílias inscrevem os filhos. O condomínio não tem custo na cota.' } ] },
    { tipo: 'foto', foto: 'futsal-infantil/futsal-5a8-roda-de-conversa-vertical.jpg', altura: 600, kicker: 'Antes do jogo', titulo: 'Toda aula começa com uma <em>conversa</em>', legenda: 'Combinados do dia, quem ajuda quem e por que o exercício importa.' },
    { tipo: 'foto', foto: 'futebol-infantil/futebol-4a7-turma-elasticos-panoramica.jpg', altura: 480, kicker: 'Os pequenos', titulo: 'Brincar também é <em>treino</em>', legenda: 'Coordenação, equilíbrio e regras de convivência, com material pensado para a idade.' },
    { tipo: 'foto', foto: 'volei/volei-12a17-turma-quadra-aberta-horizontal.jpg', altura: 520, kicker: 'Os adolescentes', titulo: 'Técnica e <em>time</em>', legenda: 'Fundamentos, autonomia e a turma como um grupo de amigos fora da tela.' },
    { tipo: 'foto', foto: 'adultos/turma-adultos-quadra-rede-vermelha.jpg', altura: 560, kicker: 'Os adultos', titulo: 'A quadra não é só das <em>crianças</em>', legenda: 'Turmas no horário de quem trabalha. A grade segue a procura dos moradores.' },
    { tipo: 'fim', kicker: 'O que fica', titulo: 'Quadra cheia num dia <em>comum</em> de semana.', sub: 'É assim que a gente mede uma área de lazer bem usada.', cta: 'Conheça a MM Sports: mmsports.me' },
  ],
  'cada-idade': [
    { tipo: 'capa', kicker: 'Esporte em cada fase da vida', titulo: 'Cada idade precisa de uma <em>coisa</em>', sub: 'Por que turmas separadas por idade fazem toda a diferença, e o que cada uma precisa.' },
    { tipo: 'modelo', kicker: 'Crianças e adolescentes', titulo: 'Do brincar ao <em>treinar</em>', cards: [
      { selo: '4 a 6 anos', texto: 'Coordenação, equilíbrio e regras simples. Aulas curtas e muita brincadeira.' },
      { selo: '7 a 11 anos', texto: 'Fundamentos, jogo em equipe e aprender a ganhar e a perder.' },
      { selo: '12 a 17 anos', texto: 'Técnica, autonomia e pertencimento. A turma vira grupo de amigos.' } ] },
    { tipo: 'modelo', kicker: 'Adultos e 60+', titulo: 'Saúde e <em>convivência</em>', cards: [
      { selo: 'Adultos', texto: 'Funcional, pilates, ritmos e lutas, no horário depois do trabalho.' },
      { selo: '60 anos ou mais', texto: 'Força, equilíbrio e mobilidade. Menos risco de queda, mais autonomia.' },
      { selo: 'Para todos', texto: 'Professor que adapta o exercício a quem está na turma.' } ] },
    { tipo: 'lista', kicker: 'Para o síndico', titulo: 'Como montar a <em>grade</em>', itens: [
      '<b>Separar por idade,</b> com limite de alunos por espaço.',
      '<b>Horário que cabe na rotina:</b> crianças depois da escola, 60+ pela manhã, adultos à noite.',
      '<b>Variar as atividades</b> conforme a procura: esportes, danças, lutas, ginástica.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Turma misturada <em>afasta</em>. Turma certa fideliza.', sub: 'A MM Sports monta a grade do condomínio por faixa de idade, conforme o perfil dos moradores.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'ferias-no-condominio': [
    { tipo: 'capa', kicker: 'Guia para síndicos', titulo: 'Férias de verão no <em>condomínio</em>', sub: 'Como planejar dezembro e janeiro com as crianças em casa e as áreas comuns cheias.' },
    { tipo: 'texto', kicker: 'O cenário', titulo: 'Dezembro chega <em>rápido</em>', paragrafos: [
      'Escola fechada, crianças em casa o dia todo e quadra, piscina e playground lotados ao mesmo tempo.',
      'Sem planejamento, sobram <b>reclamação de barulho, disputa por espaço e risco</b> de acidente.' ] },
    { tipo: 'lista', kicker: 'Planejar em novembro', titulo: 'O que fazer <em>agora</em>', itens: [
      '<b>Levantar</b> quantas crianças ficam no condomínio e em quais idades.',
      '<b>Definir</b> espaços e horários para atividades orientadas.',
      '<b>Revisar</b> as regras de uso da quadra e da piscina para o período.',
      '<b>Comunicar cedo,</b> antes de as famílias fecharem a programação das férias.' ] },
    { tipo: 'lista', kicker: 'Ideias que funcionam', titulo: 'Atividades para o <em>verão</em>', itens: [
      'Circuito esportivo pela manhã, antes do sol forte',
      'Gincana e torneio entre blocos ou torres',
      'Dança e ritmos em área coberta nos dias de calor',
      'Aula aberta para pais e filhos no fim de semana' ] },
    { tipo: 'lista', kicker: 'Segurança', titulo: 'O que não pode <em>faltar</em>', itens: [
      'Professor responsável e limite de crianças por atividade',
      'Hidratação, protetor solar e pausas na sombra',
      'Autorização dos responsáveis para cada criança' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Férias organizadas viram <em>lembrança</em> boa.', sub: 'A MM Sports monta atividades orientadas conforme o perfil e o espaço de cada condomínio.', cta: 'Conheça a MM Sports: mmsports.me' },
  ],
  'orcamento-2027': [
    { tipo: 'capa', kicker: 'Fim de ano no condomínio', titulo: 'A área de lazer no <em>orçamento</em> de 2027', sub: 'Novembro e dezembro são meses de previsão orçamentária e assembleia. Como incluir aulas esportivas sem susto na cota.' },
    { tipo: 'texto', kicker: 'Por que agora', titulo: 'O que fica fora agora <em>espera</em> um ano', paragrafos: [
      'É no fim do ano que o condomínio define as despesas e as prioridades do ano seguinte.',
      'Se os moradores já pedem aulas para as crianças, para os adultos ou para o 60+, <b>este é o momento de levar a pauta</b>.' ] },
    { tipo: 'modelo', kicker: 'Três caminhos', titulo: 'Nem sempre entra na <em>cota</em>', cards: [
      { selo: 'Pay per use', texto: 'As famílias inscrevem os alunos e pagam direto. O condomínio cede o espaço e não tem despesa nova.' },
      { selo: 'Rateio', texto: 'Um valor fixo previsto no orçamento, com aulas abertas a todos os moradores.' },
      { selo: 'Pacote', texto: 'Mais de uma turma, para públicos diferentes, também prevista no orçamento.' } ] },
    { tipo: 'lista', kicker: 'Para a assembleia', titulo: 'O que levar por <em>escrito</em>', itens: [
      '<b>Pesquisa rápida</b> com idades, interesses e horários livres dos moradores.',
      '<b>Proposta</b> com turmas, dias, horários e modelo de contratação.',
      '<b>Regras de uso</b> da quadra para o horário de aula e o jogo livre.',
      '<b>Data da aula experimental,</b> para os moradores verem antes de decidir.' ] },
    { tipo: 'texto', kicker: 'Cuidado', titulo: 'Três erros de <em>fim de ano</em>', paragrafos: [
      '<b>Votar despesa nova em "assuntos gerais".</b> Ela precisa estar no edital.',
      '<b>Prever valor sem proposta.</b> Sem turmas e horários definidos, a conta não fecha.',
      '<b>Deixar para março.</b> As famílias planejam o ano em dezembro e janeiro.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Quem planeja em novembro começa o ano com a <em>quadra</em> cheia.', sub: 'A MM Sports prepara a proposta por escrito para o conselho, no modelo que fizer sentido para o condomínio.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'novembro-azul': [
    { tipo: 'capa', kicker: 'Novembro Azul', titulo: 'Cuidar da saúde também é ir para a <em>quadra</em>', sub: 'O mês da saúde do homem é um bom lembrete: atividade física regular faz parte do cuidado, junto com o check-up.' },
    { tipo: 'texto', kicker: 'A referência', titulo: 'Quanto um adulto <em>precisa</em>', paragrafos: [
      'A OMS recomenda <b>150 a 300 minutos por semana</b> de atividade física moderada para adultos, com exercícios de força.',
      'Na prática, muitos não chegam lá. Falta tempo, sobra trânsito e a academia fica longe de casa.' ] },
    { tipo: 'lista', kicker: 'No condomínio', titulo: 'Por que <em>funciona</em>', itens: [
      '<b>Sem trânsito:</b> a aula fica a um elevador de distância.',
      '<b>No horário de quem trabalha:</b> turmas no começo da manhã ou à noite.',
      '<b>Turma de vizinhos:</b> o grupo sente a falta de quem não vai, e isso ajuda a manter a rotina.',
      '<b>Atividade variada:</b> dá para escolher o que combina com cada um.' ] },
    { tipo: 'modelo', kicker: 'Opções para adultos', titulo: 'Não é só <em>futebol</em>', cards: [
      { selo: 'Funcional', texto: 'Força e condicionamento com pouco material, em qualquer espaço.' },
      { selo: 'Lutas e ritmos', texto: 'Gasto de energia, coordenação e diversão.' },
      { selo: 'Esportes coletivos', texto: 'Futsal, vôlei e basquete com turma de vizinhos.' } ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'A quadra não é só das <em>crianças</em>.', sub: 'A MM Sports monta turmas de adultos no horário de quem trabalha, conforme a procura dos moradores.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'dia-do-sindico': [
    { tipo: 'capa', kicker: '30 de novembro, Dia do Síndico', titulo: 'Área de lazer que dá menos <em>trabalho</em>', sub: '5 combinados que tiram do síndico o dia a dia das atividades esportivas do condomínio.' },
    { tipo: 'texto', kicker: 'Uma homenagem', titulo: 'Quem cuida do <em>condomínio</em>', paragrafos: [
      'O síndico resolve vazamento, cobrança e barulho, e ainda ouve o pedido de aula para as crianças.',
      'Neste Dia do Síndico, a nossa homenagem vem em forma de <b>lista prática</b>.' ] },
    { tipo: 'lista', kicker: 'Gestão', titulo: 'Menos coisa na sua <em>mão</em>', itens: [
      '<b>Um responsável pelas aulas:</b> horários, professores e material ficam com quem dá a aula.',
      '<b>Grade publicada:</b> no mural e no app, para ninguém perguntar ao síndico qual é o horário.',
      '<b>Inscrição direta com as famílias:</b> no pay per use, o condomínio não cobra nem controla pagamento.' ] },
    { tipo: 'lista', kicker: 'Acompanhamento', titulo: 'Informação sem <em>esforço</em>', inicio: 4, itens: [
      '<b>Frequência por escrito:</b> o síndico sabe quantos moradores usam as aulas sem precisar contar.',
      '<b>Um canal só para sugestões:</b> por escrito, fora do grupo de WhatsApp.' ] },
    { tipo: 'fim', kicker: 'Feliz Dia do Síndico', titulo: 'Obrigado a quem cuida do <em>condomínio</em> todos os dias.', sub: 'A MM Sports cuida das aulas para o síndico cuidar do resto.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'aulas-no-calor': [
    { tipo: 'capa', kicker: 'Verão em São Paulo', titulo: 'Aula no <em>calor</em>, sem risco', sub: 'Como ajustar horários e cuidados quando a quadra esquenta.' },
    { tipo: 'lista', kicker: 'Horário', titulo: 'Fugir do sol <em>forte</em>', itens: [
      '<b>Evitar a quadra descoberta</b> entre 10h e 16h nos dias mais quentes.',
      '<b>Preferir</b> o começo da manhã e o fim da tarde.',
      '<b>Ter um plano B</b> em área coberta: salão, garagem livre ou espaço com sombra.' ] },
    { tipo: 'lista', kicker: 'Durante a aula', titulo: 'Cuidados que não <em>faltam</em>', itens: [
      '<b>Água</b> antes, durante e depois, com pausas programadas.',
      '<b>Intensidade ajustada:</b> em dia quente, o treino fica mais leve.',
      '<b>Boné, roupa leve e protetor solar.</b>' ] },
    { tipo: 'texto', kicker: 'Sinais de alerta', titulo: 'Hora de <em>parar</em>', paragrafos: [
      'Tontura, dor de cabeça, enjoo ou pele muito vermelha: o aluno para, vai para a sombra, se hidrata e o responsável é avisado.',
      '<b>Crianças pequenas e 60+</b> sentem mais o calor e pedem atenção redobrada.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'No verão, a aula <em>muda</em>. Não para.', sub: 'Os professores da MM Sports ajustam horários, intensidade e pausas conforme o clima e a idade da turma.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'balanco-do-ano': [
    { tipo: 'capa', kicker: 'Balanço de fim de ano', titulo: 'Sua área de lazer <em>funcionou</em> em 2026?', sub: '5 sinais para avaliar antes de planejar o próximo ano.' },
    { tipo: 'lista', kicker: 'Uso', titulo: 'A quadra foi <em>usada</em>?', itens: [
      '<b>Ocupação:</b> os espaços ficam cheios nos horários de aula e de jogo livre?',
      '<b>Frequência:</b> os alunos voltam toda semana ou somem depois do primeiro mês?',
      '<b>Variedade:</b> há turmas para mais de uma idade, ou só para um grupo?' ] },
    { tipo: 'lista', kicker: 'Convivência', titulo: 'O clima <em>melhorou</em>?', inicio: 4, itens: [
      '<b>Reclamações:</b> diminuíram as queixas de barulho e de disputa por espaço?',
      '<b>Procura:</b> os moradores pedem mais turmas, horários ou atividades?' ] },
    { tipo: 'texto', kicker: 'Como medir', titulo: 'Sem planilha <em>complicada</em>', paragrafos: [
      'Lista de presença das aulas, registro das reclamações do ano e uma pesquisa curta com as famílias.',
      'Com isso em mãos, a conversa sobre 2027 vira <b>dado, não opinião</b>.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'O que não se mede não <em>melhora</em>.', sub: 'A MM Sports ajuda o condomínio a montar a grade de 2027 a partir do que funcionou neste ano.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'festival-de-fim-de-ano': [
    { tipo: 'capa', kicker: 'Dezembro no condomínio', titulo: 'Festival esportivo de <em>fim de ano</em>', sub: 'Um guia para o síndico transformar a confraternização em uma manhã de esporte para todas as idades.' },
    { tipo: 'texto', kicker: 'A ideia', titulo: 'Mais que uma <em>festa</em>', paragrafos: [
      'Em vez de só um encontro no salão, uma manhã com <b>atividades para crianças, adultos e 60+</b>, na quadra e nas áreas comuns.',
      'Os moradores se conhecem, as famílias participam juntas e a área de lazer mostra o que pode ser no ano seguinte.' ] },
    { tipo: 'lista', kicker: 'Planejamento', titulo: 'Como <em>organizar</em>', itens: [
      '<b>Data e horário:</b> manhã de sábado ou domingo, antes do sol forte.',
      '<b>Atividades por idade:</b> circuito para os pequenos, jogos em equipe para os maiores, caminhada e alongamento para o 60+.',
      '<b>Inscrição simples:</b> lista na portaria ou no app, com nome e idade.',
      '<b>Comunicação:</b> aviso com duas semanas de antecedência.' ] },
    { tipo: 'lista', kicker: 'Segurança e convivência', titulo: 'O que não pode <em>faltar</em>', itens: [
      'Professor responsável por cada atividade',
      'Água, sombra e pausas',
      'Horário de término respeitando o regimento interno',
      'Medalha ou lembrança para todos, sem ranking entre crianças' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Uma manhã de esporte vale mais que um <em>discurso</em> na assembleia.', sub: 'A MM Sports organiza festivais esportivos conforme o espaço e o perfil de cada condomínio.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'calendario-2027': [
    { tipo: 'capa', kicker: 'Planejamento', titulo: 'O ano da área de lazer, <em>mês a mês</em>', sub: 'Um calendário simples para o síndico planejar 2027 sem correria.' },
    { tipo: 'modelo', kicker: 'Primeiro semestre', titulo: 'De janeiro a <em>junho</em>', cards: [
      { selo: 'Janeiro', texto: 'Férias: atividades pela manhã e inscrições abertas para as turmas do ano.' },
      { selo: 'Fevereiro e março', texto: 'Volta às aulas: turmas novas começam junto com a rotina da escola.' },
      { selo: 'Abril a junho', texto: 'Ritmo de treino e primeira pesquisa rápida de satisfação com as famílias.' } ] },
    { tipo: 'modelo', kicker: 'Segundo semestre', titulo: 'De julho a <em>dezembro</em>', cards: [
      { selo: 'Julho', texto: 'Férias de inverno: atividades em área coberta e horários mais tarde.' },
      { selo: 'Agosto a outubro', texto: 'Ajuste da grade: abrir turmas novas onde há procura.' },
      { selo: 'Novembro e dezembro', texto: 'Balanço do ano, orçamento do ano seguinte e festival de encerramento.' } ] },
    { tipo: 'lista', kicker: 'Para o síndico', titulo: 'Três datas para <em>anotar</em>', itens: [
      '<b>Dezembro:</b> publicar a grade e abrir as inscrições de 2027.',
      '<b>Junho:</b> ouvir as famílias e ajustar o segundo semestre.',
      '<b>Novembro:</b> levar o balanço e a proposta do ano seguinte para a assembleia.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Área de lazer com <em>calendário</em> não depende de improviso.', sub: 'A MM Sports monta o plano anual de atividades junto com o síndico.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'turma-60-mais': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'Por que todo condomínio deveria ter uma turma <em>60+</em>', sub: 'O morador que mais usa as áreas comuns durante o dia costuma ser o que tem menos atividade pensada para ele.' },
    { tipo: 'texto', kicker: 'O cenário', titulo: 'Quem está em casa às <em>9h</em>', paragrafos: [
      'Durante a semana, de manhã, a quadra e o salão costumam ficar vazios. É justamente o horário de quem já se aposentou.',
      'Uma turma 60+ ocupa o espaço no horário ocioso e <b>não disputa com as aulas das crianças</b>.' ] },
    { tipo: 'modelo', kicker: 'O que a aula trabalha', titulo: 'Mais <em>autonomia</em> no dia a dia', cards: [
      { selo: 'Força', texto: 'Subir escada, carregar sacola e levantar da cadeira com mais facilidade.' },
      { selo: 'Equilíbrio', texto: 'Mais segurança para andar e menos risco de queda.' },
      { selo: 'Convivência', texto: 'Uma turma de vizinhos que se encontra toda semana.' } ] },
    { tipo: 'lista', kicker: 'Como montar', titulo: 'O que dá <em>certo</em>', itens: [
      '<b>Horário de manhã,</b> com espaço coberto.',
      '<b>Atividades variadas:</b> ginástica, alongamento, dança, vôlei adaptado.',
      '<b>Professor que adapta</b> o exercício a cada aluno, sem comparação entre a turma.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Quadra vazia de manhã é turma <em>60+</em> esperando para começar.', sub: 'A MM Sports monta turmas 60+ conforme o espaço e o interesse dos moradores.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'aula-sem-barulho': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Aula no condomínio sem <em>reclamação</em> de barulho', sub: 'Como evitar que a atividade esportiva vire assunto de assembleia pelo motivo errado.' },
    { tipo: 'texto', kicker: 'O ponto de partida', titulo: 'Barulho é questão de <em>combinado</em>', paragrafos: [
      'Toda atividade faz algum barulho. O conflito aparece quando ele chega em <b>hora inesperada</b> ou sem aviso.',
      'Horário claro, local certo e comunicação prévia resolvem a maior parte dos casos.' ] },
    { tipo: 'lista', kicker: 'Horário e local', titulo: 'Onde e <em>quando</em>', itens: [
      '<b>Respeitar o regimento interno</b> e o horário de silêncio do condomínio.',
      '<b>Atividades com música</b> (ritmos, dança, funcional) em salão fechado ou longe das janelas.',
      '<b>Jogos com bola</b> na quadra, com tela de proteção em bom estado.' ] },
    { tipo: 'lista', kicker: 'Durante a aula', titulo: 'Cuidados do <em>professor</em>', inicio: 4, itens: [
      '<b>Volume da música</b> combinado com o síndico antes da primeira aula.',
      '<b>Apito e gritos</b> só quando necessário.',
      '<b>Fim da aula no horário,</b> com a quadra liberada e o material guardado.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Aula bem combinada não vira <em>reclamação</em>.', sub: 'A MM Sports define com o síndico os horários, os locais e as regras de cada atividade antes de começar.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'turma-de-adultos': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'A turma que falta no condomínio: <em>adultos</em>', sub: 'Quem leva o filho para a aula também precisa de um horário para se mexer.' },
    { tipo: 'texto', kicker: 'O ponto de partida', titulo: 'O adulto fica na <em>beira</em> da quadra', paragrafos: [
      'Na maioria dos condomínios, a grade de aulas pensa nas crianças. Os pais <b>esperam do lado de fora</b>, olhando o celular.',
      'A OMS recomenda de <b>150 a 300 minutos</b> de atividade física por semana para adultos. O que falta quase nunca é vontade: é horário e lugar perto de casa.' ] },
    { tipo: 'modelo', kicker: 'Opções que funcionam', titulo: 'Três formatos para <em>adultos</em>', cards: [
      { selo: 'Antes do trabalho', texto: 'Funcional, pilates ou alongamento logo cedo, com turma pequena.' },
      { selo: 'Depois do expediente', texto: 'Lutas, ritmos ou vôlei, quando o dia já terminou.' },
      { selo: 'Fim de semana', texto: 'Futsal, vôlei ou basquete com professor, regra e rodízio de times.' } ] },
    { tipo: 'lista', kicker: 'Na prática', titulo: 'O que faz a turma <em>durar</em>', itens: [
      '<b>Horário fixo</b> pensado para quem trabalha.',
      '<b>Aula adaptada</b> para quem está parado há anos.',
      '<b>Turma de vizinhos:</b> quem falta faz falta, e isso traz de volta.',
      '<b>Variedade</b> conforme o interesse dos moradores.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Condomínio com aula para os pais é condomínio com <em>família</em> em movimento.', sub: 'A MM Sports monta a grade conforme a procura dos moradores, de crianças a adultos e 60+.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'inscricoes-2027': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Fevereiro começa em <em>dezembro</em>', sub: 'Como abrir as inscrições das turmas de 2027 sem correria na volta às aulas.' },
    { tipo: 'texto', kicker: 'Por que agora', titulo: 'Quem decide em dezembro, <em>começa</em> em fevereiro', paragrafos: [
      'Em fevereiro, as famílias voltam com a agenda cheia: escola, curso, transporte. Quem já tem a aula do condomínio na rotina <b>não precisa escolher depois</b>.',
      'Abrir as inscrições antes das férias dá tempo para montar as turmas certas.' ] },
    { tipo: 'lista', kicker: 'Passo a passo', titulo: 'Como abrir as <em>inscrições</em>', itens: [
      '<b>Pesquisa rápida</b> com os moradores: idades, atividades e horários preferidos.',
      '<b>Grade publicada</b> no grupo e no mural ainda em dezembro.',
      '<b>Inscrição simples,</b> direto com quem dá a aula, sem passar pela administração.',
      '<b>Data de início</b> combinada para a primeira semana de fevereiro.' ] },
    { tipo: 'lista', kicker: 'Para não errar', titulo: 'Três <em>cuidados</em>', inicio: 5, itens: [
      '<b>Não deixar para o fim de janeiro:</b> muitas famílias ainda estão viajando.',
      '<b>Turmas por idade</b> desde o início, sem misturar faixas.',
      '<b>Aula experimental</b> na primeira semana para quem ainda está em dúvida.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Turma planejada em dezembro começa <em>cheia</em> em fevereiro.', sub: 'A MM Sports cuida da pesquisa, da grade e das inscrições com as famílias.', cta: 'Fale com a gente: mmsports.me' },
  ],

  'quadra-pronta-2027': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Quadra pronta para <em>2027</em>', sub: 'O que revisar nas férias para as aulas voltarem em fevereiro sem imprevisto.' },
    { tipo: 'texto', kicker: 'Por que agora', titulo: 'Férias são a <em>janela</em> da manutenção', paragrafos: [
      'Com menos gente usando a quadra, dezembro e janeiro são o melhor momento para consertar o que ficou pendente.',
      'Fevereiro chega com turmas cheias. <b>Quadra interditada na volta às aulas</b> é reclamação na certa.' ] },
    { tipo: 'lista', kicker: 'Checklist', titulo: 'O que <em>revisar</em>', itens: [
      '<b>Piso:</b> buracos, rachaduras e pintura das linhas.',
      '<b>Tela e alambrado:</b> furos e pontos soltos.',
      '<b>Traves, tabelas e redes:</b> fixação firme e sem ferrugem.',
      '<b>Iluminação</b> para as turmas do fim da tarde e da noite.' ] },
    { tipo: 'lista', kicker: 'Além da quadra', titulo: 'Não esqueça <em>disto</em>', inicio: 5, itens: [
      '<b>Bebedouro</b> funcionando e limpo.',
      '<b>Área de sombra</b> para pais e alunos esperando.',
      '<b>Local para guardar o material</b> das aulas, com chave.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Quadra revisada em janeiro é aula <em>sem pausa</em> em fevereiro.', sub: 'A MM Sports confere o espaço com o síndico antes do início de cada turma.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'ferias-guia-dos-pais': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'Criança de férias no condomínio: guia para os <em>pais</em>', sub: 'Como manter o movimento sem transformar as férias em agenda lotada.' },
    { tipo: 'texto', kicker: 'O ponto de partida', titulo: 'Férias não são <em>pausa</em> do corpo', paragrafos: [
      'A OMS recomenda <b>60 minutos de atividade física por dia</b> para quem tem de 5 a 17 anos.',
      'Nas férias, sem a rotina da escola, o tempo livre costuma virar tela. Um pouco de combinado muda isso.' ] },
    { tipo: 'lista', kicker: 'No dia a dia', titulo: 'Cinco ideias <em>simples</em>', itens: [
      '<b>Um compromisso fixo</b> por semana, com dia e hora.',
      '<b>Manhã ao ar livre,</b> antes do sol forte.',
      '<b>Jogo com os vizinhos</b> na quadra do condomínio.',
      '<b>Uma atividade nova:</b> dança, luta, ginástica.',
      '<b>Brincar junto:</b> criança imita o que vê em casa.' ] },
    { tipo: 'lista', kicker: 'Com segurança', titulo: 'Três <em>cuidados</em>', inicio: 6, itens: [
      '<b>Água sempre por perto</b> e pausas na sombra.',
      '<b>Protetor solar</b> e boné nas atividades ao ar livre.',
      '<b>Crianças pequenas</b> sempre com um adulto responsável.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Criança que se mexe nas férias volta em fevereiro <em>pronta</em>.', sub: 'A MM Sports leva aulas esportivas para condomínios de São Paulo, para todas as idades.', cta: 'Saiba mais: mmsports.me' },
  ],
  'metas-2027': [
    { tipo: 'capa', kicker: 'Planejamento', titulo: 'Cinco metas para a área de lazer em <em>2027</em>', sub: 'Para o síndico e o conselho começarem o ano com um plano simples.' },
    { tipo: 'lista', kicker: 'As metas', titulo: 'O que buscar no <em>ano novo</em>', itens: [
      '<b>Quadra ocupada</b> em dias comuns de semana, não só no fim de semana.',
      '<b>Uma turma para cada idade:</b> crianças, adolescentes, adultos e 60+.',
      '<b>Regras escritas</b> e publicadas para o uso dos espaços.',
      '<b>Menos reclamações</b> de barulho e de disputa por horário.',
      '<b>Moradores ouvidos:</b> uma pesquisa de interesse por semestre.' ] },
    { tipo: 'modelo', kicker: 'Como medir', titulo: 'Sem planilha <em>complicada</em>', cards: [
      { selo: 'Ocupação', texto: 'Quantos horários da quadra têm atividade organizada por semana.' },
      { selo: 'Participação', texto: 'Quantos moradores frequentam alguma turma.' },
      { selo: 'Satisfação', texto: 'O que chega pelo canal de sugestões, e o que foi resolvido.' } ] },
    { tipo: 'texto', kicker: 'Primeiro passo', titulo: 'Comece pela <em>pesquisa</em>', paragrafos: [
      'Antes de definir turmas, pergunte aos moradores: <b>idades, atividades e horários</b> preferidos.',
      'Com as respostas na mão, a grade quase se monta sozinha, e a assembleia vota com mais segurança.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Área de lazer com meta vira área de lazer com <em>gente</em>.', sub: 'A MM Sports ajuda o síndico da pesquisa com os moradores até a primeira aula.', cta: 'Fale com a gente: mmsports.me' },
  ],

  'colonia-de-ferias': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Colônia de férias no <em>condomínio</em>', sub: 'Como organizar janeiro para as crianças sem sobrecarregar o síndico.' },
    { tipo: 'texto', kicker: 'Por que funciona', titulo: 'Janeiro com a quadra <em>cheia</em>', paragrafos: [
      'Em janeiro, muitas crianças ficam no condomínio enquanto os pais trabalham. Sem programação, a área de lazer vira disputa por espaço.',
      'Uma colônia com <b>horário, turmas por idade e professor responsável</b> organiza o mês e dá tranquilidade às famílias.' ] },
    { tipo: 'lista', kicker: 'Como montar', titulo: 'Passo a <em>passo</em>', itens: [
      '<b>Pesquisa rápida</b> com as famílias: idades e semanas de interesse.',
      '<b>Manhãs ao ar livre,</b> antes do sol forte; tarde em espaço coberto.',
      '<b>Turmas por idade,</b> com atividades variadas: jogos, circuitos, dança, lutas.',
      '<b>Inscrição direta</b> com quem organiza, sem passar pela administração.' ] },
    { tipo: 'lista', kicker: 'Não pode faltar', titulo: 'Segurança <em>primeiro</em>', inicio: 5, itens: [
      '<b>Água e pausas na sombra</b> a cada atividade.',
      '<b>Autorização dos pais</b> e contato de emergência de cada criança.',
      '<b>Professor responsável</b> do começo ao fim, sem criança sozinha.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Férias organizadas viram <em>lembrança boa</em>, não reclamação.', sub: 'A MM Sports organiza atividades esportivas para todas as idades em condomínios de São Paulo.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'janeiro-branco': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'Janeiro Branco: <em>mexer o corpo</em> também cuida da cabeça', sub: 'O mês da saúde mental e o papel da atividade física no dia a dia.' },
    { tipo: 'texto', kicker: 'A campanha', titulo: 'Começar o ano <em>cuidando</em> da mente', paragrafos: [
      'O Janeiro Branco é a campanha brasileira que convida a falar de <b>saúde mental</b> no início do ano.',
      'A atividade física regular está entre os hábitos que ajudam a lidar melhor com o estresse e a melhorar o sono e o humor.' ] },
    { tipo: 'modelo', kicker: 'Em cada fase', titulo: 'O que o esporte <em>traz</em>', cards: [
      { selo: 'Crianças', texto: 'Menos tela, mais convivência e confiança para errar e tentar de novo.' },
      { selo: 'Adultos', texto: 'Uma pausa na rotina e um horário que é só seu, perto de casa.' },
      { selo: '60+', texto: 'Turma, conversa e vínculo com os vizinhos, além do corpo ativo.' } ] },
    { tipo: 'lista', kicker: 'No condomínio', titulo: 'Por que perto de casa <em>ajuda</em>', itens: [
      '<b>Sem trânsito:</b> menos desculpa para faltar.',
      '<b>Turma de vizinhos:</b> quem falta faz falta.',
      '<b>Horário fixo</b> que vira parte da semana.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Cuidar da cabeça também passa pela <em>quadra</em>.', sub: 'A atividade física não substitui acompanhamento profissional, mas é uma grande aliada.', cta: 'Saiba mais: mmsports.me' },
  ],
  'antes-de-contratar': [
    { tipo: 'capa', kicker: 'Guia para síndicos', titulo: 'Cinco perguntas antes de contratar <em>aulas</em> para o condomínio', sub: 'Para escolher um parceiro que resolve, e não um que traz mais trabalho.' },
    { tipo: 'lista', kicker: 'As perguntas', titulo: 'O que <em>perguntar</em>', itens: [
      '<b>Quem são os professores</b> e qual a experiência deles com cada idade?',
      '<b>Quem cuida de horários, material e lista de presença?</b>',
      '<b>Como as turmas são divididas</b> por idade e por atividade?',
      '<b>Como é a comunicação</b> com as famílias e com o síndico?',
      '<b>Tem aula experimental</b> antes da decisão da assembleia?' ] },
    { tipo: 'texto', kicker: 'Sinal de alerta', titulo: 'Quando <em>desconfiar</em>', paragrafos: [
      'Proposta sem nada por escrito, grade igual para todas as idades ou parceiro que devolve tarefas para a administração.',
      'Aula boa começa <b>antes da primeira aula</b>: com plano, regras e responsável definidos.' ] },
    { tipo: 'lista', kicker: 'Para a assembleia', titulo: 'O que levar <em>por escrito</em>', inicio: 6, itens: [
      '<b>Turmas, dias e horários</b> propostos.',
      '<b>Regras de uso</b> dos espaços durante as aulas.',
      '<b>Data da aula experimental</b> para os moradores conhecerem.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Parceiro certo tira trabalho do <em>síndico</em>.', sub: 'A MM Sports cuida de professores, horários, material e comunicação com as famílias.', cta: 'Fale com a gente: mmsports.me' },
  ],

  'calor-na-quadra': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Verão em São Paulo: aula na quadra <em>sem risco</em> no calor', sub: 'Cuidados simples para manter as atividades em janeiro e fevereiro.' },
    { tipo: 'texto', kicker: 'Por que importa', titulo: 'O calor muda a <em>aula</em>', paragrafos: [
      'Nos dias mais quentes, crianças e pessoas com 60 anos ou mais sentem o calor antes e com mais força.',
      'Isso não significa parar. Significa <b>ajustar horário, ritmo e pausas</b> para a aula continuar segura.' ] },
    { tipo: 'lista', kicker: 'Na prática', titulo: 'Cinco <em>cuidados</em>', itens: [
      '<b>Horário certo:</b> aulas ao ar livre cedo ou no fim da tarde, longe do sol do meio-dia.',
      '<b>Água sempre por perto</b> e pausa para beber a cada atividade.',
      '<b>Sombra ou espaço coberto</b> como plano B nos dias mais quentes.',
      '<b>Ritmo adaptado:</b> menos intensidade, mais pausas, mesma diversão.',
      '<b>Roupa leve, boné e protetor solar</b> combinados com as famílias.' ] },
    { tipo: 'lista', kicker: 'Atenção', titulo: 'Sinais para <em>parar</em>', inicio: 6, itens: [
      '<b>Tontura, dor de cabeça ou enjoo</b> durante a atividade.',
      '<b>Pele muito vermelha</b> e cansaço fora do normal.',
      '<b>Na dúvida, sombra, água e descanso,</b> e aviso à família.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'No verão, a aula continua. O que muda é o <em>cuidado</em>.', sub: 'A MM Sports adapta as atividades ao clima em condomínios de São Paulo.', cta: 'Saiba mais: mmsports.me' },
  ],
  'aprovar-na-assembleia': [
    { tipo: 'capa', kicker: 'Guia para síndicos', titulo: 'Como levar aulas esportivas para a <em>assembleia</em>', sub: 'Um roteiro para apresentar a ideia com clareza e sem desgaste.' },
    { tipo: 'texto', kicker: 'O ponto de partida', titulo: 'Assembleia vota em <em>plano</em>', paragrafos: [
      'Proposta vaga gera debate longo e decisão adiada. Proposta com dados e regras claras costuma andar.',
      'O segredo é chegar com <b>a voz dos moradores</b> e com as respostas para as dúvidas mais comuns.' ] },
    { tipo: 'lista', kicker: 'Antes da assembleia', titulo: 'Roteiro em <em>quatro passos</em>', itens: [
      '<b>Pesquisa de interesse:</b> idades, atividades e horários preferidos.',
      '<b>Grade proposta:</b> turmas por idade, dias, horários e espaços.',
      '<b>Regras de uso:</b> barulho, reserva dos espaços e segurança.',
      '<b>Aula experimental</b> marcada para quem quiser conhecer.' ] },
    { tipo: 'modelo', kicker: 'Dúvidas comuns', titulo: 'O que vão <em>perguntar</em>', cards: [
      { selo: 'Barulho', texto: 'Horários e locais combinados antes, com regras escritas.' },
      { selo: 'Responsável', texto: 'Quem cuida de professor, material e lista de presença.' },
      { selo: 'Adesão', texto: 'Resultado da pesquisa e plano para começar com turmas cheias.' } ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Proposta bem preparada é proposta <em>aprovada</em> com menos desgaste.', sub: 'A MM Sports ajuda o síndico da pesquisa com os moradores até a primeira aula.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'atividade-por-idade': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'Qual atividade para <em>cada idade</em> no condomínio', sub: 'Um guia para montar a grade de 2027 pensando em todos os moradores.' },
    { tipo: 'modelo', kicker: 'Crianças', titulo: 'Dos 4 aos 12 <em>anos</em>', cards: [
      { selo: '4 a 6 anos', texto: 'Brincadeiras, coordenação e primeiros contatos com bola, ritmo e equilíbrio.' },
      { selo: '7 a 12 anos', texto: 'Futsal, futebol, lutas, dança e ginástica, com regras e trabalho em equipe.' } ] },
    { tipo: 'modelo', kicker: 'Jovens e adultos', titulo: 'Dos 12 anos em <em>diante</em>', cards: [
      { selo: '12 a 17 anos', texto: 'Vôlei, basquete e esportes coletivos, com espaço para competir e conviver.' },
      { selo: 'Adultos', texto: 'Funcional, pilates, lutas, dança e esportes de quadra, no horário depois do trabalho.' } ] },
    { tipo: 'modelo', kicker: 'Melhor idade', titulo: '60 anos ou <em>mais</em>', cards: [
      { selo: '60+', texto: 'Ginástica, alongamento, vôlei adaptado e dança: força, equilíbrio e convivência.' } ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Grade boa tem lugar para <em>todo mundo</em>.', sub: 'A MM Sports monta a grade conforme a estrutura e o interesse de cada condomínio.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'volta-das-turmas': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Fevereiro na quadra: como preparar a <em>volta das turmas</em>', sub: 'Um checklist para o síndico e para as famílias antes da primeira aula do ano.' },
    { tipo: 'texto', kicker: 'Por que preparar', titulo: 'A volta começa em <em>janeiro</em>', paragrafos: [
      'Na volta às aulas, as famílias reorganizam a semana inteira. Quem recebe as informações cedo encaixa a aula do condomínio na rotina.',
      'Com <b>horários, turmas e combinados</b> definidos antes, fevereiro começa com quadra cheia e sem confusão.' ] },
    { tipo: 'lista', kicker: 'Para o síndico', titulo: 'Antes da <em>primeira aula</em>', itens: [
      '<b>Confirmar a grade</b> com dias, horários e turmas por idade.',
      '<b>Conferir o espaço:</b> quadra, salão, iluminação e local do material.',
      '<b>Avisar os moradores</b> no grupo, no mural e no elevador.',
      '<b>Marcar uma aula aberta</b> para quem ainda não conhece.' ] },
    { tipo: 'lista', kicker: 'Para as famílias', titulo: 'O que <em>combinar</em> em casa', inicio: 5, itens: [
      '<b>Roupa, tênis e garrafa de água</b> prontos no dia da aula.',
      '<b>Horário de chegada</b> combinado, para não perder o aquecimento.',
      '<b>Contato atualizado</b> com quem organiza as aulas.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Volta bem planejada é turma cheia o <em>ano inteiro</em>.', sub: 'A MM Sports organiza a grade, os professores e a comunicação com as famílias.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'alem-da-bola': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'Além da bola: <em>lutas, danças</em> e ritmos no condomínio', sub: 'Atividades que cabem no salão e atraem quem não curte esporte de quadra.' },
    { tipo: 'texto', kicker: 'A ideia', titulo: 'Nem todo mundo quer <em>jogar bola</em>', paragrafos: [
      'Muitos condomínios montam a grade só com futebol e vôlei. Assim, uma parte dos moradores fica de fora.',
      'Lutas, danças, ritmos, pilates e alongamento <b>usam o salão de festas</b>, que costuma ficar vazio durante a semana.' ] },
    { tipo: 'modelo', kicker: 'Opções', titulo: 'O que dá para <em>oferecer</em>', cards: [
      { selo: 'Lutas', texto: 'Disciplina, respeito e coordenação, para crianças, jovens e adultos.' },
      { selo: 'Danças e ritmos', texto: 'Movimento com música e muita convivência, em qualquer idade.' },
      { selo: 'Pilates e alongamento', texto: 'Força, postura e mobilidade, com destaque para adultos e 60+.' } ] },
    { tipo: 'lista', kicker: 'Na prática', titulo: 'Como fazer no <em>salão</em>', itens: [
      '<b>Piso protegido</b> e tatame ou colchonete quando a atividade pedir.',
      '<b>Volume da música</b> e horários combinados com os vizinhos.',
      '<b>Material guardado</b> em local próprio depois de cada aula.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Grade variada traz <em>mais moradores</em> para a área de lazer.', sub: 'A MM Sports oferece esportes, lutas, danças, pilates e mais, conforme o interesse do condomínio.', cta: 'Saiba mais: mmsports.me' },
  ],
  'divulgar-as-aulas': [
    { tipo: 'capa', kicker: 'Guia para síndicos', titulo: 'Como divulgar as aulas para os <em>moradores</em>', sub: 'Turma cheia depende de informação clara, no lugar certo e na hora certa.' },
    { tipo: 'texto', kicker: 'O problema', titulo: 'Aula boa que ninguém <em>conhece</em>', paragrafos: [
      'Muitas turmas começam vazias não por falta de interesse, mas porque o morador não ficou sabendo.',
      'Uma divulgação simples, em <b>mais de um canal</b>, faz a notícia chegar a todas as idades.' ] },
    { tipo: 'lista', kicker: 'Canais', titulo: 'Onde <em>avisar</em>', itens: [
      '<b>Grupo do condomínio</b> com uma mensagem curta e a grade em imagem.',
      '<b>Mural e elevador</b> para quem não acompanha o grupo.',
      '<b>Portaria</b> preparada para responder as dúvidas mais comuns.',
      '<b>Aula aberta</b> no fim de semana, com os moradores assistindo.' ] },
    { tipo: 'lista', kicker: 'A mensagem', titulo: 'O que não pode <em>faltar</em>', inicio: 5, itens: [
      '<b>Atividade, idade, dia e horário</b> de cada turma.',
      '<b>Onde acontece</b> e o que levar.',
      '<b>Como se inscrever,</b> sem passar pela administração.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Morador bem informado vira <em>aluno</em>.', sub: 'A MM Sports cuida da comunicação das aulas com as famílias do condomínio.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'area-de-lazer-viva': [
    { tipo: 'capa', kicker: 'Gestão da área de lazer', titulo: 'Área de lazer vazia ou <em>viva</em>: o que muda no condomínio', sub: 'Por que ocupar a quadra e o salão faz diferença para todos os moradores.' },
    { tipo: 'texto', kicker: 'O ponto de partida', titulo: 'Espaço bonito não basta', paragrafos: [
      'Muitos condomínios de São Paulo têm quadra, salão e área verde que passam a maior parte da semana vazios.',
      'O condomínio paga manutenção, limpeza e iluminação desses espaços. <b>Quando ninguém usa, o valor fica só no papel.</b>' ] },
    { tipo: 'modelo', kicker: 'O que muda', titulo: 'Quando a área de lazer <em>ganha vida</em>', cards: [
      { selo: 'Convivência', texto: 'Vizinhos que se conhecem resolvem conflitos com mais facilidade.' },
      { selo: 'Cuidado', texto: 'Espaço usado com regra e responsável é espaço mais bem cuidado.' },
      { selo: 'Satisfação', texto: 'Quem usa o que o condomínio oferece enxerga melhor o valor do que paga.' } ] },
    { tipo: 'lista', kicker: 'Como começar', titulo: 'Três passos <em>simples</em>', itens: [
      '<b>Pesquisa de interesse</b> com idades, atividades e horários.',
      '<b>Grade por idade</b> em horários de pouco uso.',
      '<b>Regras de uso</b> combinadas antes da primeira aula.' ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'A melhor área de lazer é a que os moradores <em>usam</em>.', sub: 'A MM Sports ajuda condomínios de São Paulo a ocupar a área de lazer com aulas para todas as idades.', cta: 'Fale com a gente: mmsports.me' },
  ],
  'aniversario-de-sao-paulo': [
    { tipo: 'capa', kicker: 'Cada idade', titulo: 'São Paulo, 473 anos: a cidade que se <em>mexe perto de casa</em>', sub: 'Numa cidade de trânsito e pressa, o condomínio pode ser o lugar do esporte.' },
    { tipo: 'texto', kicker: 'A cidade', titulo: 'Tempo é o que mais <em>falta</em>', paragrafos: [
      'Em São Paulo, muita gente deixa de fazer atividade física por causa do deslocamento e da rotina apertada.',
      'Quando a aula acontece <b>no térreo do prédio</b>, a desculpa do trânsito desaparece.' ] },
    { tipo: 'lista', kicker: 'No feriado', titulo: 'Ideias para <em>25 de janeiro</em>', itens: [
      '<b>Jogo com os vizinhos</b> na quadra, de manhã, antes do calor.',
      '<b>Caminhada em família</b> num parque perto de casa.',
      '<b>Alongamento ou dança</b> no salão, para todas as idades.',
      '<b>Brincadeiras de rua</b> com as crianças na área comum.' ] },
    { tipo: 'modelo', kicker: 'No dia a dia', titulo: 'O condomínio como <em>clube</em>', cards: [
      { selo: 'Sem trânsito', texto: 'A aula fica a poucos passos de casa.' },
      { selo: 'Para todas as idades', texto: 'Crianças, adolescentes, adultos e 60+ no mesmo endereço.' } ] },
    { tipo: 'fim', kicker: 'Resumo', titulo: 'Parabéns, São Paulo. Que a cidade se mexa cada vez <em>mais perto de casa</em>.', sub: 'A MM Sports leva esporte para condomínios de São Paulo.', cta: 'Saiba mais: mmsports.me' },
  ],
};

(async () => {
  const paginas = CARROSSEIS[NOME];
  if (!paginas) { console.error('Carrossel desconhecido. Opções: ' + Object.keys(CARROSSEIS).join(', ')); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await page.setContent(html(paginas), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(OUT, NOME + '.pdf'), width: '1080px', height: '1350px', printBackground: true });
  await page.screenshot({ path: path.join(OUT, NOME + '-capa.jpg'), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1080, height: 1350 } });
  // Prévia de cada página para revisão (fora do site): PREVIA=<pasta>.
  if (process.env.PREVIA) {
    fs.mkdirSync(process.env.PREVIA, { recursive: true });
    for (let i = 0; i < paginas.length; i++) {
      await page.screenshot({ path: path.join(process.env.PREVIA, `${NOME}-${i + 1}.jpg`), type: 'jpeg', quality: 80, clip: { x: 0, y: i * 1350, width: 1080, height: 1350 }, fullPage: true });
    }
  }
  await browser.close();
  console.log('ok', NOME, paginas.length, 'páginas');
})();
