
/* ===== ficha do produto: cor em tempo real + grade da cor ativa ===== */
function showOverlay(el){el.hidden=false;void el.offsetWidth;el.classList.add("on")}
function closeOverlays(){
  $("#scrim").classList.remove("on");
  ["#sheet","#drawer"].forEach(function(sel){
    var el=$(sel);el.classList.remove("on");
    setTimeout(function(){if(!el.classList.contains("on"))el.hidden=true},480);
  });
  document.body.style.overflow="";
}
$("#scrim").addEventListener("click",closeOverlays);
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeOverlays()});
$("#sheetClose").addEventListener("click",closeOverlays);

function sheetQty(){var n=0;Object.keys(sheetState.sel).forEach(function(k){n+=sheetState.sel[k]});return n}
function colorQty(color){
  var n=0;Object.keys(sheetState.sel).forEach(function(k){if(k.split("|")[0]===color)n+=sheetState.sel[k]});return n;
}
function openSheet(pid,sourceEl){
  var p=prod(pid);
  sheetState={pid:pid,sel:{},color:cardColor[pid]};
  p.colors.forEach(function(c){preload(variant(p,c[0]))});
  $("#sheetCat").textContent=p.catLabel;
  buildSheet();
  var sheet=$("#sheet"),srcMedia=null;
  if(sourceEl){
    var card=sourceEl.closest?sourceEl.closest(".card"):null;
    srcMedia=card?card.querySelector(".card-media"):sourceEl;
    var r=srcMedia.getBoundingClientRect();
    sheet.style.setProperty("--iris-x",((r.left+r.width/2)/window.innerWidth*100)+"%");
    sheet.style.setProperty("--iris-y",((r.top+r.height/2)/window.innerHeight*100)+"%");
  }
  $("#scrim").classList.add("on");showOverlay(sheet);
  document.body.style.overflow="hidden";
  $("#sheetMain").scrollTop=0;
  var ctl=$(".sheet-controls");if(ctl)ctl.scrollTop=0;
  /* a foto do card viaja e cresce pra ficha: herói sem reset */
  if(srcMedia&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    try{
      var a=srcMedia.getBoundingClientRect(),b=$("#sheetMedia").getBoundingClientRect();
      var img=document.createElement("img");img.className="fly-thumb";
      img.src=variant(p,sheetState.color);img.alt="";
      img.style.left=a.left+"px";img.style.top=a.top+"px";
      img.style.width=a.width+"px";img.style.height=a.height+"px";
      document.body.appendChild(img);
      var anim=img.animate([
        {left:a.left+"px",top:a.top+"px",width:a.width+"px",height:a.height+"px",opacity:1,transform:"rotate(0deg)"},
        {left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",opacity:.96,transform:"rotate(-.6deg)",offset:.82},
        {left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",opacity:0,transform:"rotate(0deg)"}
      ],{duration:560,easing:"cubic-bezier(.22,1,.36,1)"});
      anim.onfinish=function(){img.remove()};
    }catch(e){}
  }
}
function buildSheet(){
  var p=prod(sheetState.pid);
  var cells=p.sizes.map(function(sz){
    return '<div class="size-cell" data-cell="'+esc(sz)+'"><div class="top"><span class="sz">Tam '+esc(sz)+'</span>'
      +'<span class="qv zero" data-qv="'+esc(sz)+'">0</span></div>'
      +'<div class="stepper"><button data-step="'+esc(sz)+'|-1" disabled aria-label="Remover tamanho '+esc(sz)+'">−</button>'
      +'<button data-step="'+esc(sz)+'|1" aria-label="Adicionar tamanho '+esc(sz)+'">+</button></div></div>';
  }).join("");
  $("#sheetMain").innerHTML=
    '<div class="sheet-grid">'
    +'<div class="sheet-media" id="sheetMedia">'
    +'<img class="ph on" src="'+variant(p,sheetState.color)+'" alt="'+esc(p.name)+' '+esc(sheetState.color)+' — foto real do catálogo da loja">'
    +'<img class="ph" alt="" aria-hidden="true">'
    +'</div>'
    +'<div class="sheet-controls"><div class="sheet-body">'
    +'<h3 id="sheetName">'+p.name+'</h3>'
    +'<div class="sheet-price"><b id="sheetUnit"></b><span id="sheetUnitNote"></span></div>'
    +'<p class="note">Preço real do catálogo da loja (27/12/2026). No simulador da sacola, a revenda começa em <b>'+money(p.resale)+'</b> e você ajusta pro preço da sua loja.</p>'
    +'<div class="pick-label"><h4>Cor</h4><span class="val" id="sheetColorName">'+esc(sheetState.color)+'</span>'
    +'<span class="hint">a foto muda na hora</span></div>'
    +'<div class="swatches" id="sheetSwatches"></div>'
    +'<div class="color-summary" id="colorSummary"></div>'
    +'<div class="pick-label"><h4>Tamanhos</h4><span class="val" id="sizeColorName"></span>'
    +'<span class="hint" id="sizeHint"></span></div>'
    +'<div class="size-grid'+(p.sizes.length===1?" one":"")+'">'+cells+'</div>'
    +'<div class="presets"><button class="preset" id="presetGrade">Grade rápida · 2 de cada tamanho, todas as cores</button>'
    +'<button class="preset plain" id="presetClear" hidden>Limpar seleção</button></div>'
    +'<p class="sheet-desc">'+p.desc+'</p>'
    +'<p class="note" style="margin-top:12px">Foto real do catálogo da loja, na cor selecionada. Estoque, estampa e grade a confirmar na separação do pedido.</p>'
    +'</div></div></div>';
  /* swatches da ficha */
  $("#sheetSwatches").innerHTML=p.colors.map(function(c){
    return '<button class="swatch big" data-sheet-color="'+esc(c[0])+'" aria-label="Ver na cor '+esc(c[0])+'" title="'+esc(c[0])+'"><i style="background:'+c[1]+'"></i></button>';
  }).join("");
  document.querySelectorAll("[data-sheet-color]").forEach(function(b){
    b.addEventListener("click",function(){setSheetColor(b.getAttribute("data-sheet-color"))});
  });
  document.querySelectorAll("[data-step]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var parts=btn.getAttribute("data-step").split("|"),sz=parts[0],d=parseInt(parts[1],10);
      var key=sheetState.color+"|"+sz;
      sheetState.sel[key]=Math.max(0,(sheetState.sel[key]||0)+d);
      if(!sheetState.sel[key])delete sheetState.sel[key];
      updateSheet();
      var cell=document.querySelector('[data-cell="'+sz+'"]');
      if(cell)popEl(cell.querySelector("[data-qv]"));
    });
  });
  $("#presetGrade").addEventListener("click",function(){
    p.colors.forEach(function(c){p.sizes.forEach(function(sz){
      var k=c[0]+"|"+sz;sheetState.sel[k]=(sheetState.sel[k]||0)+2;
    })});
    updateSheet();
    document.querySelectorAll("[data-qv]").forEach(function(q){popEl(q)});
    toast("Grade rápida montada — ajuste os tamanhos que giram mais");
  });
  $("#presetClear").addEventListener("click",function(){sheetState.sel={};updateSheet()});
  updateSheet();
}
function setSheetColor(color){
  var p=prod(sheetState.pid);
  sheetState.color=color;
  crossfade($("#sheetMedia"),variant(p,color),p.name+" "+color+" — foto real do catálogo da loja",hexOf(p,color));
  setCardColor(p.id,color);
  updateSheet();
}
function updateSheet(){
  var p=prod(sheetState.pid),q=sheetQty(),existing=cartQtyProduct(p.id);
  var unit=unitPrice(p);
  /* cor ativa */
  $("#sheetColorName").textContent=sheetState.color;
  $("#sizeColorName").textContent=sheetState.color;
  var cq=colorQty(sheetState.color);
  $("#sizeHint").textContent=cq?cq+(cq===1?" peça nesta cor":" peças nesta cor"):"lance as quantidades";
  document.querySelectorAll("[data-sheet-color]").forEach(function(b){
    var on=b.getAttribute("data-sheet-color")===sheetState.color;
    b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);
  });
  /* resumo por cor (tocar volta pra cor, sem perder quantidades) */
  var sums=p.colors.filter(function(c){return colorQty(c[0])>0});
  $("#colorSummary").innerHTML=sums.map(function(c){
    return '<button class="sum-chip'+(c[0]===sheetState.color?" on":"")+'" data-sum-color="'+esc(c[0])+'">'
      +'<i style="background:'+c[1]+'"></i>'+esc(c[0])+' · <b>'+colorQty(c[0])+'</b></button>';
  }).join("");
  document.querySelectorAll("[data-sum-color]").forEach(function(b){
    b.addEventListener("click",function(){setSheetColor(b.getAttribute("data-sum-color"))});
  });
  /* células da cor ativa */
  p.sizes.forEach(function(sz){
    var v=sheetState.sel[sheetState.color+"|"+sz]||0;
    var cell=document.querySelector('[data-cell="'+sz+'"]');
    if(!cell)return;
    cell.classList.toggle("has",v>0);
    var qv=cell.querySelector("[data-qv]");qv.textContent=v;qv.classList.toggle("zero",!v);
    cell.querySelector('[data-step="'+sz+'|-1"]').disabled=!v;
  });
  /* preço real do catálogo */
  sheetState._unit=unit;
  $("#sheetUnit").textContent=money(unit)+"/peça";
  $("#sheetUnitNote").textContent="preço de atacado do catálogo"+(existing?" · você já tem "+existing+(existing===1?" peça":" peças")+" deste modelo na sacola":"");
  $("#presetClear").hidden=!q;
  /* rodapé */
  $("#sheetFoot").innerHTML=
    '<div class="sheet-sum"><div class="l">'+(q?("<b>"+q+(q===1?" peça":" peças")+"</b> deste modelo · "+money(unit)+"/peça"):"Escolha a cor e lance os tamanhos")+'</div>'
    +'<div class="v">'+money(q*unit)+'</div></div>'
    +'<button class="add-btn" id="addBtn" '+(q?"":"disabled")+'>'+(q?"Adicionar "+q+(q===1?" peça":" peças")+" à sacola":"Lance as quantidades nos tamanhos")+'</button>';
  var add=$("#addBtn");
  if(add&&q)add.addEventListener("click",function(){addToCart(add)});
}
function addToCart(fromBtn){
  var p=prod(sheetState.pid);
  Object.keys(sheetState.sel).forEach(function(k){
    var full=p.id+"|"+k;cart[full]=(cart[full]||0)+sheetState.sel[k];
  });
  flyToBag(fromBtn);
  closeOverlays();refreshGlobal(true);
  var t=cartTotals();
  toast(t.qty>=MIN?("Adicionado! Mínimo fechado: "+t.qty+" peças · "+money(t.total))
                   :("Adicionado! Faltam "+(MIN-t.qty)+" peças pro mínimo de 10"));
}
function flyToBag(fromEl){
  try{
    var media=$("#sheetMedia");
    var a=(media||fromEl).getBoundingClientRect(),b=$("#bagBtnTop").getBoundingClientRect();
    var img=document.createElement("img");img.className="fly-thumb";
    img.src=variant(prod(sheetState.pid),sheetState.color);img.alt="";
    var w0=Math.min(a.width,190),h0=w0*1.22;
    var x0=a.left+a.width/2-w0/2,y0=a.top+Math.min(a.height/2,150)-h0/2;
    img.style.left=x0+"px";img.style.top=y0+"px";img.style.width=w0+"px";img.style.height=h0+"px";
    document.body.appendChild(img);
    var x1=b.left+b.width/2-17,y1=b.top+b.height/2-21;
    var anim=img.animate([
      {left:x0+"px",top:y0+"px",width:w0+"px",height:h0+"px",opacity:1,transform:"rotate(-2deg)"},
      {left:((x0+x1)/2)+"px",top:(Math.min(y0,y1)-70)+"px",width:(w0*.55)+"px",height:(h0*.55)+"px",opacity:1,transform:"rotate(3deg)",offset:.55},
      {left:x1+"px",top:y1+"px",width:"34px",height:"42px",opacity:.85,transform:"rotate(0deg)"}
    ],{duration:680,easing:"cubic-bezier(.34,1.2,.64,1)"});
    anim.onfinish=function(){img.remove();popEl($("#bagBtnTop"))};
  }catch(e){}
}

