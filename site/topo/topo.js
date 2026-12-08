/* CW topo novo (previa 07/12). Menu de uma linha, menu grande, atalhos no celular e vantagens em linha fina. */
(function(){
  if(window.cwTopoOn)return; window.cwTopoOn=1;
  var MENU=[['Ofertas','/ofertas','cw-o'],['Compre & Ganhe','/ofertas/ganhe-brindes'],['Kits','/ofertas/kits-e-combos'],['Whey Protein','/whey-protein'],['Creatina','/aminoacidos/creatina'],['Pré Treino','/pre-treino'],['Vitaminas','/vitaminas-e-minerais'],['Doces Fit','/gourmet'],['Mais Vendidos','/mais-vendidos']];
  var OBJ=[['Ganhar Massa','/objetivos/ganhar-massa'],['Emagrecer e Definir','/objetivos/emagrecer-e-definir'],['Energia pro Treino','/objetivos/energia-pro-treino'],['Saúde e Bem Estar','/objetivos/saude-e-bem-estar'],['Comer Melhor','/objetivos/comer-melhor']];
  var ATA=[['Ofertas','/ofertas'],['Compre & Ganhe','/ofertas/ganhe-brindes'],['Kits','/ofertas/kits-e-combos'],['Validade Curta','/validade-curta']];
  var COLS=[
   ['Proteínas','/whey-protein',[['Whey Concentrado','/whey-protein/proteina-concentrada'],['3W','/whey-protein/proteina-3w'],['Whey Isolado','/whey-protein/proteina-isolada'],['Whey Hidrolisado','/whey-protein/proteina-hidrolisada'],['Beef Protein','/whey-protein/beef-protein'],['Zero Lactose','/whey-protein/proteina-zero-lactose'],['Proteína Vegetal','/proteina-vegetal']]],
   ['Creatina e Aminoácidos','/aminoacidos',[['Creatina Monohidratada','/aminoacidos/creatina'],['Creatina Creapure','/creapure'],['Creatina em Goma','/aminoacidos/creatina/creatina-gummy'],['BCAA','/aminoacidos/bcaa'],['EAA','/aminoacidos/eaa'],['Glutamina','/aminoacidos/glutamina'],['Beta Alanina','/aminoacidos/beta-alanina']]],
   ['Pré Treino','/pre-treino',[['Com Cafeína','/pre-treino/pre-treino-com-cafeina'],['Sem Cafeína','/pre-treino/pre-treino-sem-cafeina'],['Intra Treino','/pre-treino/intra-treino'],['Vasodilatador','/pre-treino/vasodilatador'],['Sachês Pré Treino','/pre-treino/monodose'],['Hipercalórico','/ganho-de-massa/hipercalorico']]],
   ['Vitaminas e Saúde','/vitaminas-e-minerais',[['Multivitamínico','/vitaminas-e-minerais/multivitaminico'],['Vitamina C','/vitaminas-e-minerais/vitamina-c'],['Vitamina D','/vitaminas-e-minerais/vitamina-d'],['Ômega 3','/vitaminas-e-minerais/omega-3'],['ZMA, Zinco e Magnésio','/vitaminas-e-minerais/zma'],['Colágeno','/saude-e-bem-estar/colageno'],['Sono e Relaxamento','/saude-e-bem-estar/qualidade-do-sono']]],
   ['Emagrecimento','/emagrecimento-e-definicao',[['Termogênicos','/emagrecimento-e-definicao/termogenicos'],['L-Carnitina','/emagrecimento-e-definicao/l-carnitina'],['Cafeína','/emagrecimento-e-definicao/cafeina'],['Diurético','/emagrecimento-e-definicao/diureticos'],['Endurance','/endurance'],['Veganos','/suplementos-veganos']]],
   ['Doces Fit e Acessórios','/gourmet',[['Pasta de Amendoim','/aumento-de-massa/gourmet/pasta-de-amendoim'],['Barra de Proteína','/gourmet/barra-de-proteina'],['Molhos e Temperos','/molhos'],['Coqueteleiras','/acessorios/coqueteleiras'],['Galões de Água','/acessorios/galoes'],['Roupas para Treino','/acessorios/vestuario']]]
  ];
  var VANT=['Entrega hoje em Curitiba','Frete grátis acima de R$ 189,90','3% de volta em cashback','Até 6x sem juros','Nota 5,0 no Google'];
  function el(t,c,x){var e=document.createElement(t); if(c)e.className=c; if(x!=null)e.textContent=x; return e;}
  function a(t,h,c){var e=el('a',c||'',t); e.href=h; return e;}
  function monta(){
    var hd=document.querySelector('header.header'); if(!hd||document.getElementById('cwNvB'))return;
    var navC=document.querySelector('header.header nav.nav .container')||document.querySelector('header.header nav.nav');
    var nav=document.querySelector('header.header nav.nav');
    document.documentElement.className+=' cwtp';
    if(nav&&navC){
      var ul=el('ul'); ul.id='cwNvUl';
      var lt=el('li','cw-t'), at=el('a'); at.appendChild(el('i')); at.appendChild(document.createTextNode('Todas as categorias')); lt.appendChild(at); ul.appendChild(lt);
      MENU.forEach(function(m){var li=el('li',m[2]||''); li.appendChild(a(m[0],m[1])); ul.appendChild(li);});
      navC.appendChild(ul);
      var mg=el('div'); mg.id='cwMg'; var c=el('div','container');
      var ob=el('div','cw-ob'); ob.appendChild(el('span','','Seu objetivo')); OBJ.forEach(function(o){ob.appendChild(a(o[0],o[1]));}); ATA.forEach(function(o){ob.appendChild(a(o[0],o[1],'cw-g'));}); c.appendChild(ob);
      var cols=el('div','cw-cols'); COLS.forEach(function(k){var d=el('div'); d.appendChild(a(k[0],k[1],'cw-h')); k[2].forEach(function(s){d.appendChild(a(s[0],s[1]));}); cols.appendChild(d);}); c.appendChild(cols);
      mg.appendChild(c); nav.appendChild(mg);
      var tm; function abre(){clearTimeout(tm); mg.className='cw-on';} function fecha(){tm=setTimeout(function(){mg.className='';},180);}
      lt.addEventListener('mouseenter',abre); lt.addEventListener('mouseleave',fecha); mg.addEventListener('mouseenter',abre); mg.addEventListener('mouseleave',fecha);
      at.addEventListener('click',function(e){e.preventDefault(); mg.className=mg.className?'':'cw-on';});
    }
    var ch=el('div'); ch.id='cwCh'; MENU.forEach(function(m){ch.appendChild(a(m[0]==='Whey Protein'?'Whey':m[0],m[1],m[2]||''));}); hd.appendChild(ch);
    var lb=document.querySelector('.line-benefits');
    if(lb){
      var its=lb.querySelectorAll('.benefits-item'); var bn=el('div'); bn.id='cwNvB'; var inn=el('div','container cwb-in');
      VANT.forEach(function(t,i){var p=el('div','cwb-i'); var g=its[i]&&its[i].querySelector('svg'); if(g)p.appendChild(g.cloneNode(true)); p.appendChild(document.createTextNode(t)); inn.appendChild(p);});
      bn.appendChild(inn); lb.parentNode.insertBefore(bn,lb);
    }
    function ajusta(){
      var hm=document.querySelector('header.header .header-menu'); var mob=!!(hm&&hm.offsetWidth>0&&getComputedStyle(hm).display!=='none');
      var de=document.documentElement; de.className=de.className.replace(/ ?cwt[dm]\b/g,'')+(mob?' cwtm':' cwtd');
      var ap=document.querySelector('div.application'); if(!ap)return;
      if(!mob&&getComputedStyle(hd).position==='fixed'){ap.style.setProperty('padding-top',hd.offsetHeight+'px','important');}else{ap.style.removeProperty('padding-top');}
    }
    ajusta(); setTimeout(ajusta,400); setTimeout(ajusta,1500); window.addEventListener('resize',function(){ajusta(); setTimeout(ajusta,350);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',monta); else monta();
})();
