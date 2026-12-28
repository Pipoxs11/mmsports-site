// Gera as onepages visuais da MM Sports (1080x1350, sem preços). Todo post sai em onepage, nunca foto solta.
// Uso: NODE_PATH=$(npm root -g) node conteudo/onepages.js [pasta de saída] [nome da arte ...]
// Saída padrão: site/social/onepages/ (URL pública https://mmsports.me/social/onepages/<nome>.jpg depois do deploy).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.resolve(__dirname, '..', 'site', 'social', 'onepages');
const SO = process.argv.slice(3);
const F = '/mnt/project-files/fotos/';
const L = '/mnt/project-files/logo/novo/svg/';
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const foto = f => uri(F + f, 'image/jpeg');
const logoNeg = 'data:image/svg+xml;base64,' + Buffer.from(fs.readFileSync(L + 'mmsports-horizontal-negativo.svg', 'utf8').replace(/<rect[^>]*fill="#0E1B3D"\/>/, '')).toString('base64');
const logoCor = uri(L + 'mmsports-horizontal-cor.svg', 'image/svg+xml');
const logoUma = uri(L + 'mmsports-horizontal-uma-cor.svg', 'image/svg+xml');

const C = { tinta: '#0E1B3D', cobalto: '#2B4BFF', creme: '#FFF6E8', laranja: '#FF6A2B', nevoa: '#DDE4FF' };

// Foto sempre inteira: contain sobre a própria foto desfocada.
const box = (src, h, extra = '') => `<div class="ph" style="height:${h}px;${extra}"><div class="b" style="background-image:url('${src}')"></div><div class="f" style="background-image:url('${src}')"></div></div>`;

const base = (bg, fg, body, logo) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:${bg};color:${fg};font-family:Figtree,sans-serif;overflow:hidden;position:relative}
h1,h2,.num{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.03em}
.k{font-weight:800;font-size:26px;letter-spacing:.12em;text-transform:uppercase}
.ph{position:relative;overflow:hidden;border-radius:28px}
.ph .b{position:absolute;inset:-40px;background:center/cover;filter:blur(26px) brightness(.65)}
.ph .f{position:absolute;inset:0;background:center/contain no-repeat}
.foot{position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:26px}
.foot img{height:62px}
</style></head><body>${body}
<div class="foot"><img src="${logo}"><span>mmsports.me · @mmsports.me</span></div></body></html>`;

const pages = {
  // 1. Modalidades por faixa etária
  '01-modalidades-por-idade': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:84px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:48px 80px 0}
.c{background:#17264f;border-radius:26px;padding:30px 32px;min-height:0;border-top:10px solid ${C.cobalto}}
.c:nth-child(2){border-color:${C.laranja}}.c:nth-child(3){border-color:${C.nevoa}}.c:nth-child(4){border-color:${C.laranja}}
.c h2{font-size:46px;font-weight:800;line-height:1}
.c .s{font-size:22px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.65;margin-top:8px}
.c p{font-size:29px;line-height:1.35;margin-top:18px;font-weight:500}
.strip{display:flex;gap:22px;padding:30px 80px 0}
.note{padding:28px 80px 0;font-size:28px;line-height:1.35;opacity:.9}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Para todas as idades</div>
<h1>Tem esporte para a família <em>inteira</em>.</h1></div>
<div class="grid">
 <div class="c"><h2>Crianças</h2><div class="s">4 a 12 anos</div><p>Futsal, futebol, dança, lutas e iniciação esportiva</p></div>
 <div class="c"><h2>Adolescentes</h2><div class="s">12 a 17 anos</div><p>Vôlei, basquete, ritmos, lutas e muito mais</p></div>
 <div class="c"><h2>Adultos</h2><div class="s">18 a 59 anos</div><p>Pilates, danças, lutas, funcional e alongamento</p></div>
 <div class="c"><h2>60+</h2><div class="s">60 anos ou mais</div><p>Ginástica, vôlei adaptado, pilates e alongamento</p></div>
</div>
<div class="strip">${box(foto('futebol-infantil/futebol-9a12-turma-predios-quadrada.jpg'), 270, 'flex:1')}${box(foto('60-mais/turma-60mais-quadra-vertical.jpg'), 270, 'flex:1')}</div>
<div class="note">A grade é montada conforme o interesse dos moradores.</div>
`, logoNeg),

  // 2. Como funciona
  '02-como-funciona': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.ph{margin:44px 80px 0}
.steps{padding:40px 80px 0;display:flex;flex-direction:column;gap:22px}
.st{display:flex;gap:26px;align-items:flex-start}
.n{flex:none;width:62px;height:62px;border-radius:50%;background:${C.laranja};color:${C.creme};font:800 32px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
.st b{display:block;font-size:37px;font-weight:800;line-height:1.1}
.st span{display:block;font-size:28px;line-height:1.3;margin-top:4px;opacity:.8}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">Como funciona</div>
<h1>Do primeiro papo à <em>primeira aula</em>.</h1></div>
${box(foto('futsal-infantil/futsal-5a8-turma-quadra-madeira-horizontal.jpg'), 400)}
<div class="steps">
 <div class="st"><div class="n">1</div><div><b>Conversa com o síndico</b><span>Entendemos o espaço, a rotina e o perfil dos moradores.</span></div></div>
 <div class="st"><div class="n">2</div><div><b>Grade sob medida</b><span>Modalidades e horários definidos pelo interesse do condomínio.</span></div></div>
 <div class="st"><div class="n">3</div><div><b>Professores especialistas</b><span>Equipe experiente, turmas separadas por faixa etária.</span></div></div>
 <div class="st"><div class="n">4</div><div><b>Aula na quadra de casa</b><span>Duas vezes por semana, sem trânsito e sem sair do condomínio.</span></div></div>
</div>
`, logoCor),

  // 3. Benefícios
  '03-beneficios': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:90px;line-height:.96;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.tinta}}
.ph{margin:44px 80px 0}
.list{display:grid;grid-template-columns:1fr 1fr;gap:20px 34px;padding:44px 80px 0}
.it{border-top:4px solid ${C.creme};padding-top:16px}
.it b{display:block;font-size:40px;font-weight:800;line-height:1.08}
.it span{display:block;font-size:28px;line-height:1.3;margin-top:8px;opacity:.9}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">Por que no condomínio</div>
<h1>A quadra parada vira <em>ponto de encontro</em>.</h1></div>
${box(foto('60-mais/turma-60mais-grupo-grande-horizontal.jpg'), 430)}
<div class="list">
 <div class="it"><b>Segurança</b><span>Crianças praticam esporte sem sair de casa.</span></div>
 <div class="it"><b>Praticidade</b><span>Nada de trânsito para levar e buscar.</span></div>
 <div class="it"><b>Convivência</b><span>Vizinhos de todas as idades se conhecem.</span></div>
 <div class="it"><b>Valorização</b><span>Área comum usada de verdade, todo mês.</span></div>
</div>
`, logoNeg),

  // 4. Misti Morumbi
  '04-misti-morumbi': base(C.laranja, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
.ph{margin:44px 80px 0}
.nums{display:flex;gap:24px;padding:44px 80px 0}
.nb{flex:1;background:${C.tinta};color:${C.creme};border-radius:26px;padding:30px 34px}
.num{font-size:110px;font-weight:800;line-height:.9;color:${C.laranja}}
.nb span{display:block;font-size:28px;font-weight:600;line-height:1.25;margin-top:12px}
.q{padding:36px 80px 0;font-size:30px;line-height:1.35;font-weight:600}
</style>
<div class="top"><div class="k" style="color:${C.creme}">Condomínio Misti Morumbi · São Paulo</div>
<h1>Onde tudo começou, e segue crescendo.</h1></div>
${box(foto('futebol-infantil/futebol-9a12-turma-goleiro-vertical.jpg'), 470)}
<div class="nums">
 <div class="nb"><div class="num">2023</div><span>aulas no condomínio desde então</span></div>
 <div class="nb"><div class="num">+50</div><span>crianças em aula toda semana</span></div>
</div>
<div class="q">O próximo condomínio pode ser o seu.</div>
`, logoUma),

  // 5. Leque de atividades (tipográfica)
  '05-muito-alem-da-bola': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:96px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.tags{display:flex;flex-wrap:wrap;gap:16px;padding:46px 80px 0}
.t{font:800 40px 'Bricolage Grotesque';padding:14px 28px;border-radius:999px;border:3px solid ${C.creme};letter-spacing:-.02em}
.t.o{background:${C.laranja};border-color:${C.laranja};color:${C.tinta}}
.t.c{background:${C.cobalto};border-color:${C.cobalto}}
.ph{margin:44px 80px 0}
.note{padding:30px 80px 0;font-size:30px;line-height:1.35;opacity:.92}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Não é só bola</div>
<h1>Muito além do <em>futebol</em>.</h1></div>
<div class="tags">
 <span class="t o">Futsal</span><span class="t">Vôlei</span><span class="t c">Basquete</span><span class="t">Danças</span>
 <span class="t o">Ritmos</span><span class="t">Lutas</span><span class="t c">Pilates</span><span class="t">Ginástica</span>
 <span class="t o">Alongamento</span><span class="t">Funcional</span><span class="t c">e mais</span>
</div>
${box(foto('60-mais/alongamento-quadra-horizontal.jpg'), 360)}
<div class="note">Esporte no condomínio, para todas as idades, em São Paulo.</div>
`, logoNeg),
  // 6. Ilustrada: 60 minutos por dia (OMS)
  '06-60-minutos-por-dia': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.il{display:flex;justify-content:center;margin-top:40px}
