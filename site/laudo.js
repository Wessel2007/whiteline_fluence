// Página de verificação do laudo do câmbio (laudo.html). Tudo entra por textContent, nunca por innerHTML.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var nf = function (x, d) { return x.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var date = function (ms, hour) {
    var o = { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' };
    if (hour) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return new Date(ms).toLocaleString('pt-BR', o);
  };
  var has = function (x) { return x !== null && x !== undefined; };
  var time = function (s) { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : ''); };
  var NM = 'não medido';

  function codes(l) {
    if (!has(l)) return 'não respondeu à leitura';
    if (!l.length) return 'nenhum código';
    return l.map(function (d) { return d.c + (d.k === 'PENDING' ? ' (pendente)' : ''); }).join(', ');
  }

  // Os mesmos blocos e limites do app (core/LaudoText.kt no repositório cvt_app)
  function sections(l) {
    var b = l.before, d = l.drive, out = [];
    out.push(['Carro', [
      ['Carro reconhecido', l.car],
      ['Chassi', l.vin || 'o carro não informa'],
      ['Km do painel (digitado)', has(l.km) ? nf(l.km) + ' km' : 'não preenchido'],
      ['Leitura do câmbio', l.full ? 'completa' : 'parcial (limite do scanner)'],
    ]]);
    var c = [['Motor', codes(b.engine)], ['Câmbio', codes(b.cvt)]];
    if (has(b.mil)) c.push(['Luz da injeção', b.mil ? 'acesa' : 'apagada']);
    if (l.after) {
      var old = (b.engine || []).map(function (x) { return 'm' + x.c; }).concat((b.cvt || []).map(function (x) { return 'c' + x.c; }));
      var fresh = (l.after.engine || []).filter(function (x) { return old.indexOf('m' + x.c) < 0; })
        .concat((l.after.cvt || []).filter(function (x) { return old.indexOf('c' + x.c) < 0; }));
      c.push(['Depois do test drive', fresh.length ? 'novos: ' + codes(fresh) : 'nenhum código novo']);
    } else if (d) c.push(['Depois do test drive', NM]);
    out.push(['Códigos de erro', c]);
    var m = [['Rodados desde que a memória foi apagada', has(b.kmClear) ? (b.kmClear >= 65535 ? 'mais de 65.000 km' : nf(b.kmClear) + ' km') : 'o carro não informa']];
    if (has(b.warmups)) m.push(['Vezes que o motor esquentou desde então', b.warmups >= 255 ? '255 ou mais' : nf(b.warmups)]);
    out.push(['Memória de erros', m]);
    out.push(['Fluido do câmbio', [['Contador de desgaste na central', has(b.wear) ? nf(b.wear) + ' pontos' : 'não lido neste carro']]]);
    if (!d) out.push(['Test drive', [['Test drive', 'não foi feito']]]);
    else {
      var deg = function (x) { return has(x) ? nf(x) + ' °C' : NM; };
      var rpm = function (x) { return has(x) ? nf(x) + ' rpm' : NM; };
      var t = [
        ['Percurso', nf(d.dist || 0, 1) + ' km em ' + time(d.time || 0)],
        ['Óleo do câmbio: início, máximo e fim', [d.oil0, d.oilMax, d.oil1].map(deg).join(' · ')],
      ];
      if (has(d.oilMax) && d.oilMax > 90) t.push(['Tempo acima de 90 °C', time(d.a90 || 0)]);
      t.push(
        ['Lockup em velocidade constante', has(d.lock) && d.cruise >= 20 ? 'travado em ' + Math.round(d.lock / d.cruise * 100) + '% de ' + time(d.cruise) : NM],
        ['Motor − polia nas arrancadas', rpm(d.slip)],
        ['Motor − polia na retomada', rpm(d.pull)],
        ['Menor relação do câmbio', has(d.ratio) ? nf(d.ratio, 2) : NM]
      );
      out.push(['Test drive', t]);
    }
    return out;
  }

  // Dois carros do mesmo modelo e ano têm o começo do chassi igual: o final também precisa conferir.
  // A página embaralha o chassi (a mesma conta do app, Laudo.vinHash) e só recebe "confere" ou "não".
  var current = null;
  function checkVin(e) {
    e.preventDefault();
    var l = current, end = $('vin').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-6), out = $('vin-status');
    if (!l || end.length !== 6) { out.textContent = 'Digite os 6 últimos caracteres do chassi.'; return; }
    out.className = '';
    out.textContent = 'Conferindo…';
    crypto.subtle.digest('SHA-256', new TextEncoder().encode('cvt-laudo:' + l.vin.slice(0, 11) + end)).then(function (d) {
      var hash = Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      return fetch('/api/laudo?c=' + l.code, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hash: hash }) });
    }).then(function (r) {
      if (r.status === 429) { out.textContent = 'Muitas tentativas neste laudo. Tente de novo daqui a 1 hora.'; return; }
      if (!r.ok) throw new Error(r.status);
      return r.json().then(function (j) {
        out.className = j.ok ? 'ok' : 'bad';
        out.textContent = j.ok ? 'Confere: este laudo é deste chassi.' : 'Não confere: este laudo é de outro carro. Veja se digitou certo, olhando o documento.';
      });
    }).catch(function () { out.textContent = 'Não foi possível conferir agora. Tente de novo em instantes.'; });
  }

  function show(l) {
    current = l;
    $('vin').value = ''; $('vin-status').textContent = '';
    $('vin-box').hidden = !l.vinCheck;
    $('no-vin').hidden = !!l.vinCheck;
    $('code').textContent = l.code.slice(0, 4) + '-' + l.code.slice(4);
    $('when').textContent = 'Leitura feita em ' + date(l.at, true) + ' · código emitido em ' + date(l.createdAt) + ' · disponível até ' + date(l.expiresAt);
    // Outros laudos do mesmo chassi (de qualquer licença): quem vende pode ter feito vários e mostrado só um
    var o = l.outros, others = $('others');
    others.hidden = !(o && o.total > 0);
    if (o && o.total > 0) {
      others.textContent = (o.total === 1 ? 'Há outro laudo deste mesmo chassi no site' : 'Há mais ' + o.total + ' laudos deste mesmo chassi no site') +
        (o.maisNovo ? ', e pelo menos um é mais novo que este. Peça o laudo mais recente.' : ', todos mais antigos que este. Se quiser, peça para ver.');
    }
    $('old').hidden = true;
    var old = (Date.now() - l.at) / 864e5;
    if (old > 30) {
      $('old').textContent = 'Este laudo tem ' + Math.floor(old) + ' dias. O carro pode ter mudado desde então: peça um novo.';
      $('old').hidden = false;
    }
    var box = $('sections');
    box.textContent = '';
    sections(l).forEach(function (s) {
      var h = document.createElement('h2'); h.textContent = s[0]; box.appendChild(h);
      var dl = document.createElement('dl');
      s[1].forEach(function (r) {
        var row = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = r[0];
        var dd = document.createElement('dd'); dd.textContent = r[1];
        row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
      });
      box.appendChild(dl);
    });
    $('result').hidden = false;
  }

  function status(t) { $('status').textContent = t; }

  function load(code) {
    $('result').hidden = true;
    status('Buscando o laudo…');
    fetch('/api/laudo?c=' + encodeURIComponent(code)).then(function (r) {
      if (r.status === 404) { status('Não há laudo com este código. Confira as letras: ele pode ter sido apagado, cancelado ou passado de 12 meses.'); return; }
      if (!r.ok) throw new Error(r.status);
      return r.json().then(function (l) { status(''); show(l); });
    }).catch(function () { status('Não foi possível consultar agora. Tente de novo em instantes.'); });
  }

  $('vin-form').addEventListener('submit', checkVin);
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = $('c').value.trim();
    if (!c) return;
    history.replaceState(null, '', '?c=' + encodeURIComponent(c));
    load(c);
  });
  var c = new URLSearchParams(location.search).get('c');
  if (c) { $('c').value = c; load(c); }
})();
