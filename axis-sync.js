(function(){
  var STORE_SLUG = "laercio";
  var client = null;
  var storeRow = null;
  var channel = null;

  function fmtBR(v){
    return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  function effPrice(dp){
    var p = Number(dp.price || 0);
    var promo = dp.promo_price !== null && dp.promo_price !== undefined ? Number(dp.promo_price) : 0;
    return (promo > 0 && promo < p) ? promo : p;
  }
  function normTxt(s){
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }
  function syncDomPrices(dbProds, dbStore){
    if(dbStore && dbStore.whatsapp){
      var wa = String(dbStore.whatsapp).replace(/\D/g, "");
      if(wa){
        if(typeof window.WHATS === "string") window.WHATS = wa;
        if(typeof window.WA === "string") window.WA = wa;
        document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a){
          a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + wa);
        });
      }
    }

    var byExt = {}, byName = {};
    dbProds.forEach(function(dp){
      if(dp.external_id) byExt[dp.external_id] = dp;
      if(dp.name) byName[normTxt(dp.name)] = dp;
    });

    // Patch Laercio global PRODUCTS array
    if(Array.isArray(window.PRODUCTS)){
      window.PRODUCTS.forEach(function(lp){
        var dp = byExt[lp.id] || byName[normTxt(lp.name)];
        if(!dp) return;
        lp.price = effPrice(dp);
        lp.oldPrice = (dp.promo_price && Number(dp.promo_price) < Number(dp.price)) ? Number(dp.price) : null;
        lp.hidden = dp.active === false;
        if(dp.name) lp.name = dp.name;
        if(dp.description) lp.desc = dp.description;
        if(dp.image_url && Array.isArray(lp.colors) && lp.colors[0] && dp.image_url.indexOf("http") === 0 && dp.image_url.indexOf(location.origin) === -1){
          lp.colors[0][2] = dp.image_url;
        }
      });
      if(typeof window.drawGrid === "function") try{ window.drawGrid(); }catch(_e){}
      if(typeof window.updateBars === "function") try{ window.updateBars(); }catch(_e){}
    }

    // Patch Calangos global arrays + hero badge
    [["FLAVORS","renderFlavors"],["COMBOS",""],["ESFIHAS",""],["BEBIDAS",""]].forEach(function(pair){
      var arr = window[pair[0]];
      if(!Array.isArray(arr)) return;
      arr.forEach(function(it){
        var dp = byExt[it.id] || byName[normTxt(it.name)];
        if(!dp) return;
        it.price = effPrice(dp);
        it.active = dp.active !== false;
        if(dp.name) it.name = dp.name;
        if(dp.description) it.desc = dp.description;
        if(dp.image_url && dp.image_url.indexOf("http") === 0) it.img = dp.image_url;
      });
      if(pair[1] && typeof window[pair[1]] === "function") try{ window[pair[1]](); }catch(_e){}
    });
    var q = byExt["queridinha"] || byName["queridinha"];
    if(q){
      var qEl = document.querySelector(".badge-queridinha b");
      if(qEl) qEl.textContent = fmtBR(effPrice(q));
    }

    // Patch Like Burg global MENU
    if(Array.isArray(window.MENU)){
      window.MENU.forEach(function(cat){
        var lists = [];
        if(Array.isArray(cat.items)) lists.push(cat.items);
        if(Array.isArray(cat.groups)) cat.groups.forEach(function(g){ if(Array.isArray(g.items)) lists.push(g.items); });
        lists.forEach(function(list){
          list.forEach(function(it){
            var dp = byExt[it.id] || byName[normTxt(it.name)];
            if(!dp) return;
            var np = effPrice(dp);
            it.price = np;
            it.oldPrice = (dp.promo_price && Number(dp.promo_price) < Number(dp.price)) ? Number(dp.price) : undefined;
            it.active = dp.active !== false;
            if(dp.name) it.name = dp.name;
        if(dp.description) it.desc = dp.description;
            if(window.ITEMS && window.ITEMS[it.id]) window.ITEMS[it.id] = it;
          });
        });
      });
    }

    // Universal DOM sync for cards with data-id / data-pid / matching product titles
    document.querySelectorAll("[data-id],[data-pid]").forEach(function(card){
      var key = card.getAttribute("data-id") || card.getAttribute("data-pid");
      var dp = byExt[key];
      if(!dp) return;
      card.style.display = (dp.active === false) ? "none" : "";
      var priceEl = card.querySelector(".price, .p-price, .item-price, .c-price, .card-price, b.price");
      if(priceEl){
        var ep = effPrice(dp);
        if(priceEl.textContent.indexOf("R$") > -1) priceEl.textContent = fmtBR(ep);
      }
      if(dp.image_url && dp.image_url.indexOf("http") === 0 && dp.image_url.indexOf(location.origin) === -1){
        var img = card.querySelector("img");
        if(img && img.src !== dp.image_url) img.src = dp.image_url;
      }
    });

    // Update hero floating badges / titles matching product names inside Like Burg & Calangos
    if(STORE_SLUG === "likeburg"){
      var bMain = byExt["p2"];
      if(bMain){
        var bp = document.querySelector(".hero-price, .bandeja-price");
        if(bp) bp.textContent = fmtBR(effPrice(bMain)).replace("R$ ", "");
      }
    }
  }

  async function pullLive(){
    if(!client) return;
    try {
      var sRes = await client.from("stores").select("*").eq("slug", STORE_SLUG).maybeSingle();
      if(sRes.error || !sRes.data) return;
      storeRow = sRes.data;
      var pRes = await client.from("products").select("*").eq("store_id", storeRow.id).order("sort_order");
      if(pRes.error) return;
      syncDomPrices(pRes.data || [], storeRow);
      subscribeRealtime(storeRow.id);
      window.__axisSyncStatus = { connected: true, store: STORE_SLUG, count: (pRes.data || []).length, updatedAt: new Date().toISOString() };
    } catch(_e){}
  }

  function subscribeRealtime(storeId){
    if(channel || !client) return;
    channel = client.channel("axis-store-" + STORE_SLUG)
      .on("postgres_changes", { event: "*", schema: "public", table: "products", filter: "store_id=eq." + storeId }, function(){ pullLive(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "stores", filter: "id=eq." + storeId }, function(){ pullLive(); })
      .subscribe();
  }

  async function boot(){
    if(!window.supabase) return;
    try {
      var res = await fetch("/api/config", { cache: "no-store" });
      if(!res.ok) return;
      var cfg = await res.json();
      if(!cfg.supabaseUrl || !cfg.supabasePublishableKey) return;
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey);
      await pullLive();
    } catch(_e){}
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