.p{padding:36px 80px 0;font-size:32px;line-height:1.38}
.p b{color:${C.laranja}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Recomendação da OMS</div>
<h1>Uma hora por dia de <em>movimento</em>.</h1></div>
<div class="il"><svg width="560" height="560" viewBox="0 0 560 560">
 <circle cx="280" cy="280" r="250" fill="#17264f"/>
 ${Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 222 : 208, r2 = 236; return `<line x1="${280 + r1 * Math.sin(a)}" y1="${280 - r1 * Math.cos(a)}" x2="${280 + r2 * Math.sin(a)}" y2="${280 - r2 * Math.cos(a)}" stroke="${C.creme}" stroke-opacity="${i % 5 ? .35 : .8}" stroke-width="${i % 5 ? 3 : 6}" stroke-linecap="round"/>`; }).join('')}
 <circle cx="280" cy="280" r="180" fill="none" stroke="${C.laranja}" stroke-width="34" stroke-linecap="round" stroke-dasharray="1131" stroke-dashoffset="0" transform="rotate(-90 280 280)"/>
 <circle cx="280" cy="100" r="30" fill="${C.creme}"/><path d="M262 92 q18 10 36 0 M262 108 q18 -10 36 0" stroke="${C.tinta}" stroke-width="4" fill="none"/>
 <text x="280" y="300" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="150" fill="${C.creme}" letter-spacing="-6">60</text>
 <text x="280" y="356" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="34" fill="${C.laranja}" letter-spacing="4">MIN POR DIA</text>
</svg></div>
<div class="p">É o que a OMS recomenda para quem tem de <b>5 a 17 anos</b>. Com aula no condomínio, sem trânsito, essa hora fica bem mais perto.</div>
`, logoNeg),

  // 7. Ilustrada: como é uma aula
  '07-como-e-uma-aula': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:84px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.tl{position:relative;padding:56px 80px 0}
.tl:before{content:'';position:absolute;left:146px;top:110px;bottom:60px;width:6px;background:${C.nevoa};border-radius:3px}
.row{display:flex;gap:34px;align-items:center;margin-bottom:34px;position:relative}
.ic{flex:none;width:138px;height:138px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.row b{display:block;font:800 42px 'Bricolage Grotesque';letter-spacing:-.02em}
.row span{display:block;font-size:28px;line-height:1.3;margin-top:6px;opacity:.8}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Bastidores</div>
<h1>Como é uma aula, do apito ao <em>tchau</em>.</h1></div>
<div class="tl">
 <div class="row"><div class="ic" style="background:${C.laranja}"><svg width="78" height="78" viewBox="0 0 78 78" fill="none" stroke="${C.creme}" stroke-width="7" stroke-linecap="round"><path d="M8 26 q10 -12 20 0 t20 0 t20 0"/><path d="M8 44 q10 -12 20 0 t20 0 t20 0"/><path d="M8 62 q10 -12 20 0 t20 0 t20 0"/></svg></div><div><b>Aquecimento</b><span>Com brincadeira, para ninguém chegar frio nem tímido.</span></div></div>
 <div class="row"><div class="ic" style="background:${C.cobalto}"><svg width="80" height="80" viewBox="0 0 80 80" fill="none" stroke="${C.creme}" stroke-width="7"><circle cx="40" cy="40" r="32"/><circle cx="40" cy="40" r="18"/><circle cx="40" cy="40" r="5" fill="${C.creme}"/></svg></div><div><b>Um fundamento</b><span>Explicado em poucas palavras e muito praticado.</span></div></div>
 <div class="row"><div class="ic" style="background:${C.tinta}"><svg width="80" height="80" viewBox="0 0 80 80" fill="none" stroke="${C.creme}" stroke-width="6"><circle cx="40" cy="40" r="32"/><path d="M40 22 l14 10 -5 17 h-18 l-5 -17z" fill="${C.creme}"/><path d="M40 8v14M54 32l14-6M49 49l9 13M31 49l-9 13M26 32l-14-6"/></svg></div><div><b>Jogo</b><span>Onde a criança usa o que aprendeu sem perceber.</span></div></div>
 <div class="row"><div class="ic" style="background:${C.laranja}"><svg width="80" height="80" viewBox="0 0 80 80" fill="${C.creme}"><path d="M40 68 C14 50 8 36 14 24 C20 12 36 14 40 26 C44 14 60 12 66 24 C72 36 66 50 40 68z"/></svg></div><div><b>Volta à calma</b><span>E uma conversa rápida sobre o que deu certo.</span></div></div>
</div>
`, logoCor),

  // 8. Ilustrada: atividade física não tem idade (60+)
  '08-nao-tem-idade': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.96;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.tinta}}
.big{display:flex;align-items:flex-end;gap:30px;padding:46px 80px 0}
.num{font-size:150px;font-weight:800;line-height:.85}
.big span{font-size:32px;font-weight:700;line-height:1.2;padding-bottom:10px}
.bars{display:flex;align-items:flex-end;gap:16px;height:260px;padding:0 80px;margin-top:40px}
.bars i{flex:1;border-radius:14px 14px 0 0;background:${C.creme}}
.bars i:nth-child(2n){background:${C.laranja}}.bars i:nth-child(3n){background:${C.tinta}}
.base{height:6px;margin:0 80px;background:${C.creme};border-radius:3px}
.d{display:flex;justify-content:space-between;padding:12px 80px 0;font-weight:800;font-size:24px;opacity:.8}
.p{padding:40px 80px 0;font-size:33px;line-height:1.38}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">60+ · Recomendação da OMS</div>
<h1>Atividade física <em>não tem idade</em>.</h1></div>
<div class="big"><div class="num">150–300</div><span>minutos<br>por semana</span></div>
<div class="bars"><i style="height:55%"></i><i style="height:80%"></i><i style="height:45%"></i><i style="height:95%"></i><i style="height:60%"></i><i style="height:75%"></i><i style="height:40%"></i></div>
<div class="base"></div>
<div class="d"><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span><span>D</span></div>
<div class="p">Com exercícios de equilíbrio e força, que ajudam a evitar quedas e a manter a autonomia. No condomínio, a turma ainda vira grupo de amigos.</div>
`, logoNeg),

  // 9. Só texto: frase
  '09-frase-comeca-para-ficar-bom': base(C.laranja, C.tinta, `
