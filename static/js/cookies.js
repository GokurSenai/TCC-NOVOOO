function cookiesEl() {
  var e = document.createElement("div");
  e.setAttribute("id", "cookies");
  (e.innerHTML =
    '<div class="cookies-container"><div class="cookies-cols"><div class="cookies-col"><p>Utilizamos cookies e tecnologias semelhantes para permitir serviços e funcionalidades no nosso site e para compreender a sua interação com o nosso serviço.</p><p>Ao clicar em Aceitar, entenderemos que você está de acordo com a nossa <a onClick="openPolitica()" id="politica-de-privacidade" href="#">Política de Privacidade e Segurança.</a></p></div><div class="cookies-col"><a onClick="concordarPolitica()" id="aceitar-cookies" href="#">ACEITAR</a></div></div></div>'),
    "true" == window.localStorage.getItem("aceitoVT") &&
      (e.style.display = "none"),
    (e.style.position = "fixed"),
    (e.style.zIndex = "999998"),
    (e.style.boxSizing = "border-box"),
    (e.style.width = "100%"),
    (e.style.bottom = "15px"),
    (e.style.left = "0px"),
    (e.children[0].style.maxWidth = "880px"),
    (e.children[0].style.padding = "20px 30px"),
    (e.children[0].style.boxSizing = "border-box"),
    (e.children[0].style.borderRadius = "6px"),
    (e.children[0].style.margin = "0 auto"),
    (e.children[0].style.boxShadow = "0px 0px 10px rgba(0,0,0,0.3)"),
    (e.children[0].style.background = cookiesBg),
    (e.children[0].children[0].style.display = "flex"),
    (e.children[0].children[0].style.alignItems = "center"),
    (e.children[0].children[0].style.color = cookiesColor),
    (e.children[0].children[0].children[0].style.width = "100%"),
    (e.children[0].children[0].children[0].style.marginRight = "20px"),
    (e.children[0].children[0].children[0].getElementsByTagName(
      "a"
    )[0].style.color = cookiesColor),
    (e.children[0].children[0].children[0].getElementsByTagName(
      "a"
    )[0].style.fontSize = "15px"),
    (e.children[0].children[0].children[0].getElementsByTagName(
      "a"
    )[0].style.fontWeight = "bold"),
    (e.children[0].children[0].children[0].getElementsByTagName(
      "a"
    )[0].style.textDecoration = "underline"),
    (e.children[0].children[0].children[1].style.textAlign = "center"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.color = cookiesBg),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.background = cookiesBtn),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.textDecoration = "none"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.fontSize = "15px"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.fontFamily = "sans-serif"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.fontWeight = "bold"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.display = "inline-block"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.boxSizing = "border-box"),
    (e.children[0].children[0].children[1].getElementsByTagName(
      "a"
    )[0].style.padding = "10px 20px"),
    window.matchMedia("(max-width: 768px)").matches
      ? ((e.style.bottom = "0px"),
        (e.children[0].style.borderRadius = "0px"),
        (e.children[0].children[0].style.flexFlow = "row wrap"),
        (e.children[0].children[0].style.justifyContent = "center"),
        (e.children[0].children[0].children[1].style.width = "100%"),
        (e.children[0].children[0].children[1].getElementsByTagName(
          "a"
        )[0].style.marginTop = "20px"),
        (e.children[0].children[0].children[1].getElementsByTagName(
          "a"
        )[0].style.marginBottom = "10px"),
        (e.children[0].children[0].children[1].getElementsByTagName(
          "a"
        )[0].style.width = "100%"),
        (e.children[0].children[0].children[1].getElementsByTagName(
          "a"
        )[0].style.display = "block"))
      : (e.children[0].children[0].style.flexFlow = "row");
  for (var o = e.getElementsByTagName("p"), s = o.length - 1; s >= 0; s--)
    (o[s].style.marginTop = "10px"),
      (o[s].style.marginBottom = "10px"),
      (o[s].style.lineHeight = "20px"),
      (o[s].style.fontSize = "15px"),
      (o[s].style.fontFamily = "sans-serif");
  var a = document.body.firstChild;
  a.parentNode.insertBefore(e, a), privacityEl(e);
}
function privacityEl(e) {
  var o = document.createElement("div");
  o.setAttribute("id", "politica-de-privacidade");
  (o.innerHTML =
    '<div class="p-container"><div class="content"><h2>Política de Privacidade</h2><p>É nossa política fundamental respeitar a sua privacidade em relação a qualquer informação sua que possamos coletar neste site.</p><p>Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. Também informamos por que estamos coletando e como será usado.</p><p>Apenas retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemos dentro de meios comercialmente aceitáveis para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.</p><p>Não compartilhamos informações de identificação pessoal publicamente ou com terceiros, exceto quando exigido por lei.</p><p>O nosso site pode ter links para sites externos que não são operados por nós. Esteja ciente de que não temos controle sobre o conteúdo e práticas desses sites e não podemos aceitar responsabilidade por suas respectivas políticas de privacidade.</p><p>Você é livre para recusar a nossa solicitação de informações pessoais, entendendo que talvez não possamos fornecer alguns dos serviços desejados.</p><p>O uso continuado de nosso site será considerado como aceitação de nossas práticas em torno de privacidade e informações pessoais. Se você tiver alguma dúvida sobre como lidamos com dados do usuário e informações pessoais, entre em contato conosco.</p><h2>Política de Cookies Velho</h2><h3>O que são cookies?</h3><p>Como é prática comum em quase todos os sites profissionais, este site usa cookies, que são pequenos arquivos baixados no seu computador, para melhorar sua experiência.</p><p>Esta página descreve quais informações eles coletam, como as usamos e por que às vezes precisamos armazenar esses cookies. Também compartilharemos como você pode impedir que esses cookies sejam armazenados, no entanto, isso pode fazer o downgrade ou "quebrar" certos elementos da funcionalidade do site.</p><h3>Como usamos os cookies?</h3><p>Utilizamos cookies por vários motivos, detalhados abaixo. Infelizmente, na maioria dos casos, não existem opções padrão do setor para desativar os cookies sem desativar completamente a funcionalidade e os recursos que eles adicionam a este site. É recomendável que você deixe todos os cookies se não tiver certeza se precisa ou não deles, caso sejam usados para fornecer um serviço que você usa.</p><h3>Desativar cookies</h3><p>Você pode impedir a configuração de cookies ajustando as configurações do seu navegador (consulte a Ajuda do navegador para saber como fazer isso).</p><h3>Cookies que definimos:</h3><ul><li><p><strong>Cookies relacionados à conta</strong></p><p>Se você criar uma conta conosco, usaremos cookies para o gerenciamento do processo de inscrição e administração geral. Esses cookies geralmente serão excluídos quando você sair do sistema, porém, em alguns casos, eles poderão permanecer posteriormente para lembrar as preferências do seu site ao sair.</p></li><li><p><strong>Cookies relacionados ao login</strong></p><p>Utilizamos cookies quando você está logado, para que possamos lembrar dessa ação. Isso evita que você precise fazer login sempre que visitar uma nova página. Esses cookies são normalmente removidos ou limpos quando você efetua logout para garantir que você possa acessar apenas a recursos e áreas restritas ao efetuar login.</p></li><li><p><strong>Cookies relacionados a boletins por e-mail</strong></p><p>Este site oferece serviços de assinatura de boletim informativo ou e-mail e os cookies podem ser usados para lembrar se você já está registrado e se deve mostrar determinadas notificações válidas apenas para usuários inscritos / não inscritos.</p></li><li><p><strong>Cookies relacionados a formulários</strong></p><p>Quando você envia dados por meio de um formulário como os encontrados na página de contato ou nos formulários de comentários, os cookies podem ser configurados para lembrar os detalhes do usuário para correspondência futura.</p></li><li><p><strong>Cookies de preferências do site</strong></p><p>Para proporcionar uma ótima experiência neste site, fornecemos a funcionalidade para definir suas preferências de como esse site é executado quando você o usa. Para lembrar suas preferências, precisamos definir cookies para que essas informações possam ser chamadas sempre que você interagir com uma página for afetada por suas preferências.</p></li></ul><h3>Cookies de Terceiros</h3><p>Em alguns casos especiais, também usamos cookies fornecidos por terceiros confiáveis. A seção a seguir detalha quais cookies de terceiros você pode encontrar através deste site.</p><ul><li>Este site usa o Google Analytics, que é uma das soluções de análise mais difundidas e confiáveis da Web, para nos ajudar a entender como você usa o site e como podemos melhorar sua experiência. Esses cookies podem rastrear itens como quanto tempo você gasta no site e as páginas visitadas, para que possamos continuar produzindo conteúdo atraente.</li></ul><p>Para mais informações sobre cookies do Google Analytics, consulte a página oficial do Google Analytics.</p><ul><li>As análises de terceiros são usadas para rastrear e medir o uso deste site, para que possamos continuar produzindo conteúdo atrativo. Esses cookies podem rastrear itens como o tempo que você passa no site ou as páginas visitadas, o que nos ajuda a entender como podemos melhorar o site para você.</li><li>Periodicamente, testamos novos recursos e fazemos alterações subtis na maneira como o site se apresenta. Quando ainda estamos testando novos recursos, esses cookies podem ser usados para garantir que você receba uma experiência consistente enquanto estiver no site, enquanto entendemos quais otimizações os nossos usuários mais apreciam.</li><li>À medida que vendemos produtos, é importante entendermos as estatísticas sobre quantos visitantes de nosso site realmente compram e, portanto, esse é o tipo de dados que esses cookies rastrearão. Isso é importante para você, pois significa que podemos fazer previsões de negócios com precisão que nos permitem analisar nossos custos de publicidade e produtos para garantir o melhor preço possível.</li></ul><h3>Mais informações</h3><p>Esta política é efetiva a partir de Outubro/2020.</p></div><button onClick="closePolitica()" id="fechar-politica">FECHAR</button></div>'),
    (o.style.position = "fixed"),
    (o.style.display = "none"),
    (o.style.zIndex = "999999"),
    (o.style.left = "0"),
    (o.style.right = "0"),
    (o.style.bottom = "0"),
    (o.style.textAlign = "center"),
    (o.style.overflow = "auto"),
    (o.style.top = "0"),
    (o.children[0].style.margin = "60px auto"),
    (o.children[0].style.boxSizing = "border-box"),
    (o.children[0].style.padding = "10px 30px"),
    (o.style.background = "rgba(0,0,0,0.6)"),
    (o.children[0].style.maxWidth = "600px"),
    (o.children[0].style.width = "100%"),
    (o.children[0].style.background = "#fff"),
    (o.children[0].children[0].style.textAlign = "left"),
    (o.children[0].children[1].style.margin = "20px auto"),
    (o.children[0].children[1].style.padding = "12px 30px"),
    (o.children[0].children[1].style.color = cookiesBg),
    (o.children[0].children[1].style.background = cookiesColor),
    (o.children[0].children[1].style.border = "none"),
    (o.children[0].children[1].style.cursor = "pointer"),
    window.matchMedia("(max-width: 768px)").matches &&
      ((o.children[0].style.margin = "0"),
      (o.children[0].style.minHeight = "100vh"));
  for (var s = o.getElementsByTagName("h2"), a = s.length - 1; a >= 0; a--)
    (s[a].style.color = cookiesColor),
      (s[a].style.textAlign = "left"),
      (s[a].style.fontFamily = "sans-serif"),
      (s[a].style.fontWeight = "bold"),
      (s[a].style.fontSize = "24px");
  var i = o.getElementsByTagName("h3");
  for (a = i.length - 1; a >= 0; a--)
    (i[a].style.color = cookiesColor),
      (i[a].style.textAlign = "left"),
      (i[a].style.fontFamily = "sans-serif"),
      (i[a].style.fontWeight = "bold"),
      (i[a].style.fontSize = "16px");
  var r = o.getElementsByTagName("ul");
  for (a = r.length - 1; a >= 0; a--) r[a].style.paddingLeft = "20px";
  var t = o.getElementsByTagName("li");
  for (a = t.length - 1; a >= 0; a--)
    (t[a].style.marginTop = "10px"),
      (t[a].style.color = cookiesColor),
      (t[a].style.textAlign = "justify"),
      (t[a].style.marginBottom = "10px"),
      (t[a].style.lineHeight = "22px"),
      (t[a].style.fontSize = "15px"),
      (t[a].style.fontFamily = "sans-serif");
  var n = o.getElementsByTagName("p");
  for (a = n.length - 1; a >= 0; a--)
    (n[a].style.marginTop = "10px"),
      (n[a].style.color = cookiesColor),
      (n[a].style.textAlign = "justify"),
      (n[a].style.marginBottom = "10px"),
      (n[a].style.lineHeight = "22px"),
      (n[a].style.fontSize = "15px"),
      (n[a].style.fontFamily = "sans-serif");
  var l = e;
  l.parentNode.insertBefore(o, l);
}
function openPolitica() {
  document.getElementById("politica-de-privacidade").style.display = "block";
}
function closePolitica() {
  document.getElementById("politica-de-privacidade").style.display = "none";
}
function concordarPolitica() {
  (document.getElementById("cookies").style.display = "none"),
    window.localStorage.setItem("aceitoVT", !0);
}
var cookiesBg = "#fff";
var cookiesBtn = "#000";
var cookiesColor = "#000";
cookiesEl();