/* ===== sacola ===== */
var SHIP_OPTS=[
 ["Moda Center (entrega semanal)","Entrega toda semana"],
 ["Correios","Pra todo o Brasil"],
 ["Transportadora","Pedidos maiores"],
 ["Excursão","Ponto a combinar"]
];
function openDrawer(){renderDrawer();popEl(document.querySelector("#drawerFoot .tot-row b"),"flash");$("#scrim").classList.add("on");showOverlay($("#drawer"));document.body.style.overflow="hidden";$("#drawerScroll").scrollTop=0}
$("#bagBtnTop").addEventListener("click",openDrawer);
$("#bagBtnBottom").addEventListener("click",openDrawer);
$("#drawerClose").addEventListener("click",closeOverlays);

function bagGroups(){
  var groups={};
  Object.keys(cart).forEach(function(k){
    var parts=k.split("|"),pid=parts[0];
    if(!groups[pid])groups[pid]=[];
    groups[pid].push({key:k,color:parts[1],size:parts[2],qty:cart[k]});
  });
  Object.keys(groups).forEach(function(pid){
    var p=prod(pid);
    groups[pid].sort(function(a,b){
      var ca=p.colors.findIndex(function(c){return c[0]===a.color})-p.colors.findIndex(function(c){return c[0]===b.color});
      return ca!==0?ca:p.sizes.indexOf(a.size)-p.sizes.indexOf(b.size);
    });
  });
  return groups;
}
function suggestedResaleAvg(t){
  if(!t.qty)return 0;
  var weighted=0;
  Object.keys(t.byProd).forEach(function(pid){weighted+=prod(pid).resale*t.byProd[pid]});
  return Math.round(weighted/t.qty*100)/100;
}
function buildMessage(t){
  var lines=[];
  lines.push("Olá, Laércio Moda Atacado! Quero fazer um pedido no atacado:");
  lines.push("");
  var groups=bagGroups();
  Object.keys(groups).forEach(function(pid){
    var p=prod(pid),n=t.byProd[pid],unit=unitPrice(p);
    lines.push("• "+p.name+" — "+n+(n===1?" peça":" peças")+" × "+money(unit)+" = "+money(n*unit));
    groups[pid].forEach(function(l){lines.push("   - "+l.color+" · tam "+l.size+" · "+l.qty+" un")});
  });
  lines.push("");
  lines.push("Total: "+t.qty+" peças · "+money(t.total));
  if(form.nome)lines.push("Nome/loja: "+form.nome);
  if(form.cidade)lines.push("Cidade: "+form.cidade);
  lines.push("Envio: "+form.envio);
  if(form.obs)lines.push("Obs: "+form.obs);
  lines.push("");
  lines.push("Pode confirmar disponibilidade, frete e forma de pagamento? Obrigado!");
  return lines.join("\n");
}
function renderDrawer(){
  var t=cartTotals(),groups=bagGroups(),done=t.qty>=MIN;
  var html="";
  html+='<div class="minbar'+(done?" done":"")+'" style="margin-bottom:18px"><div class="minbar-top"><b>Pedido mínimo</b><span class="n">'+t.qty+'<small> / 10 peças</small></span></div>'
    +'<div class="track"><div class="fill" style="width:'+Math.min(100,t.qty/MIN*100)+'%"></div></div>'
    +'<p>'+(done?"Mínimo fechado. Confira a grade, a margem e feche o pedido abaixo.":"Faltam <b>"+(MIN-t.qty)+" peças</b> — pode misturar modelos pra fechar o mínimo.")+'</p></div>';
  if(!t.qty){
    html+='<div class="bag-empty"><b>Sacola vazia</b>Escolha um modelo no catálogo, toque na cor<br>e monte a grade por tamanho.</div>';
  }else{
    Object.keys(groups).forEach(function(pid,gi){
      var p=prod(pid),n=t.byProd[pid],unit=unitPrice(p);
      html+='<div class="bgroup" style="--rd:'+(gi*0.07)+'s"><div class="bgroup-head"><img src="'+variant(p,groups[pid][0].color)+'" alt="">'
        +'<div><h4>'+p.name+'</h4><small>'+n+(n===1?" peça":" peças")+' · '+money(unit)+'/peça</small></div>'
        +'<div class="gt">'+money(n*unit)+'<small>preço do catálogo</small></div></div>';
      groups[pid].forEach(function(l){
        var hex=(p.colors.filter(function(c){return c[0]===l.color})[0]||["","#888"])[1];
        html+='<div class="bline"><span class="dot" style="background:'+hex+'"></span>'
          +'<div class="lab">'+esc(l.color)+'<small>tamanho '+esc(l.size)+'</small></div>'
          +'<div class="hstep"><button data-bag-step="'+esc(l.key)+'|-1" aria-label="Diminuir '+esc(p.name)+' '+esc(l.color)+' '+esc(l.size)+'">−</button>'
          +'<span class="qv">'+l.qty+'</span>'
          +'<button data-bag-step="'+esc(l.key)+'|1" aria-label="Aumentar '+esc(p.name)+' '+esc(l.color)+' '+esc(l.size)+'">+</button></div>'
          +'<div class="lt">'+money(l.qty*unit)+'</div></div>';
      });
      html+='</div>';
    });
    var avgCost=t.total/t.qty;
    if(!form.resaleTouched||form.resaleAvg===null)form.resaleAvg=suggestedResaleAvg(t);
    var resale=form.resaleAvg||0;
    var marginPct=resale>0?((resale-avgCost)/resale*100):0;
    var profit=(resale-avgCost)*t.qty;
    html+='<div class="margin"><h5 class="sec">Simulador de margem do lojista</h5>'
      +'<p>Custo médio deste pedido: <b>'+money(avgCost)+'/peça</b>. Ajuste o preço médio que você pratica na sua loja e veja a margem antes de fechar.</p>'
      +'<div class="row"><label for="resaleInput">Preço médio de revenda (R$/peça)</label>'
      +'<input id="resaleInput" type="number" inputmode="decimal" min="0" step="0.10" value="'+resale.toFixed(2)+'"></div>'
      +'<div class="margin-stats"><div class="mstat"><small>Margem sobre a venda</small><b>'+marginPct.toFixed(1).replace(".",",")+'%</b></div>'
      +'<div class="mstat"><small>Lucro estimado do pedido</small><b>'+money(profit)+'</b></div></div>'
      +'<p style="margin-top:10px;font-size:.8rem">Estimativa sem frete e custos da sua loja. Custo pelo preço real do catálogo; ajuste a revenda pro seu preço.</p></div>';
    html+='<h5 class="sec">Seus dados</h5>'
      +'<div class="field"><label for="fNome">Nome / loja</label><input id="fNome" type="text" placeholder="Ex.: Loja do Carlos" value="'+esc(form.nome)+'"></div>'
      +'<div class="field"><label for="fCidade">Cidade / UF</label><input id="fCidade" type="text" placeholder="Ex.: Caruaru/PE" value="'+esc(form.cidade)+'"></div>'
      +'<h5 class="sec">Forma de envio</h5><div class="ship-opts">'
      +SHIP_OPTS.map(function(o){
          return '<button class="ship-opt'+(form.envio===o[0]?" on":"")+'" data-ship="'+esc(o[0])+'">'+esc(o[0].split(" (")[0])+'<small>'+esc(o[1])+'</small></button>';
        }).join("")
      +'</div>'
      +'<div class="field" style="margin-top:14px"><label for="fObs">Observação (opcional)</label><textarea id="fObs" rows="2" placeholder="Ex.: separar na sexta, ponto da excursão…">'+esc(form.obs)+'</textarea></div>';
    html+='<h5 class="sec">Mensagem pronta pro WhatsApp</h5>'
      +'<div class="msg-box"><pre id="msgPre">'+esc(buildMessage(t))+'</pre></div>'
      +'<p class="note" style="margin-top:10px">É exatamente assim que o pedido chega pra loja: modelo, cor, tamanho, quantidade, total e envio — sem idas e vindas no chat.</p>';
  }
  $("#drawerScroll").innerHTML=html;
  $("#drawerFoot").innerHTML=
    '<div class="tot-row"><span>Total'+(t.qty?" ("+t.qty+" peças)":"")+'</span><b>'+money(t.total)+'</b></div>'
    +'<p class="lock-msg '+(done?"good":"bad")+'">'+(done?"✓ Mínimo de 10 peças fechado — pedido pronto pra enviar.":t.qty===0?"Adicione peças no catálogo pra montar o pedido.":"Faltam "+(MIN-t.qty)+" peças pro mínimo de 10. Continue montando a grade — pode misturar modelos.")+'</p>'
    +'<div class="foot-btns">'
    +'<button class="btn-copy" id="copyBtn" '+(done?"":"disabled")+'>Copiar mensagem do pedido</button>'
    +'<button class="btn-wa" id="waBtn" '+(done?"":"disabled")+'>Enviar no WhatsApp (número a confirmar na implantação)</button>'
    +'</div>';
  document.querySelectorAll("[data-bag-step]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var raw=btn.getAttribute("data-bag-step"),idx=raw.lastIndexOf("|");
      var key=raw.slice(0,idx),d=parseInt(raw.slice(idx+1),10);
      cart[key]=(cart[key]||0)+d;
      if(cart[key]<=0)delete cart[key];
      var sc=$("#drawerScroll").scrollTop;
      refreshGlobal(false);renderDrawer();$("#drawerScroll").scrollTop=sc;
    });
  });
  document.querySelectorAll("[data-ship]").forEach(function(btn){
    btn.addEventListener("click",function(){
      form.envio=btn.getAttribute("data-ship");
      var sc=$("#drawerScroll").scrollTop;renderDrawer();$("#drawerScroll").scrollTop=sc;
    });
  });
  var ri=$("#resaleInput");
  if(ri)ri.addEventListener("input",function(){
    form.resaleTouched=true;form.resaleAvg=parseFloat(ri.value)||0;
    var t2=cartTotals(),avg=t2.total/t2.qty,resale=form.resaleAvg;
    var stats=document.querySelectorAll(".mstat b");
    if(stats.length===2){
      stats[0].textContent=(resale>0?((resale-avg)/resale*100):0).toFixed(1).replace(".",",")+"%";
      stats[1].textContent=money((resale-avg)*t2.qty);
    }
  });
  [["#fNome","nome"],["#fCidade","cidade"],["#fObs","obs"]].forEach(function(pair){
    var el=$(pair[0]);
    if(el)el.addEventListener("input",function(){
      form[pair[1]]=el.value;
      var pre=$("#msgPre");if(pre)pre.textContent=buildMessage(cartTotals());
    });
  });
  var cb=$("#copyBtn");
  if(cb&&done)cb.addEventListener("click",function(){
    var msg=buildMessage(cartTotals());
    function ok(){toast("Mensagem copiada — é só colar no WhatsApp da loja");var r=cb.getBoundingClientRect();burstAt(r.left+r.width/2,r.top)}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(msg).then(ok).catch(function(){fallbackCopy(msg,ok)});
    }else fallbackCopy(msg,ok);
  });
  var wb=$("#waBtn");
  if(wb&&done)wb.addEventListener("click",function(){
    toast("Prévia: o número de WhatsApp será confirmado na implantação");
  });
}
function fallbackCopy(text,ok){
  var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
  document.body.appendChild(ta);ta.select();
  try{document.execCommand("copy");ok()}catch(e){toast("Selecione a mensagem acima e copie manualmente")}
  ta.remove();
}