<style>
.q{position:absolute;left:80px;right:80px;top:120px}
.mark{font:800 300px/0.7 'Bricolage Grotesque';color:${C.creme}}
h1{font-size:96px;line-height:1;font-weight:800;margin-top:30px}
h1 em{font-style:normal;color:${C.creme}}
.who{margin-top:60px;font-size:32px;font-weight:700}
.who span{display:block;font-weight:500;opacity:.8;margin-top:6px}
.lines{position:absolute;right:-160px;bottom:200px;width:520px;height:520px;border:10px solid ${C.creme};border-radius:50%;opacity:.25}
.lines:after{content:'';position:absolute;left:50%;top:-10px;bottom:-10px;width:10px;background:${C.creme}}
</style>
<div class="lines"></div>
<div class="q"><div class="mark">“</div>
<h1>Ele não precisa ser bom para começar. <em>Ele começa para ficar bom.</em></h1>
<div class="who">Matheus de Moraes<span>MM Sports, esporte no condomínio</span></div></div>
`, logoUma),

  // 10. Só texto: mito ou verdade
  '10-mito-ou-verdade': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.it{margin:24px 80px 0;padding:24px 34px;background:#17264f;border-radius:26px}
.it .t{font-size:34px;font-weight:700;line-height:1.2}
.tag{display:inline-block;font:800 22px Figtree;letter-spacing:.12em;padding:8px 16px;border-radius:999px;background:${C.laranja};color:${C.tinta};margin-bottom:14px}
.it p{font-size:27px;line-height:1.35;margin-top:12px;opacity:.85}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Esporte no condomínio</div>
<h1>Mito ou <em>verdade</em>?</h1></div>
<div class="it"><span class="tag">MITO</span><div class="t">“Só funciona em condomínio com quadra grande.”</div><p>As atividades são montadas conforme o espaço: quadra, salão ou área livre.</p></div>
<div class="it"><span class="tag">MITO</span><div class="t">“O condomínio sempre paga a conta.”</div><p>No modelo pay per use, só as famílias dos alunos pagam.</p></div>
<div class="it"><span class="tag">MITO</span><div class="t">“É só para crianças.”</div><p>Tem turma para adolescentes, adultos e 60+.</p></div>
<div class="it"><span class="tag" style="background:${C.cobalto};color:${C.creme}">VERDADE</span><div class="t">“Sem trânsito, fica mais fácil manter a rotina.”</div><p>A aula acontece onde a família já está.</p></div>
`, logoNeg),

  // 11. Só texto: checklist do síndico
  '11-checklist-do-sindico': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:82px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.ck{padding:50px 80px 0;display:flex;flex-direction:column;gap:26px}
.ck div{display:flex;gap:26px;align-items:center;font-size:36px;font-weight:700;line-height:1.2}
.ck i{flex:none;width:62px;height:62px;border-radius:16px;background:${C.cobalto};display:flex;align-items:center;justify-content:center}
.p{padding:44px 80px 0;font-size:28px;line-height:1.35;opacity:.8}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Para síndicos</div>
<h1>5 perguntas antes de <em>contratar aulas</em>.</h1></div>
<div class="ck">
${['Os professores são qualificados e experientes?', 'As turmas são separadas por idade?', 'Quantos alunos cabem com segurança no espaço?', 'Quem paga e como funciona a cobrança?', 'Dá para fazer uma aula experimental?'].map(t => `<div><i><svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="${C.creme}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18l7 7 15-16"/></svg></i>${t}</div>`).join('')}
</div>
<div class="p">Checklist completo no blog: mmsports.me/blog</div>
`, logoCor),

  // 12. Só texto: enquete
  '12-qual-atividade': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:86px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.tinta}}
.op{padding:50px 80px 0;display:flex;flex-direction:column;gap:22px}
.op div{display:flex;align-items:center;gap:28px;background:${C.creme};color:${C.tinta};border-radius:999px;padding:18px 34px 18px 18px;font:800 44px 'Bricolage Grotesque';letter-spacing:-.02em}
.op b{flex:none;width:76px;height:76px;border-radius:50%;background:${C.laranja};color:${C.creme};display:flex;align-items:center;justify-content:center}
.p{padding:40px 80px 0;font-size:32px;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">Responda nos comentários</div>
<h1>Qual atividade faria sucesso no <em>seu condomínio</em>?</h1></div>
<div class="op"><div><b>1</b>Esportes com bola</div><div><b>2</b>Danças e ritmos</div><div><b>3</b>Lutas</div><div><b>4</b>Pilates e funcional</div></div>
<div class="p">Comente só o número. Faltou alguma? Conta pra gente.</div>
`, logoNeg),

  // 13. Foto real: atividade física para idosos no condomínio (Instagram, 03/11/2026, divulga o artigo do blog)
  '13-idosos-no-condominio': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:82px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.row{display:flex;gap:40px;padding:48px 80px 0}
.row .ph{flex:none;width:360px}
.col{flex:1;display:flex;flex-direction:column;gap:22px}
.oms{background:${C.tinta};color:${C.creme};border-radius:26px;padding:26px 30px}
.oms .num{font-size:72px;font-weight:800;line-height:.95;color:${C.laranja}}
.oms span{display:block;font-size:25px;line-height:1.3;margin-top:10px;font-weight:600}
.tags{display:flex;flex-wrap:wrap;gap:12px}
.t{font:800 30px 'Bricolage Grotesque';letter-spacing:-.02em;padding:10px 22px;border-radius:999px;border:3px solid ${C.tinta}}
.t.o{background:${C.laranja};border-color:${C.laranja};color:${C.creme}}
.t.c{background:${C.cobalto};border-color:${C.cobalto};color:${C.creme}}
.col p{font-size:27px;line-height:1.35;font-weight:500}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.cobalto}}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">60+ no condomínio</div>
<h1>Força e equilíbrio <em>pertinho de casa</em>.</h1></div>
<div class="row">${box(foto('60-mais/alongamento-colchonetes-vertical.jpg'), 760)}
<div class="col">
 <div class="oms"><div class="num">150 a 300</div><span>minutos por semana de atividade moderada é o que a OMS recomenda para quem tem 60+</span></div>
 <div class="tags"><span class="t o">Ginástica</span><span class="t">Alongamento</span><span class="t c">Pilates</span><span class="t">Vôlei adaptado</span><span class="t o">Danças</span><span class="t">Funcional</span></div>
 <p>Turma separada por idade, com professores experientes e aula no ritmo de cada aluno.</p>
</div></div>
<div class="blog">Novo no blog: o guia completo. Link na bio.</div>
`, logoCor),
  // 14. Foto real: vôlei para adolescentes (Instagram)
  '14-volei-adolescentes': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:86px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.ph{margin:48px 80px 0}
.tags{display:flex;flex-wrap:wrap;gap:14px;padding:40px 80px 0}
.t{font:800 32px 'Bricolage Grotesque';letter-spacing:-.02em;padding:12px 26px;border-radius:999px;border:3px solid ${C.creme}}
.t.o{background:${C.laranja};border-color:${C.laranja}}
.t.c{background:${C.cobalto};border-color:${C.cobalto}}
p.s{padding:34px 80px 0;font-size:31px;line-height:1.35;font-weight:500;opacity:.92}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Vôlei · 12 a 17 anos</div>
<h1>Time de vôlei <em>dentro do condomínio</em>.</h1></div>
${box(foto('volei/volei-12a17-turma-com-bola-horizontal.jpg'), 500)}
<div class="tags"><span class="t o">Trabalho em equipe</span><span class="t">Coordenação</span><span class="t c">Confiança</span><span class="t">Amizades</span></div>
<p class="s">Turmas por idade e nível, com professores experientes e treino de verdade, perto de casa.</p>
`, logoNeg),

  // 15. Foto real: bastidores do treino de vôlei (LinkedIn, foto diferente da 14)
  '15-volei-bastidores': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:82px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.ph{margin:48px 80px 0}
