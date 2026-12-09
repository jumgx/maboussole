(function () {
  'use strict';
  var C = {
    hook: "Tu fais tout bien. Et tu n'en peux plus.",
    sub: "Trois questions, aucune bonne réponse.",
    q1Title: "Qu'est-ce qui pèse le plus en ce moment ?",
    q1: ["Le boulot", "Ma tête", "Mes relations", "Je sais pas"],
    q2Title: "Le soir, tu fais quoi ?",
    q2: ["Je scrolle", "Je rumine", "Je me force à avancer", "Je m'écroule"],
    q3Title: "Tu en parles à quelqu'un ?",
    q3: ["Non, jamais", "Un peu", "Oui, mais ça ne change rien"],
    mirror: [
      "Tu portes beaucoup, et tu le montres peu. C'est épuisant d'être aussi solide.",
      "Cette petite voix qui dit « pas assez » parle fort. Ça ne veut pas dire qu'elle a raison.",
      "On peut être entouré et se sentir seul. Ça pèse lourd, et ça se comprend.",
      "Pas besoin de savoir. Se sentir à côté, c'est déjà une information."
    ],
    actions: [
      "Ce soir, pose ton téléphone dans une autre pièce pendant 10 minutes. Juste toi et une boisson chaude.",
      "Ce soir, écris 3 choses que tu as faites aujourd'hui. Puis dis-toi merci.",
      "Demain matin, prends 5 minutes avant d'ouvrir ton ordinateur. Une fenêtre, un café, rien d'autre.",
      "Ce soir, couche-toi 30 minutes plus tôt. Une seule mission : éteindre."
    ],
    open: [
      "Beaucoup de gens gardent tout pour eux. Parler à un pro, c'est s'offrir un espace à soi. Pas un aveu de faiblesse.",
      "Tu as déjà entrouvert la porte. Certaines personnes choisissent d'aller plus loin avec un pro.",
      "Parler à des proches aide, mais un regard extérieur et formé n'a pas le même rôle."
    ]
  };
  var SHAPES = ['q k0', 'c k1', 'a k2', 'p k3'];
  var ORDER = ['land', 'q2', 'q3', 'mirror', 'action', 'open', 'end'];
  var S = { screen: 'land', q1: 0, q2: 0, q3: 0, did: false, exit: null, breath: { phase: 'intro', dur: 180, from: 'action' } };
  var body = document.getElementById('body');
  var field = document.getElementById('field');
  var nav = document.getElementById('nav');
  var live = document.getElementById('live');

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function tiles(list, act, cls, sel) {
    return list.map(function (l, i) {
      return '<button type="button" class="tile tap' + (i === sel ? ' on' : '') + '" data-act="' + act + '" data-i="' + i + '" aria-pressed="' + (i === sel) + '"><span class="g ' + SHAPES[i % 4] + '" aria-hidden="true"></span><span>' + esc(l) + '</span></button>';
    }).join('');
  }
  var timer = null;
  function clearBreath() { if (timer) { clearInterval(timer); timer = null; } }
  function fmt(sec) { var m = Math.floor(sec / 60), r = sec % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function mins(d) { return (d / 60) + (d === 60 ? ' minute' : ' minutes'); }
  function breathView() {
    var B = S.breath;
    if (B.phase === 'intro') {
      return '<h1 class="t" tabindex="-1">5 secondes pour inspirer, 5 pour expirer.</h1><p class="sub">Assis, les épaules lâchées. Tu suis une forme qui grandit et rétrécit.</p><div class="col">' +
        [60, 180, 300].map(function (d) { return '<button type="button" class="tile tap" data-act="startBreath" data-d="' + d + '"><span class="g c k1" aria-hidden="true"></span><span>' + mins(d) + '</span></button>'; }).join('') +
        '</div><p class="note">' + esc("Ça fait 6 respirations par minute, le rythme le plus étudié (cohérence cardiaque). Des études suggèrent que ça peut aider à se détendre, mais elles sont petites et à confirmer. Le rythme idéal varie un peu d'une personne à l'autre. Si tu as la tête qui tourne, arrête et respire normalement.") + '</p><button type="button" class="ghost tap" data-act="breathBack" style="align-self:center">Plus tard</button>';
    }
    if (B.phase === 'run') {
      return '<h1 class="lab" tabindex="-1">Respire avec la forme</h1><div class="pacer" aria-hidden="true"><span class="ring"></span><span class="core"></span><span class="w w1">Inspire</span><span class="w w2">Expire</span></div><div class="pbar r' + B.dur + '" aria-hidden="true"><i></i></div><p class="note" style="text-align:center">Temps restant : <span id="cd">' + fmt(B.dur) + '</span></p><p class="sr">Exercice en cours : inspire 5 secondes, expire 5 secondes. Le temps restant est affiché à l\'écran.</p><button type="button" class="ghost tap" data-act="breathStop" style="align-self:center">Arrêter</button>';
    }
    return '<h1 class="t" tabindex="-1">Bien joué.</h1><p class="sub">' + esc('Tu as pris ' + mins(B.dur) + " pour toi. Ce n'est pas rien.") + '</p><button type="button" class="btn tap" data-act="breathDone" style="margin-top:8px">Continuer</button>';
  }
  function view() {
    var s = S.screen;
    if (s === 'land') {
      return '<h1 class="t" tabindex="-1">' + esc(C.hook) + '</h1><p class="sub">' + esc(C.sub) + '</p><h2 class="q">' + esc(C.q1Title) + '</h2><div class="grid">' + tiles(C.q1, 'p1', '', -1) + '</div>';
    }
    if (s === 'q2') { return '<h1 class="t" tabindex="-1">' + esc(C.q2Title) + '</h1><div class="col">' + tiles(C.q2, 'p2', '', -1) + '</div>'; }
    if (s === 'q3') { return '<h1 class="t" tabindex="-1">' + esc(C.q3Title) + '</h1><div class="col">' + tiles(C.q3, 'p3', '', -1) + '</div>'; }
    if (s === 'mirror') {
      return '<h1 class="lab" tabindex="-1">Voilà ce que j\'entends</h1><div class="card" style="background:#F0DAD3"><p>' + esc(C.mirror[S.q1]) + '</p></div><button type="button" class="btn tap" data-act="toAction" style="margin-top:8px">C\'est exactement ça</button><button type="button" class="ghost tap" data-act="toStart" style="align-self:center">Pas tout à fait</button>';
    }
    if (s === 'action') {
      return '<h1 class="lab" tabindex="-1">Un seul truc, aujourd\'hui</h1><div class="card" style="background:#EADFD0"><p>' + esc(C.actions[S.q2]) + '</p></div>' +
        (S.did ? '<div style="display:flex;align-items:center;gap:10px;font-size:17px;font-weight:700"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#314259" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>Bien joué. C\'est déjà ça.</span></div>' : '') +
        '<button type="button" class="btn tap" data-act="cta" style="margin-top:8px">' + (S.did ? 'Continuer' : 'Je le fais') + '</button><button type="button" class="ghost tap" data-act="toBreath" style="align-self:center">Plutôt une respiration guidée</button>';
    }
    if (s === 'open') {
      return '<h1 class="t" tabindex="-1">Et si tu allais plus loin ?</h1><p class="sub" style="color:#26344A">' + esc(C.open[S.q3]) + '</p><button type="button" class="btn alt tap" data-act="explore" style="margin-top:8px">Je veux explorer</button><button type="button" class="ghost tap" data-act="later" style="align-self:center">Pas maintenant</button><p style="margin:8px 0 0;font-size:14px;line-height:1.4;color:#4A5563">Ce site ne remplace pas un avis médical ou psychologique.</p>';
    }
    if (s === 'breath') { return breathView(); }
    if (S.exit === 'explore') {
      return '<h1 class="t" tabindex="-1">Bonne idée d\'y penser.</h1><figure class="quote"><blockquote><p style="margin:0">' + esc("« Ce n'est pas parce que les choses sont difficiles que nous n'osons pas ; c'est parce que nous n'osons pas qu'elles sont difficiles. »") + '</p></blockquote><figcaption>Sénèque, Lettres à Lucilius, 104, 26 (traduction libre)</figcaption></figure><p class="sub" style="color:#26344A">' + esc("Un philosophe stoïcien écrivait ça il y a près de deux mille ans. Ça ne veut pas dire que c'est facile. Seulement que le premier pas compte.") + '</p><button type="button" class="btn tap" data-act="toBreathEnd">Prendre 3 minutes pour respirer</button><button type="button" class="ghost tap" data-act="restart" style="align-self:center">Recommencer</button>';
    }
    return '<h1 class="t" tabindex="-1">Ça marche. La porte reste ouverte.</h1><p class="sub" style="color:#26344A">Tu as déjà fait un premier pas. Reviens quand tu veux.</p><button type="button" class="ghost tap" data-act="restart" style="align-self:center">Recommencer</button>';
  }
  function navHtml() {
    var s = S.screen;
    if (s === 'land') { return '<span class="word">maboussole</span>'; }
    var n = s === 'q3' ? 3 : 2, left = 4 - n;
    var label = s === 'q2' || s === 'q3' ? (left === 1 ? "Plus qu'une question" : 'Plus que ' + left + ' questions') : (s === 'mirror' ? 'Ton reflet' : (s === 'action' || s === 'breath') ? 'Ton petit pas' : 'À toi de voir');
    return '<button type="button" class="tap" data-act="back" aria-label="Retour" style="width:44px;height:44px;flex:none;border-radius:50%;border:0;background:#fff;display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#26344A" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="seg3" aria-hidden="true">' +
      [0, 1, 2].map(function (i) { return '<i class="' + (i < n ? 'on' : '') + '"></i>'; }).join('') + '</div><span style="font-size:14px;white-space:nowrap">' + label + '</span>';
  }
  function render(dir, focus) {
    field.setAttribute('data-s', S.screen);
    nav.innerHTML = navHtml();
    body.innerHTML = '<div class="scr ' + (dir || 'fwd') + '">' + view() + '</div>';
    var h = body.querySelector('h1');
    if (h) { live.textContent = h.textContent; if (focus) { h.focus({ preventScroll: true }); } }
  }
  function go(screen, dir, push) {
    clearBreath();
    S.screen = screen;
    if (push !== false) { try { history.pushState({ s: screen }, ''); } catch (e) {} }
    render(dir, true);
  }
  function pick(btn, key, from, to) {
    var sib = btn.parentNode.children, i = 0;
    for (i = 0; i < sib.length; i++) { sib[i].classList.remove('on'); sib[i].setAttribute('aria-pressed', 'false'); }
    btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
    S[key] = parseInt(btn.getAttribute('data-i'), 10);
    setTimeout(function () { if (S.screen === from) { go(to, 'fwd'); } }, 200);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b) { return; }
    var a = b.getAttribute('data-act');
    if (a === 'p1') { pick(b, 'q1', 'land', 'q2'); }
    else if (a === 'p2') { pick(b, 'q2', 'q2', 'q3'); }
    else if (a === 'p3') { pick(b, 'q3', 'q3', 'mirror'); }
    else if (a === 'back') { if (history.state && history.state.s && history.length > 1) { history.back(); } else { var i = ORDER.indexOf(S.screen); go(ORDER[Math.max(0, i - 1)], 'back'); } }
    else if (a === 'toAction') { go('action', 'fwd'); }
    else if (a === 'toStart') { go('land', 'back'); }
    else if (a === 'cta') { if (S.did) { go('open', 'fwd'); } else { S.did = true; render('fwd', false); var c = body.querySelector('.btn'); if (c) { c.focus({ preventScroll: true }); } } }
    else if (a === 'toBreath' || a === 'toBreathEnd') { S.breath = { phase: 'intro', dur: 180, from: a === 'toBreath' ? 'action' : 'end' }; go('breath', 'fwd'); }
    else if (a === 'startBreath') {
      S.breath.dur = parseInt(b.getAttribute('data-d'), 10); S.breath.phase = 'run'; render('fwd', true);
      var end = Date.now() + S.breath.dur * 1000; clearBreath();
      timer = setInterval(function () {
        var left = Math.max(0, Math.round((end - Date.now()) / 1000)), cd = document.getElementById('cd');
        if (cd) { cd.textContent = fmt(left); }
        if (left <= 0) { clearBreath(); S.breath.phase = 'done'; render('fwd', true); }
      }, 1000);
    }
    else if (a === 'breathStop') { clearBreath(); S.breath.phase = 'intro'; render('back', true); }
    else if (a === 'breathBack') { go(S.breath.from === 'end' ? 'end' : 'action', 'back'); }
    else if (a === 'breathDone') { if (S.breath.from === 'end') { go('end', 'back'); } else { S.did = true; go('action', 'back'); } }
    else if (a === 'explore') { S.exit = 'explore'; go('end', 'fwd'); }
    else if (a === 'later') { S.exit = 'later'; go('end', 'fwd'); }
    else if (a === 'restart') { S = { screen: 'land', q1: 0, q2: 0, q3: 0, did: false, exit: null, breath: { phase: 'intro', dur: 180, from: 'action' } }; go('land', 'back'); }
  });
  window.addEventListener('popstate', function (e) {
    var s = e.state && e.state.s ? e.state.s : 'land';
    if (ORDER.indexOf(s) < 0) { s = 'land'; }
    clearBreath(); if (S.breath) { S.breath.phase = 'intro'; }
    S.screen = s; render('back', true);
  });
  try { history.replaceState({ s: 'land' }, ''); } catch (e) {}
  render('fwd', false);
})();