renderHeroSwatches();
renderCatalog();
refreshGlobal(false);
measureBars();

/* reveal em cascata, uma vez só */
(function(){
  var els=document.querySelectorAll(".reveal");
  if(!window.IntersectionObserver||window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    els.forEach(function(el){el.classList.add("in")});return;
  }
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;io.unobserve(el);el.classList.add("in");
      var delay=parseFloat(el.style.getPropertyValue("--rd"))||0;
      var isCard=el.classList.contains("card");
      try{el.animate(isCard?[
        {opacity:0,transform:"translateY(14px)"},
        {opacity:1,transform:"translateY(0)"}
      ]:[
        {opacity:0,transform:"translateY(28px) scale(.985)"},
        {opacity:1,transform:"translateY(0) scale(1)"}
      ],{duration:isCard?560:720,delay:delay*1000,
        easing:isCard?"cubic-bezier(.22,1,.36,1)":"cubic-bezier(.34,1.3,.64,1)",fill:"backwards"})}catch(e){}
    });
  },{threshold:.08,rootMargin:"0px 0px 10% 0px"});
  els.forEach(function(el){io.observe(el)});
})();

/* scroll como câmera: progresso + parallax leve (transform/opacity) */
(function(){
  var ticking=false;
  function frame(){
    ticking=false;
    var y=window.scrollY||0,vh=window.innerHeight;
    var max=document.documentElement.scrollHeight-vh;
    $("#scrollProgress").style.width=(max>0?(y/max*100):0)+"%";
    $("#topbar").classList.toggle("scrolled",y>24);
    if(y<900){
      var shift=Math.min(y,640)*0.07;
      var target=window.innerWidth<700?document.querySelector(".hero-media-wrap"):$("#heroStage");
      var other=window.innerWidth<700?$("#heroStage"):document.querySelector(".hero-media-wrap");
      if(target)target.style.transform="translateY("+shift+"px)";
      if(other)other.style.transform="";
    }
    document.querySelectorAll(".card-media").forEach(function(m){
      var r=m.getBoundingClientRect();
      if(r.bottom<0||r.top>vh)return;
      var c=(r.top+r.height/2-vh/2)/vh;
      m.style.setProperty("--cpy",Math.max(-6,Math.min(6,c*-11)).toFixed(1)+"px");
    });
  }
  window.addEventListener("scroll",function(){
    if(!ticking){ticking=true;requestAnimationFrame(frame)}
  },{passive:true});
  frame();
})();