.steps{padding:40px 80px 0;display:flex;flex-direction:column;gap:22px}
.st{display:flex;gap:26px;align-items:center}
.n{flex:none;width:62px;height:62px;border-radius:50%;background:${C.laranja};color:${C.creme};font:800 32px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
.st:nth-child(2) .n{background:${C.cobalto}}.st:nth-child(3) .n{background:${C.tinta}}
.st span{font-size:32px;line-height:1.25;font-weight:600}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">Bastidores do vôlei</div>
<h1>A conversa também <em>faz parte do treino</em>.</h1></div>
${box(foto('volei/volei-12a17-conversa-tecnica-horizontal.jpg'), 500)}
<div class="steps">
 <div class="st"><div class="n">1</div><span>Fundamento explicado em poucas palavras</span></div>
 <div class="st"><div class="n">2</div><span>Muita repetição com bola</span></div>
 <div class="st"><div class="n">3</div><span>Jogo e conversa sobre o que deu certo</span></div>
</div>
`, logoCor),
  // 16. Ilustração: danças e ritmos (Instagram, 12/11/2026)
  '16-dancas-e-ritmos': base(C.laranja, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:92px;line-height:.96;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.creme}}
.il{display:flex;justify-content:center;margin-top:34px}
.list{display:grid;grid-template-columns:1fr 1fr;gap:18px 34px;padding:30px 80px 0}
.it{border-top:4px solid ${C.tinta};padding-top:14px}
.it b{display:block;font-size:38px;font-weight:800;line-height:1.08}
.it span{display:block;font-size:26px;line-height:1.3;margin-top:6px;font-weight:500}
.p{padding:30px 80px 0;font-size:28px;line-height:1.35;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.creme}">Danças e ritmos no condomínio</div>
<h1>Dançar também é <em>treino</em>.</h1></div>
<div class="il"><svg width="920" height="400" viewBox="0 0 920 400">
 <rect width="920" height="400" rx="32" fill="${C.tinta}"/>
 ${Array.from({ length: 23 }, (_, i) => { let h = 30 + 110 * Math.abs(Math.sin(i * 0.62)) + 30 * Math.abs(Math.cos(i * 1.7)); if ((i > 3 && i < 8) || (i > 16 && i < 21)) h = Math.min(h, 110); const x = 60 + i * 36; return `<rect x="${x}" y="${300 - h}" width="22" height="${h}" rx="11" fill="${i % 5 === 2 ? C.laranja : i % 3 === 0 ? C.cobalto : C.creme}" fill-opacity="${i % 5 === 2 ? 1 : .9}"/>`; }).join('')}
 <line x1="50" y1="318" x2="870" y2="318" stroke="${C.creme}" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>
 <g fill="${C.laranja}"><ellipse cx="700" cy="96" rx="26" ry="20" transform="rotate(-20 700 96)"/><rect x="719" y="20" width="9" height="78" rx="4"/><path d="M724 20 q40 10 34 52 q-8 -26 -34 -24z"/></g>
 <g fill="${C.creme}"><ellipse cx="170" cy="120" rx="22" ry="17" transform="rotate(-20 170 120)"/><ellipse cx="250" cy="100" rx="22" ry="17" transform="rotate(-20 250 100)"/><rect x="186" y="50" width="8" height="72" rx="4"/><rect x="266" y="30" width="8" height="72" rx="4"/><path d="M186 50 l88 -20 v16 l-88 20z"/></g>
 <text x="460" y="370" text-anchor="middle" font-family="Figtree" font-weight="800" font-size="26" letter-spacing="6" fill="${C.creme}" fill-opacity=".7">RITMO · MÚSICA · MOVIMENTO</text>
</svg></div>
<div class="list">
 <div class="it"><b>Coordenação</b><span>Corpo e música no mesmo tempo.</span></div>
 <div class="it"><b>Fôlego</b><span>Aula animada que cansa sem parecer treino.</span></div>
 <div class="it"><b>Memória</b><span>Sequências que desafiam a cabeça.</span></div>
 <div class="it"><b>Alegria</b><span>Porta de entrada para quem não curte bola.</span></div>
</div>
<div class="p">Para crianças, adolescentes, adultos e 60+, com turmas separadas por idade.</div>
`, logoUma),
  // 17. Ilustração: planejamento de 2027 e previsão orçamentária (Instagram, 17/11/2026, divulga o artigo do blog)
  '17-planejamento-2027': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:86px;line-height:.96;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.tinta}}
.il{display:flex;justify-content:center;margin-top:40px}
.steps{display:flex;flex-direction:column;gap:16px;padding:34px 80px 0}
.st{display:flex;gap:22px;align-items:center;font-size:31px;font-weight:700;line-height:1.2}
.st b{flex:none;width:52px;height:52px;border-radius:50%;background:${C.tinta};color:${C.laranja};font:800 28px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.tinta}}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">Para síndicos · Planejamento 2027</div>
<h1>Esporte no condomínio começa no <em>orçamento</em>.</h1></div>
<div class="il"><svg width="920" height="380" viewBox="0 0 920 380">
 <rect width="920" height="380" rx="32" fill="${C.tinta}"/>
 <rect x="40" y="34" width="840" height="64" rx="16" fill="${C.laranja}"/>
 <text x="70" y="78" font-family="Bricolage Grotesque" font-weight="800" font-size="38" fill="${C.tinta}">2027</text>
 <circle cx="760" cy="66" r="10" fill="${C.tinta}"/><circle cx="800" cy="66" r="10" fill="${C.tinta}"/><circle cx="840" cy="66" r="10" fill="${C.tinta}"/>
 ${['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'].map((m, i) => { const c = i % 6, r = Math.floor(i / 6), x = 40 + c * 142, y = 118 + r * 124, on = i > 0 && i < 12 && i !== 6 && i !== 11; return `<rect x="${x}" y="${y}" width="130" height="110" rx="16" fill="${on ? '#1d2f63' : '#17264f'}"/><text x="${x + 18}" y="${y + 38}" font-family="Figtree" font-weight="800" font-size="24" letter-spacing="2" fill="${C.creme}" fill-opacity=".8">${m}</text>${on ? `<circle cx="${x + 34}" cy="${y + 74}" r="12" fill="${C.laranja}"/><circle cx="${x + 70}" cy="${y + 74}" r="12" fill="${C.creme}"/>` : ''}`; }).join('')}
</svg></div>
<div class="steps">
 <div class="st"><b>1</b>Ouça os moradores sobre atividades e horários</div>
 <div class="st"><b>2</b>Escolha o modelo: pay per use, rateio ou pacote</div>
 <div class="st"><b>3</b>Leve a proposta pronta para a assembleia</div>
</div>
<div class="blog">Guia completo no blog. Link na bio.</div>
`, logoNeg),

  // 18. Só texto: Novembro Azul (Instagram, 19/11/2026)
  '18-novembro-azul': base(C.tinta, C.creme, `
<style>
.top{padding:96px 80px 0}
h1{font-size:104px;line-height:.94;font-weight:800;margin-top:26px}
h1 em{font-style:normal;color:${C.cobalto}}
.it{display:flex;gap:26px;align-items:flex-start;padding:0 80px;margin-top:30px}
.it i{flex:none;width:18px;height:64px;border-radius:9px;background:${C.cobalto};margin-top:4px}
.it b{display:block;font-size:40px;font-weight:800;line-height:1.1}
.it span{display:block;font-size:29px;line-height:1.32;margin-top:6px;opacity:.88}
.lista{margin-top:56px}
.p{padding:48px 80px 0;font-size:32px;line-height:1.35;font-weight:700;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">Novembro Azul</div>
<h1>Cuidar da saúde também é <em>se mexer</em>.</h1></div>
<div class="lista">
 <div class="it"><i></i><div><b>Faça seus exames</b><span>Consulte o médico e mantenha o check-up em dia.</span></div></div>
 <div class="it"><i></i><div><b>Movimente-se toda semana</b><span>A OMS recomenda de 150 a 300 minutos de atividade moderada por semana para adultos.</span></div></div>
 <div class="it"><i></i><div><b>Comece perto de casa</b><span>Com aula no condomínio, a rotina fica mais fácil de manter.</span></div></div>
</div>
<div class="p">Funcional, lutas, vôlei, basquete, pilates: tem turma para adultos e 60+.</div>
`, logoNeg),

  // 19. Foto real: fim de semana em família (Instagram, sábado 21/11/2026)
  '19-fim-de-semana-em-familia': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.row{display:flex;gap:40px;padding:46px 80px 0}
.row .ph{flex:none;width:420px}
.col{flex:1;display:flex;flex-direction:column;gap:20px}
.g{background:#fff;border-radius:22px;padding:26px 24px;border-left:10px solid ${C.laranja}}
.g:nth-child(2){border-color:${C.cobalto}}.g:nth-child(4){border-color:${C.cobalto}}
.g b{display:block;font-size:31px;font-weight:800;line-height:1.1}
.g span{display:block;font-size:24px;line-height:1.3;margin-top:6px;opacity:.85}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:28px;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Fim de semana em família</div>
<h1>4 brincadeiras para fazer na <em>área comum</em>.</h1></div>
<div class="row">${box(foto('futsal-infantil/futsal-5a8-turma-quadra-madeira-vertical.jpg'), 680)}
<div class="col">
 <div class="g"><b>Pega-pega com bola</b><span>Quem está com a bola é o pegador.</span></div>
 <div class="g"><b>Circuito de cones</b><span>Pular, desviar e correr com obstáculos simples.</span></div>
 <div class="g"><b>Bobinho</b><span>Toque de bola em roda, pais contra filhos.</span></div>
 <div class="g"><b>Estátua dançante</b><span>A música para, todo mundo congela.</span></div>
</div></div>
<div class="p">Na foto, uma das nossas turmas de futsal com o professor Matheus.</div>
`, logoCor),
  // 20. Ilustração: férias escolares no condomínio (Instagram, 24/11/2026, divulga o artigo do blog)
  '20-ferias-no-condominio': base(C.laranja, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.96;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.creme}}
.il{display:flex;justify-content:center;margin-top:36px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:34px 80px 0}
.c{background:${C.tinta};color:${C.creme};border-radius:22px;padding:24px 26px}
.c b{display:block;font-size:30px;font-weight:800;line-height:1.1;color:${C.laranja}}
.c span{display:block;font-size:24px;line-height:1.3;margin-top:6px}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">Férias escolares · Dezembro e janeiro</div>
<h1>Férias no condomínio pedem <em>planejamento</em>.</h1></div>
<div class="il"><svg width="920" height="300" viewBox="0 0 920 300">
 <rect width="920" height="300" rx="32" fill="${C.creme}"/>
 <g transform="translate(150 150)">${Array.from({ length: 12 }, (_, i) => `<rect x="-7" y="-118" width="14" height="38" rx="7" fill="${C.laranja}" transform="rotate(${i * 30})"/>`).join('')}<circle r="68" fill="${C.laranja}"/></g>
 <rect x="300" y="214" width="580" height="14" rx="7" fill="${C.cobalto}" opacity=".25"/>
 <rect x="320" y="126" width="130" height="80" rx="10" fill="none" stroke="${C.tinta}" stroke-width="8"/><line x1="385" y1="126" x2="385" y2="206" stroke="${C.tinta}" stroke-width="6"/><circle cx="385" cy="166" r="16" fill="none" stroke="${C.tinta}" stroke-width="6"/>
 <circle cx="550" cy="176" r="30" fill="${C.cobalto}"/><path d="M520 176h60M550 146v60" stroke="${C.creme}" stroke-width="5"/>
 <g fill="${C.tinta}"><circle cx="680" cy="92" r="20"/><rect x="666" y="118" width="28" height="60" rx="12"/><rect x="638" y="128" width="84" height="12" rx="6" transform="rotate(-20 680 134)"/><rect x="664" y="172" width="12" height="40" rx="6"/><rect x="684" y="172" width="12" height="40" rx="6"/></g>
 <g fill="${C.tinta}"><path d="M810 80l30 22-12 34h-36l-12-34z"/><rect x="806" y="140" width="8" height="70" rx="4"/></g>
</svg></div>
<div class="cards">
 <div class="c"><b>Levante a demanda</b><span>Quantas crianças ficam e em quais idades.</span></div>
 <div class="c"><b>Defina horários</b><span>Atividades cedo, antes do sol forte.</span></div>
 <div class="c"><b>Ajuste as regras</b><span>Quadra, piscina e salão no período.</span></div>
 <div class="c"><b>Avise cedo</b><span>Antes de as famílias fecharem dezembro.</span></div>
</div>
<div class="blog">Guia completo no blog. Link na bio.</div>
`, logoUma),

  // 21. Só texto: Dia do Síndico, 30/11 (Instagram, 26/11/2026)
  '21-dia-do-sindico': base(C.creme, C.tinta, `
<style>
.top{padding:96px 80px 0}
.dt{font:800 150px/1 'Bricolage Grotesque';color:${C.cobalto};margin-top:24px}
h1{font-size:84px;line-height:.98;font-weight:800;margin-top:18px}
h1 em{font-style:normal;color:${C.laranja}}
.p{padding:40px 80px 0;font-size:34px;line-height:1.38;font-weight:600}
.lista{display:flex;flex-direction:column;gap:16px;padding:36px 80px 0}
.it{display:flex;gap:20px;align-items:center;font-size:31px;font-weight:700}
.it i{flex:none;width:44px;height:44px;border-radius:50%;background:${C.cobalto};position:relative}
.it i:after{content:'';position:absolute;left:15px;top:8px;width:9px;height:19px;border:solid ${C.creme};border-width:0 6px 6px 0;transform:rotate(45deg)}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Dia do Síndico</div>
<div class="dt">30/11</div>
<h1>Obrigado a quem cuida do <em>condomínio</em>.</h1></div>
<div class="p">Manutenção, contas, assembleias e convivência: é muita coisa. Nas aulas no condomínio, a parte do esporte fica com a gente.</div>
<div class="lista">
 <div class="it"><i></i>Professores experientes</div>
 <div class="it"><i></i>Material e organização das aulas</div>
 <div class="it"><i></i>Grade de horários e turmas por idade</div>
</div>
`, logoCor),

  // 22. Foto real: cuidados com o calor para as crianças (Instagram, sábado 28/11/2026)
  '22-calor-e-criancas': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:82px;line-height:.97;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.fw{padding:40px 80px 0}
.lista{display:grid;grid-template-columns:1fr 1fr;gap:16px 30px;padding:34px 80px 0}
.it{display:flex;gap:16px;align-items:flex-start}
.it b{flex:none;width:46px;height:46px;border-radius:50%;background:${C.laranja};color:${C.tinta};font:800 26px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
.it span{font-size:27px;line-height:1.25;font-weight:700;padding-top:6px}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:26px;font-weight:600;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Verão no condomínio</div>
<h1>Calor chegou: brincar ao ar livre com <em>cuidado</em>.</h1></div>
<div class="fw">${box(foto('futebol-infantil/futebol-4a7-turma-pequenos-panoramica.jpg'), 400)}</div>
<div class="lista">
 <div class="it"><b>1</b><span>Prefira o começo da manhã e o fim da tarde</span></div>
 <div class="it"><b>2</b><span>Água por perto e pausas frequentes</span></div>
 <div class="it"><b>3</b><span>Protetor solar, boné e roupa leve</span></div>
 <div class="it"><b>4</b><span>Sombra ou área coberta para descansar</span></div>
</div>
<div class="p">Na foto, a turma dos pequenos com o professor Matheus.</div>
`, logoNeg),
  // 23. Ilustração: festival esportivo de fim de ano (Instagram, 01/12/2026, divulga o artigo do blog)
  '23-festival-de-fim-de-ano': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:90px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.il{display:flex;justify-content:center;margin-top:34px}
.ages{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:32px 80px 0}
.a{border:3px solid ${C.cobalto};border-radius:22px;padding:20px 24px}
.a b{display:block;font-size:28px;font-weight:800;color:${C.laranja}}
.a span{display:block;font-size:24px;line-height:1.3;margin-top:4px}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Dezembro no condomínio</div>
<h1>Confraternização com <em>esporte</em> para todas as idades.</h1></div>
<div class="il"><svg width="920" height="280" viewBox="0 0 920 280">
 <rect width="920" height="280" rx="32" fill="${C.cobalto}"/>
 ${[[90,50,C.laranja],[180,200,C.creme],[260,70,C.nevoa],[640,60,C.creme],[720,210,C.laranja],[830,90,C.nevoa],[120,150,C.nevoa],[790,170,C.creme],[330,220,C.laranja],[590,215,C.nevoa]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="${i % 2 ? 14 : 22}" height="${i % 2 ? 22 : 12}" rx="4" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}
 <g transform="translate(460 0)">
  <path d="M-80 46h160v44c0 52-36 86-80 86s-80-34-80-86z" fill="${C.laranja}"/>
  <path d="M-80 62h-34c0 40 20 62 44 66M80 62h34c0 40-20 62-44 66" fill="none" stroke="${C.laranja}" stroke-width="12"/>
  <rect x="-14" y="174" width="28" height="36" fill="${C.laranja}"/>
  <rect x="-62" y="208" width="124" height="30" rx="8" fill="${C.creme}"/>
  <text x="0" y="128" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="48" fill="${C.tinta}">2026</text>
 </g>
 <g transform="translate(250 120)"><path d="M-18 -40l18 30 18-30" fill="none" stroke="${C.creme}" stroke-width="8"/><circle r="30" fill="${C.creme}"/><circle r="18" fill="${C.laranja}"/></g>
 <g transform="translate(670 120)"><path d="M-18 -40l18 30 18-30" fill="none" stroke="${C.creme}" stroke-width="8"/><circle r="30" fill="${C.creme}"/><circle r="18" fill="${C.laranja}"/></g>
</svg></div>
<div class="ages">
 <div class="a"><b>Pequenos</b><span>Circuito e brincadeiras sem eliminação.</span></div>
 <div class="a"><b>Maiores</b><span>Jogos em equipe com times misturados.</span></div>
 <div class="a"><b>Adultos</b><span>Funcional, ritmos e pais contra filhos.</span></div>
 <div class="a"><b>60+</b><span>Alongamento, ginástica e vôlei adaptado.</span></div>
</div>
<div class="blog">Como organizar, passo a passo, no blog. Link na bio.</div>
`, logoNeg),

  // 24. Só texto: atividades além da bola (Instagram, 03/12/2026)
  '24-nao-curte-bola': base(C.nevoa, C.tinta, `
<style>
.top{padding:96px 80px 0}
h1{font-size:110px;line-height:.92;font-weight:800;margin-top:26px}
h1 em{font-style:normal;color:${C.cobalto}}
.sub{padding:30px 80px 0;font-size:36px;line-height:1.3;font-weight:700}
.tags{display:flex;flex-wrap:wrap;gap:16px;padding:44px 80px 0}
.tags span{background:${C.tinta};color:${C.creme};border-radius:999px;padding:16px 30px;font:800 34px 'Bricolage Grotesque'}
.tags span:nth-child(3n+2){background:${C.cobalto}}
.tags span:nth-child(3n){background:${C.laranja};color:${C.tinta}}
.p{padding:44px 80px 0;font-size:30px;line-height:1.35;font-weight:600}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">Esporte no condomínio</div>
<h1>Não curte bola? <em>Tem aula para você.</em></h1></div>
<div class="sub">Esporte no condomínio vai muito além do futebol.</div>
<div class="tags"><span>Danças</span><span>Ritmos</span><span>Pilates</span><span>Lutas</span><span>Funcional</span><span>Ginástica</span><span>Alongamento</span><span>Vôlei adaptado</span></div>
<div class="p">Turmas separadas por idade, para crianças, adolescentes, adultos e 60+. A grade é montada conforme o espaço e a procura de cada condomínio.</div>
`, logoCor),

  // 25. Foto real: o que a aula ensina além do gol (Instagram, sábado 05/12/2026)
  '25-alem-do-gol': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.row{display:flex;gap:40px;padding:46px 80px 0}
.row .ph{flex:none;width:400px}
.col{flex:1;display:flex;flex-direction:column;gap:18px}
.g{background:#fff;border-radius:22px;padding:24px 24px;border-left:10px solid ${C.cobalto}}
.g:nth-child(2),.g:nth-child(4){border-color:${C.laranja}}
.g b{display:block;font-size:32px;font-weight:800;line-height:1.1}
.g span{display:block;font-size:24px;line-height:1.3;margin-top:6px;opacity:.85}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:28px;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Bastidores das aulas</div>
<h1>O que seu filho leva da aula, <em>além do gol</em>.</h1></div>
<div class="row">${box(foto('futebol-infantil/futebol-5a9-turma-ceu-nublado-vertical.jpg'), 680)}
<div class="col">
 <div class="g"><b>Amizade</b><span>Os vizinhos viram time.</span></div>
 <div class="g"><b>Respeito</b><span>Pelo colega, pelo adversário e pelas regras.</span></div>
 <div class="g"><b>Confiança</b><span>Tentar de novo depois de errar.</span></div>
 <div class="g"><b>Autonomia</b><span>Cuidar do material e da própria água.</span></div>
</div></div>
<div class="p">Na foto, uma das nossas turmas de futebol com o professor Matheus.</div>
`, logoCor),
  // 26. Só texto: atividade física para adultos (Instagram, 08/12/2026, divulga o artigo do blog)
  '26-adultos-2027': base(C.tinta, C.creme, `
<style>
.top{padding:96px 80px 0}
h1{font-size:96px;line-height:.94;font-weight:800;margin-top:26px}
h1 em{font-style:normal;color:${C.laranja}}
.num{display:flex;align-items:center;gap:26px;padding:44px 80px 0}
.num b{font:800 150px/1 'Bricolage Grotesque';color:${C.cobalto}}
.num span{font-size:32px;line-height:1.25;font-weight:700;max-width:440px}
.it{display:flex;gap:22px;align-items:center;padding:0 80px;margin-top:22px;font-size:32px;font-weight:700}
.it i{flex:none;width:16px;height:46px;border-radius:8px;background:${C.laranja}}
.lista{margin-top:30px}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Meta de 2027</div>
<h1>"Em janeiro eu começo." <em>Comece perto de casa.</em></h1></div>
<div class="num"><b>150</b><span>a 300 minutos de atividade moderada por semana é o que a OMS recomenda para adultos.</span></div>
<div class="lista">
 <div class="it"><i></i>Sem trânsito: o caminho é o elevador</div>
 <div class="it"><i></i>Horários para quem trabalha</div>
 <div class="it"><i></i>Funcional, pilates, danças e lutas</div>
</div>
<div class="blog">Guia completo no blog. Link na bio.</div>
`, logoNeg),

  // 27. Ilustração: festas de fim de ano em movimento (Instagram, 10/12/2026)
  '27-festas-em-movimento': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.il{display:flex;justify-content:center;margin-top:34px}
.ideias{display:flex;flex-direction:column;gap:22px;padding:44px 80px 0}
.i{display:flex;gap:22px;align-items:center;font-size:34px;font-weight:700}
.i b{flex:none;width:50px;height:50px;border-radius:50%;background:${C.laranja};color:${C.tinta};font:800 27px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Festas de fim de ano</div>
<h1>Dezembro também é mês de se <em>mexer</em>.</h1></div>
<div class="il"><svg width="920" height="250" viewBox="0 0 920 250">
 <rect width="920" height="250" rx="32" fill="${C.tinta}"/>
 <path d="M40 60 Q230 110 460 60 T880 60" fill="none" stroke="${C.nevoa}" stroke-width="3" stroke-opacity=".5"/>
 ${[90,190,290,390,490,590,690,790].map((x, i) => `<line x1="${x}" y1="${70 + Math.sin(i) * 8}" x2="${x}" y2="${92 + Math.sin(i) * 8}" stroke="${C.nevoa}" stroke-width="3" stroke-opacity=".5"/><circle cx="${x}" cy="${104 + Math.sin(i) * 8}" r="13" fill="${[C.laranja, C.creme, C.cobalto][i % 3]}"/>`).join('')}
 <g fill="${C.creme}" transform="translate(250 150)"><circle cx="0" cy="0" r="16"/><path d="M-6 18h12l10 40-8 2-9-26-9 26-8-2z"/><path d="M-4 22l-30 -20 4-6 30 16zM4 22l30-24 4 6-30 22z"/></g>
 <g fill="${C.laranja}" transform="translate(460 150)"><circle cx="0" cy="0" r="16"/><path d="M-6 18h12l14 40-8 3-12-28-12 28-8-3z"/><path d="M-4 22l-34 8 -1-7 34-9zM4 22l30-28 5 5-30 28z"/></g>
 <g fill="${C.creme}" transform="translate(670 150)"><circle cx="0" cy="0" r="16"/><path d="M-6 18h12l6 40-8 1-4-24-4 24-8-1z"/><path d="M-4 22l-24-30 6-4 24 28zM4 22l24-30 6 4-24 28z"/></g>
</svg></div>
<div class="ideias">
 <div class="i"><b>1</b>Caminhada em família depois da ceia</div>
 <div class="i"><b>2</b>Alongamento de manhã, antes da correria</div>
 <div class="i"><b>3</b>Dança na confraternização</div>
 <div class="i"><b>4</b>Brincadeira na área comum com as crianças</div>
 <div class="i"><b>5</b>Escada no lugar do elevador</div>
</div>
`, logoNeg),

  // 28. Foto real: presente de Natal que dura o ano (Instagram, sábado 12/12/2026)
  '28-presente-que-dura': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.fw{padding:40px 80px 0}
.lista{display:grid;grid-template-columns:1fr 1fr;gap:14px 30px;padding:32px 80px 0}
.g{background:#fff;border-radius:20px;padding:20px 22px;border-left:10px solid ${C.cobalto}}
.g:nth-child(2),.g:nth-child(3){border-color:${C.laranja}}
.g b{display:block;font-size:28px;font-weight:800;line-height:1.1}
.g span{display:block;font-size:22px;line-height:1.3;margin-top:4px;opacity:.85}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:26px;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Natal em família</div>
<h1>Presentes que tiram as crianças da <em>tela</em>.</h1></div>
<div class="fw">${box(foto('futebol-infantil/futebol-6a10-turma-abracados-horizontal.jpg'), 440)}</div>
<div class="lista">
 <div class="g"><b>Bola</b><span>Clássico que nunca sai de moda.</span></div>
 <div class="g"><b>Corda de pular</b><span>Cabe em qualquer canto.</span></div>
 <div class="g"><b>Bambolê</b><span>Diversão para todas as idades.</span></div>
 <div class="g"><b>Cones e bolinhas</b><span>Circuito montado em minutos.</span></div>
</div>
<div class="p">Na foto, uma das nossas turmas de futebol com o professor Matheus.</div>
`, logoCor),
  // 29. Ilustração: regras de uso da quadra (Instagram, 15/12/2026 18h, divulga o artigo do blog)
  '29-regras-da-quadra': base(C.nevoa, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.il{display:flex;justify-content:center;margin-top:34px}
.regras{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:32px 80px 0}
.r{background:${C.tinta};color:${C.creme};border-radius:20px;padding:22px 24px}
.r b{display:block;font-size:28px;font-weight:800;color:${C.laranja}}
.r span{display:block;font-size:23px;line-height:1.3;margin-top:4px}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.cobalto}}
</style>
<div class="top"><div class="k" style="color:${C.cobalto}">Para síndicos · Férias e 2027</div>
<h1>Quadra sem briga começa com <em>regra escrita</em>.</h1></div>
<div class="il"><svg width="920" height="270" viewBox="0 0 920 270">
 <rect width="920" height="270" rx="32" fill="${C.cobalto}"/>
 <rect x="60" y="40" width="520" height="190" rx="6" fill="none" stroke="${C.creme}" stroke-width="6"/>
 <line x1="320" y1="40" x2="320" y2="230" stroke="${C.creme}" stroke-width="6"/>
 <circle cx="320" cy="135" r="44" fill="none" stroke="${C.creme}" stroke-width="6"/>
 <rect x="60" y="95" width="60" height="80" fill="none" stroke="${C.creme}" stroke-width="6"/><rect x="520" y="95" width="60" height="80" fill="none" stroke="${C.creme}" stroke-width="6"/>
 <circle cx="230" cy="120" r="18" fill="${C.laranja}"/>
 <g transform="translate(640 34)">
  <rect width="230" height="200" rx="18" fill="${C.creme}"/>
  <rect x="80" y="-14" width="70" height="30" rx="10" fill="${C.laranja}"/>
  ${[46, 90, 134].map(y => `<rect x="24" y="${y}" width="30" height="30" rx="8" fill="${C.cobalto}"/><path d="M31 ${y + 15}l7 8 12-15" fill="none" stroke="${C.creme}" stroke-width="5"/><rect x="68" y="${y + 9}" width="${y === 90 ? 110 : 136}" height="12" rx="6" fill="${C.tinta}" opacity=".7"/>`).join('')}
 </g>
</svg></div>
<div class="regras">
 <div class="r"><b>Grade publicada</b><span>Dias e horários das aulas no mural.</span></div>
 <div class="r"><b>Jogo livre garantido</b><span>Horários fixos para os moradores.</span></div>
 <div class="r"><b>Pequenos acompanhados</b><span>Fora do horário de aula.</span></div>
 <div class="r"><b>Um canal oficial</b><span>Sugestões por escrito ao síndico.</span></div>
</div>
<div class="blog">Guia completo no blog. Link na bio.</div>
`, logoCor),

  // 30. Só texto: mensagem de fim de ano (Instagram, 17/12/2026 18h)
  '30-obrigado-2026': base(C.tinta, C.creme, `
<style>
.top{padding:96px 80px 0}
.ano{font:800 190px/1 'Bricolage Grotesque';color:${C.cobalto};margin-top:20px}
h1{font-size:88px;line-height:.96;font-weight:800;margin-top:14px}
h1 em{font-style:normal;color:${C.laranja}}
.lista{display:flex;flex-direction:column;gap:18px;padding:46px 80px 0}
.it{display:flex;gap:22px;align-items:center;font-size:33px;font-weight:700}
.it i{flex:none;width:16px;height:46px;border-radius:8px;background:${C.laranja}}
.p{padding:40px 80px 0;font-size:30px;line-height:1.35;font-weight:600;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Fim de ano</div>
<div class="ano">2026</div>
<h1>Obrigado por <em>jogar junto</em>.</h1></div>
<div class="lista">
 <div class="it"><i></i>Aos alunos, de todas as idades</div>
 <div class="it"><i></i>Às famílias que confiam no nosso trabalho</div>
 <div class="it"><i></i>Aos síndicos que abriram a quadra</div>
 <div class="it"><i></i>Aos parceiros que vestem a camisa com a gente</div>
</div>
<div class="p">Boas festas! Em 2027 tem mais esporte no condomínio.</div>
`, logoNeg),

  // 31. Foto real: semana de férias em movimento (Instagram, sábado 19/12/2026 9h)
  '31-semana-de-ferias': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:80px;line-height:.98;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.row{display:flex;gap:40px;padding:44px 80px 0}
.row .ph{flex:none;width:380px}
.col{flex:1;display:flex;flex-direction:column;gap:12px}
.d{display:flex;gap:16px;align-items:center;background:#fff;border-radius:18px;padding:14px 18px}
.d b{flex:none;width:72px;font:800 26px 'Bricolage Grotesque';color:${C.cobalto}}
.d:nth-child(even) b{color:${C.laranja}}
.d span{font-size:23px;line-height:1.25;font-weight:700}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:26px;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Férias em família</div>
<h1>Uma semana de férias em <em>movimento</em>.</h1></div>
<div class="row">${box(foto('futebol-infantil/futebol-9a12-turma-predios-vertical.jpg'), 680)}
<div class="col">
 <div class="d"><b>SEG</b><span>Circuito com cones na área comum</span></div>
 <div class="d"><b>TER</b><span>Pular corda e amarelinha</span></div>
 <div class="d"><b>QUA</b><span>Dança com a playlist da família</span></div>
 <div class="d"><b>QUI</b><span>Bola: chute ao gol e passes</span></div>
 <div class="d"><b>SEX</b><span>Caminhada no fim da tarde</span></div>
 <div class="d"><b>SÁB</b><span>Jogo de pais contra filhos</span></div>
 <div class="d"><b>DOM</b><span>Alongamento e descanso</span></div>
</div></div>
<div class="p">Na foto, uma das nossas turmas de futebol com o professor Matheus.</div>
`, logoCor),
  // 32. Ilustração: colônia de férias no condomínio (Instagram, 22/12/2026 18h, divulga o artigo do blog)
  '32-colonia-de-ferias': base(C.laranja, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:90px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.creme}}
.il{display:flex;justify-content:center;margin-top:34px}
.rot{display:flex;flex-direction:column;gap:16px;padding:36px 80px 0}
.r{display:flex;gap:20px;align-items:center;background:${C.tinta};color:${C.creme};border-radius:18px;padding:16px 22px}
.r b{flex:none;width:130px;font:800 26px 'Bricolage Grotesque';color:${C.laranja}}
.r span{font-size:28px;font-weight:700}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800}
</style>
<div class="top"><div class="k" style="color:${C.tinta}">Janeiro no condomínio</div>
<h1>Colônia de férias <em>sem sair de casa</em>.</h1></div>
<div class="il"><svg width="920" height="230" viewBox="0 0 920 230">
 <rect width="920" height="230" rx="32" fill="${C.creme}"/>
 <g transform="translate(110 70)">${Array.from({ length: 10 }, (_, i) => `<rect x="-5" y="-62" width="10" height="24" rx="5" fill="${C.laranja}" transform="rotate(${i * 36})"/>`).join('')}<circle r="34" fill="${C.laranja}"/></g>
 ${[0, 1, 2, 3, 4].map(i => { const x = 240 + i * 132; return `<rect x="${x}" y="40" width="112" height="150" rx="16" fill="${i % 2 ? C.cobalto : C.tinta}"/><text x="${x + 56}" y="82" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="28" fill="${C.creme}">${['SEG','TER','QUA','QUI','SEX'][i]}</text><circle cx="${x + 56}" cy="138" r="26" fill="${C.laranja}"/><path d="M${x + 42} 138l10 10 18-20" fill="none" stroke="${C.tinta}" stroke-width="6"/>`; }).join('')}
</svg></div>
<div class="rot">
 <div class="r"><b>Manhã</b><span>Jogos e circuitos ao ar livre</span></div>
 <div class="r"><b>Pausa</b><span>Água, lanche e sombra</span></div>
 <div class="r"><b>Calor</b><span>Dança e oficinas na área coberta</span></div>
 <div class="r"><b>Sempre</b><span>Turmas por idade e professor responsável</span></div>
</div>
<div class="blog">Como organizar, passo a passo, no blog. Link na bio.</div>
`, logoUma),

  // 33. Foto real: Feliz Natal com a turma do torneio (Instagram, 24/12/2026 18h)
  '33-feliz-natal': base(C.tinta, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:96px;line-height:.94;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.row{display:flex;gap:40px;padding:44px 80px 0;align-items:flex-start}
.row .ph{flex:none;width:480px}
.msg{flex:1;font-size:34px;line-height:1.4;font-weight:600;padding-top:8px}
.msg b{display:block;font:800 40px/1.1 'Bricolage Grotesque';color:${C.laranja};margin-top:26px}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:25px;font-weight:600;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">24 de dezembro</div>
<h1>Feliz <em>Natal</em>!</h1></div>
<div class="row">${box(foto('torneio-paineiras/paineiras-turma-painel-do-clube-vertical.jpg'), 700)}
<div class="msg">Que o Natal tenha casa cheia, brincadeira e tempo para estar junto.<b>Obrigado por fazer parte do nosso 2026.</b></div></div>
<div class="p">Na foto, uma das nossas turmas no torneio do Clube Paineiras, em novembro.</div>
`, logoNeg),

  // 34. Só texto: combinados da família para 2027 (Instagram, sábado 26/12/2026 9h)
  '34-combinados-2027': base(C.creme, C.tinta, `
<style>
.top{padding:96px 80px 0}
h1{font-size:92px;line-height:.95;font-weight:800;margin-top:26px}
h1 em{font-style:normal;color:${C.cobalto}}
.lista{display:flex;flex-direction:column;gap:34px;padding:70px 80px 0}
.it{display:flex;gap:28px;align-items:center}
.it b{flex:none;width:80px;height:80px;border-radius:50%;background:${C.cobalto};color:${C.creme};font:800 32px 'Bricolage Grotesque';display:flex;align-items:center;justify-content:center}
.it:nth-child(even) b{background:${C.laranja};color:${C.tinta}}
.it span{font-size:40px;line-height:1.2;font-weight:700}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Família em movimento</div>
<h1>5 combinados da família para <em>2027</em>.</h1></div>
<div class="lista">
 <div class="it"><b>1</b><span>Uma brincadeira ao ar livre por dia</span></div>
 <div class="it"><b>2</b><span>Tela desligada na hora de brincar</span></div>
 <div class="it"><b>3</b><span>Um passeio a pé no fim de semana</span></div>
 <div class="it"><b>4</b><span>Cada um escolhe um esporte para experimentar</span></div>
 <div class="it"><b>5</b><span>Pais e filhos jogando juntos</span></div>
</div>
`, logoCor),
  // 35. Ilustração: Janeiro Branco, mexer o corpo cuida da mente (Instagram, 29/12/2026 18h, divulga o artigo do blog)
  '35-janeiro-branco': base(C.creme, C.tinta, `
<style>
.top{padding:80px 80px 0}
h1{font-size:88px;line-height:.95;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.cobalto}}
.il{display:flex;justify-content:center;margin-top:34px}
.lista{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:32px 80px 0}
.c{background:#fff;border-radius:20px;padding:22px 24px;border-left:10px solid ${C.cobalto}}
.c:nth-child(2),.c:nth-child(3){border-color:${C.laranja}}
.c b{display:block;font-size:29px;font-weight:800}
.c span{display:block;font-size:23px;line-height:1.3;margin-top:4px;opacity:.85}
.blog{position:absolute;left:80px;right:80px;bottom:150px;font-size:30px;font-weight:800;color:${C.cobalto}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Janeiro Branco · Saúde mental</div>
<h1>Mexer o corpo também cuida da <em>cabeça</em>.</h1></div>
<div class="il"><svg width="920" height="250" viewBox="0 0 920 250">
 <rect width="920" height="250" rx="32" fill="${C.tinta}"/>
 <g transform="translate(200 125)">
  <circle r="80" fill="none" stroke="${C.creme}" stroke-width="6"/>
  <path d="M-38 6c18 26 58 26 76 0" fill="none" stroke="${C.laranja}" stroke-width="8" stroke-linecap="round"/>
  <circle cx="-28" cy="-20" r="9" fill="${C.creme}"/><circle cx="28" cy="-20" r="9" fill="${C.creme}"/>
 </g>
 <path d="M320 125h60l20-44 30 88 26-62 18 18h60" fill="none" stroke="${C.cobalto}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
 <g transform="translate(700 125)">
  <path d="M0 52C-70 6-60-58-16-52c8 2 14 8 16 14 2-6 8-12 16-14 44-6 54 58-16 104z" fill="${C.laranja}"/>
 </g>
 ${[[600,50],[820,60],[790,200],[610,200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.nevoa}" opacity=".6"/>`).join('')}
</svg></div>
<div class="lista">
 <div class="c"><b>Rotina</b><span>Horário fixo organiza a semana.</span></div>
 <div class="c"><b>Sono</b><span>Corpo ativo dorme melhor.</span></div>
 <div class="c"><b>Convivência</b><span>Na turma, os colegas são vizinhos.</span></div>
 <div class="c"><b>Conquistas</b><span>Cada aula é um pequeno avanço.</span></div>
</div>
<div class="blog">Guia completo no blog. Link na bio.</div>
`, logoCor),

  // 36. Foto real: Feliz 2027 com a turma do torneio (Instagram, 31/12/2026 18h)
  '36-feliz-2027': base(C.cobalto, C.creme, `
<style>
.top{padding:80px 80px 0}
h1{font-size:100px;line-height:.92;font-weight:800;margin-top:22px}
h1 em{font-style:normal;color:${C.laranja}}
.row{display:flex;gap:40px;padding:44px 80px 0;align-items:flex-start}
.row .ph{flex:none;width:480px}
.msg{flex:1;font-size:34px;line-height:1.4;font-weight:600;padding-top:8px}
.msg b{display:block;font:800 40px/1.1 'Bricolage Grotesque';color:${C.laranja};margin-top:26px}
.p{position:absolute;left:80px;right:80px;bottom:150px;font-size:25px;font-weight:600;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">31 de dezembro</div>
<h1>Feliz <em>2027</em>!</h1></div>
<div class="row">${box(foto('torneio-paineiras/paineiras-turma-maiores-com-matheus-vertical.jpg'), 700)}
<div class="msg">Que o ano novo venha com quadra cheia, amizade e muita saúde.<b>Obrigado por jogar junto em 2026.</b></div></div>
<div class="p">Na foto, a turma dos maiores com o professor Matheus no torneio do Clube Paineiras.</div>
`, logoNeg),

  // 37. Só texto: uma atividade nova para cada idade em 2027 (Instagram, sábado 02/01/2027 9h)
  '37-atividade-nova-2027': base(C.tinta, C.creme, `
<style>
.top{padding:96px 80px 0}
h1{font-size:92px;line-height:.95;font-weight:800;margin-top:26px}
h1 em{font-style:normal;color:${C.laranja}}
.lista{display:flex;flex-direction:column;gap:22px;padding:56px 80px 0}
.it{border-left:12px solid ${C.cobalto};padding:6px 0 6px 28px}
.it:nth-child(even){border-color:${C.laranja}}
.it b{display:block;font:800 40px/1.1 'Bricolage Grotesque'}
.it span{display:block;font-size:29px;line-height:1.3;margin-top:6px;color:${C.nevoa}}
</style>
<div class="top"><div class="k" style="color:${C.laranja}">Família em movimento</div>
<h1>Uma atividade nova para cada idade em <em>2027</em>.</h1></div>
<div class="lista">
 <div class="it"><b>Crianças</b><span>Lutas, dança ou um esporte com bola</span></div>
 <div class="it"><b>Adolescentes</b><span>Vôlei, basquete ou funcional</span></div>
 <div class="it"><b>Adultos</b><span>Pilates, ritmos ou funcional</span></div>
 <div class="it"><b>60+</b><span>Ginástica, alongamento ou vôlei adaptado</span></div>
</div>
`, logoNeg),
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [name, html] of Object.entries(pages)) {
    if (SO.length && !SO.includes(name)) continue;
    await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 92 });
    console.log(name);
  }
  await b.close();
})();
