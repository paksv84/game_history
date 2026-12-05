// Шесть симуляций вкладки «Симуляции».
// Каждая рисует на своём холсте (<canvas>) и пересчитывает формулу, когда двигаешь ползунок.

const g = 9.8;
const SINIY = '#3fa9ff';
const FIOLET = '#b14dff';
const TEKST = '#d6dcff';
const TUSKLYY = 'rgba(138, 147, 199, 0.5)';

// ---------- Общие помощники ----------

// Число по-русски: с запятой вместо точки.
function chislo(x, znakov) {
  return x.toFixed(znakov).replace('.', ',');
}

// Ползунок по id. Рядом с ним в <output id="...-znach"> показывается текущее значение.
function polzunok(id) {
  const el = document.getElementById(id);
  const podpis = document.getElementById(id + '-znach');
  const znakov = (el.step.split('.')[1] || '').length;
  function obnovit() {
    podpis.textContent = chislo(Number(el.value), znakov);
  }
  el.addEventListener('input', obnovit);
  obnovit();
  return el;
}

// Вызывает risovat(секунды, прошло_с_прошлого_кадра) на каждом кадре.
function kazhdyyKadr(risovat) {
  let proshloe = null;
  function kadr(ms) {
    const sek = ms / 1000;
    const dt = proshloe === null ? 0 : Math.min(sek - proshloe, 0.05);
    proshloe = sek;
    risovat(sek, dt);
    requestAnimationFrame(kadr);
  }
  requestAnimationFrame(kadr);
}

// Свечение для того, что рисуем дальше. svechenie(ctx, null) — выключить.
function svechenie(ctx, cvet) {
  ctx.shadowColor = cvet || 'transparent';
  ctx.shadowBlur = cvet ? 10 : 0;
}

// Вертикальная стрелка силы из точки (x, y). dlina < 0 — вверх, > 0 — вниз.
function strelka(ctx, x, y, dlina, cvet, podpis) {
  if (Math.abs(dlina) < 3) return;
  const konec = y + dlina;
  const napr = Math.sign(dlina);
  ctx.strokeStyle = cvet;
  ctx.fillStyle = cvet;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, konec - napr * 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, konec);
  ctx.lineTo(x - 7, konec - napr * 12);
  ctx.lineTo(x + 7, konec - napr * 12);
  ctx.closePath();
  ctx.fill();
  ctx.font = '14px sans-serif';
  ctx.fillText(podpis, x + 10, konec - napr * 4);
}

// ---------- 1. Машина и трение ----------

function simMashina() {
  const holst = document.getElementById('mashina-holst');
  const ctx = holst.getContext('2d');
  const mu = polzunok('mashina-mu');
  const v0 = polzunok('mashina-v');
  const formula = document.getElementById('mashina-formula');

  const DOROGA = 250;                          // столько метров дороги видно
  const X0 = 60;                               // где на холсте стоит нос машины в начале
  const MASHTAB = (holst.width - 80) / DOROGA; // пикселей в одном метре
  const Y_DOROGI = 150;
  const USKORENIE = 3;                         // время в симуляции идёт в 3 раза быстрее
  let start = null;

  function pokazatFormulu() {
    const m = Number(mu.value);
    const v = Number(v0.value);
    const s = v * v / (2 * m * g);
    formula.innerHTML = 's = v<sub>0</sub>² / (2 · μ · g) = ' + v + '² / (2 · ' + chislo(m, 2) +
      ' · 9,8) ≈ <b>' + chislo(s, 1) + ' м</b>';
  }
  function zanovo() {
    start = null;
    pokazatFormulu();
  }
  mu.addEventListener('input', zanovo);
  v0.addEventListener('input', zanovo);
  pokazatFormulu();

  function mashina(nos) {
    ctx.strokeStyle = SINIY;
    ctx.lineWidth = 2;
    svechenie(ctx, SINIY);
    ctx.strokeRect(nos - 50, Y_DOROGI - 28, 50, 16);       // кузов
    ctx.strokeRect(nos - 38, Y_DOROGI - 40, 24, 12);       // кабина
    ctx.strokeStyle = FIOLET;
    svechenie(ctx, FIOLET);
    for (const x of [nos - 40, nos - 10]) {                // колёса
      ctx.beginPath();
      ctx.arc(x, Y_DOROGI - 7, 7, 0, 2 * Math.PI);
      ctx.stroke();
    }
    svechenie(ctx, null);
  }

  kazhdyyKadr(function (sek) {
    if (start === null) start = sek;
    const m = Number(mu.value);
    const v = Number(v0.value);
    const a = m * g;
    const tStop = v / a;
    const proshlo = (sek - start) * USKORENIE;
    const t = Math.min(proshlo, tStop);
    const x = v * t - a * t * t / 2;
    if (proshlo > tStop + 4) start = sek;     // постояли — едем снова

    ctx.clearRect(0, 0, holst.width, holst.height);

    // дорога и отметки через 50 м
    ctx.strokeStyle = SINIY;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, Y_DOROGI);
    ctx.lineTo(holst.width, Y_DOROGI);
    ctx.stroke();
    ctx.fillStyle = TEKST;
    ctx.font = '12px sans-serif';
    for (let metr = 0; metr <= DOROGA; metr += 50) {
      const px = X0 + metr * MASHTAB;
      ctx.beginPath();
      ctx.moveTo(px, Y_DOROGI);
      ctx.lineTo(px, Y_DOROGI + 8);
      ctx.stroke();
      ctx.fillText(metr + ' м', px - 10, Y_DOROGI + 24);
    }

    // где машина остановится
    const pxStop = X0 + v * v / (2 * a) * MASHTAB;
    ctx.strokeStyle = FIOLET;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(pxStop, 50);
    ctx.lineTo(pxStop, Y_DOROGI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = FIOLET;
    ctx.fillText('остановка', pxStop + 4, 60);

    mashina(X0 + x * MASHTAB);

    ctx.fillStyle = TEKST;
    ctx.font = '15px sans-serif';
    ctx.fillText('скорость: ' + chislo(v - a * t, 1) + ' м/с', 10, 24);
  });
}

// ---------- 2. Бросок под углом ----------

function simBrosok() {
  const holst = document.getElementById('brosok-holst');
  const ctx = holst.getContext('2d');
  const ugol = polzunok('brosok-ugol');
  const v0 = polzunok('brosok-v');
  const formula = document.getElementById('brosok-formula');

  const X0 = 20;
  const Y_ZEMLI = 285;
  const MASHTAB = (holst.width - 40) / 100; // поле 100 м
  let start = null;

  function pokazatFormulu() {
    const alfa = Number(ugol.value);
    const v = Number(v0.value);
    const L = v * v * Math.sin(2 * alfa * Math.PI / 180) / g;
    formula.innerHTML = 'L = v<sub>0</sub>² · sin 2α / g = ' + v + '² · sin ' + (2 * alfa) +
      '° / 9,8 ≈ <b>' + chislo(L, 1) + ' м</b>';
  }
  function zanovo() {
    start = null;
    pokazatFormulu();
  }
  ugol.addEventListener('input', zanovo);
  v0.addEventListener('input', zanovo);
  pokazatFormulu();

  kazhdyyKadr(function (sek) {
    if (start === null) start = sek;
    const a = Number(ugol.value) * Math.PI / 180;
    const v = Number(v0.value);
    const vx = v * Math.cos(a);
    const vy = v * Math.sin(a);
    const tPoleta = 2 * vy / g;
    const t = Math.min(sek - start, tPoleta);
    if (sek - start > tPoleta + 1.2) start = sek;

    ctx.clearRect(0, 0, holst.width, holst.height);

    // земля и отметки через 20 м
    ctx.strokeStyle = SINIY;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, Y_ZEMLI);
    ctx.lineTo(holst.width, Y_ZEMLI);
    ctx.stroke();
    ctx.fillStyle = TEKST;
    ctx.font = '12px sans-serif';
    for (let metr = 20; metr <= 100; metr += 20) {
      ctx.fillText(metr + ' м', X0 + metr * MASHTAB - 12, Y_ZEMLI - 6);
    }

    // направление броска
    ctx.strokeStyle = FIOLET;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(X0, Y_ZEMLI);
    ctx.lineTo(X0 + 30 * Math.cos(a), Y_ZEMLI - 30 * Math.sin(a));
    ctx.stroke();

    // след полёта
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const tt = t * k / 40;
      ctx.lineTo(X0 + vx * tt * MASHTAB, Y_ZEMLI - (vy * tt - g * tt * tt / 2) * MASHTAB);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // мяч
    const x = X0 + vx * t * MASHTAB;
    const y = Y_ZEMLI - (vy * t - g * t * t / 2) * MASHTAB;
    ctx.fillStyle = SINIY;
    svechenie(ctx, SINIY);
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, 2 * Math.PI);
    ctx.fill();
    svechenie(ctx, null);

    if (t >= tPoleta) {
      ctx.fillStyle = FIOLET;
      ctx.font = '15px sans-serif';
      ctx.fillText(chislo(vx * tPoleta, 1) + ' м', x - 20, y - 16);
    }
  });
}

// ---------- 3. Маятник ----------

function simMayatnik() {
  const holst = document.getElementById('mayatnik-holst');
  const ctx = holst.getContext('2d');
  const dlina = polzunok('mayatnik-l');
  const uskorenie = polzunok('mayatnik-g');
  const formula = document.getElementById('mayatnik-formula');

  const PX = holst.width / 2; // точка подвеса
  const PY = 20;
  const MASHTAB = 130;        // пикселей в метре
  const UGOL0 = 0.4;          // начальное отклонение, радианы (≈ 23°)
  let start = null;

  function period() {
    return 2 * Math.PI * Math.sqrt(Number(dlina.value) / Number(uskorenie.value));
  }
  function pokazatFormulu() {
    formula.innerHTML = 'T = 2π · √(l / g) = 2π · √(' + chislo(Number(dlina.value), 1) + ' / ' +
      chislo(Number(uskorenie.value), 1) + ') ≈ <b>' + chislo(period(), 2) + ' с</b>';
  }
  function zanovo() {
    start = null;
    pokazatFormulu();
  }
  dlina.addEventListener('input', zanovo);
  uskorenie.addEventListener('input', zanovo);
  pokazatFormulu();

  kazhdyyKadr(function (sek) {
    if (start === null) start = sek;
    const T = period();
    const L = Number(dlina.value) * MASHTAB;
    const ugol = UGOL0 * Math.cos(2 * Math.PI * (sek - start) / T);
    const x = PX + L * Math.sin(ugol);
    const y = PY + L * Math.cos(ugol);

    ctx.clearRect(0, 0, holst.width, holst.height);

    // потолок
    ctx.strokeStyle = SINIY;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PX - 60, PY);
    ctx.lineTo(PX + 60, PY);
    ctx.stroke();

    // дуга, по которой ходит груз
    ctx.strokeStyle = TUSKLYY;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(PX, PY, L, Math.PI / 2 - UGOL0, Math.PI / 2 + UGOL0);
    ctx.stroke();
    ctx.setLineDash([]);

    // нить и груз
    ctx.strokeStyle = TEKST;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PX, PY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = FIOLET;
    svechenie(ctx, FIOLET);
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, 2 * Math.PI);
    ctx.fill();
    svechenie(ctx, null);

    ctx.fillStyle = TEKST;
    ctx.font = '15px sans-serif';
    ctx.fillText('качаний: ' + Math.floor((sek - start) / T), 10, 24);
  });
}

// ---------- 4. Сила Архимеда ----------

function simArhimed() {
  const holst = document.getElementById('arhimed-holst');
  const ctx = holst.getContext('2d');
  const telo = polzunok('arhimed-telo');
  const zhidkost = polzunok('arhimed-zhidkost');
  const formula = document.getElementById('arhimed-formula');

  const V = 0.001;                    // кубик с ребром 10 см
  const KUBIK = 80;                   // его сторона на холсте, пикселей
  const BAK_X1 = 160, BAK_X2 = 440;
  const POVERHNOST = 110, DNO = 290;
  const PX_NA_NYUTON = 4;             // длина стрелки силы
  let verh = 10;                      // где сейчас верх кубика

  function pokazatFormulu() {
    const rt = Number(telo.value);
    const rz = Number(zhidkost.value);
    const FA = rz * g * V;
    const ves = rt * V * g;
    let vyvod;
    if (rt <= rz) {
      vyvod = 'Сила Архимеда больше веса — кубик плавает, погрузившись на ' + Math.round(rt / rz * 100) + ' %.';
    } else {
      vyvod = 'Вес больше силы Архимеда — кубик тонет.';
    }
    formula.innerHTML = 'F<sub>А</sub> = ρ<sub>ж</sub> · g · V = ' + rz + ' · 9,8 · 0,001 ≈ <b>' +
      chislo(FA, 1) + ' Н</b> (если кубик погружён целиком)<br>' +
      'вес кубика m · g = ρ<sub>т</sub> · V · g = ' + rt + ' · 0,001 · 9,8 ≈ <b>' + chislo(ves, 1) + ' Н</b><br>' + vyvod;
  }
  function zanovo() {
    verh = 10; // бросаем кубик сверху ещё раз
    pokazatFormulu();
  }
  telo.addEventListener('input', zanovo);
  zhidkost.addEventListener('input', zanovo);
  pokazatFormulu();

  kazhdyyKadr(function (sek, dt) {
    const rt = Number(telo.value);
    const rz = Number(zhidkost.value);

    // куда кубик придёт: плавает на нужной глубине или лежит на дне
    const cel = rt <= rz ? POVERHNOST - KUBIK + KUBIK * rt / rz : DNO - KUBIK;
    verh += (cel - verh) * Math.min(1, dt * 2.5);

    const pogruzheno = Math.min(Math.max((verh + KUBIK - POVERHNOST) / KUBIK, 0), 1);
    const FA = rz * g * V * pogruzheno;
    const ves = rt * g * V;
    const x = (BAK_X1 + BAK_X2) / 2 - KUBIK / 2;

    ctx.clearRect(0, 0, holst.width, holst.height);

    // жидкость и бак
    ctx.fillStyle = 'rgba(63, 169, 255, 0.15)';
    ctx.fillRect(BAK_X1, POVERHNOST, BAK_X2 - BAK_X1, DNO - POVERHNOST);
    ctx.strokeStyle = SINIY;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(BAK_X1, 40);
    ctx.lineTo(BAK_X1, DNO);
    ctx.lineTo(BAK_X2, DNO);
    ctx.lineTo(BAK_X2, 40);
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(BAK_X1, POVERHNOST);
    ctx.lineTo(BAK_X2, POVERHNOST);
    ctx.stroke();
    ctx.setLineDash([]);

    // кубик
    ctx.fillStyle = 'rgba(177, 77, 255, 0.35)';
    ctx.fillRect(x, verh, KUBIK, KUBIK);
    ctx.strokeStyle = FIOLET;
    svechenie(ctx, FIOLET);
    ctx.strokeRect(x, verh, KUBIK, KUBIK);
    svechenie(ctx, null);

    // силы из центра кубика
    const cx = x + KUBIK / 2;
    const cy = verh + KUBIK / 2;
    strelka(ctx, cx - 14, cy, ves * PX_NA_NYUTON, SINIY, 'вес');
    strelka(ctx, cx + 14, cy, -FA * PX_NA_NYUTON, FIOLET, 'F А');
  });
}

// ---------- 5. Подъёмная сила крыла ----------

function simKrylo() {
  const holst = document.getElementById('krylo-holst');
  const ctx = holst.getContext('2d');
  const skorost = polzunok('krylo-v');
  const ugol = polzunok('krylo-ugol');
  const formula = document.getElementById('krylo-formula');

  const MASSA = 1000, S = 16, RO = 1.2;
  const VES = MASSA * g;
  const X = 300;
  let y = holst.height / 2; // где сейчас крыло
  let sdvig = 0;            // для бегущих полосок воздуха

  function Cy() {
    return 0.2 + 0.1 * Number(ugol.value);
  }
  function podemnaya() {
    const v = Number(skorost.value);
    return Cy() * RO * v * v * S / 2;
  }
  function pokazatFormulu() {
    const Y = podemnaya();
    const vyvod = Y > VES ? 'Y больше веса — самолёт набирает высоту.' : 'Y меньше веса — самолёт снижается.';
    formula.innerHTML = 'Y = C<sub>y</sub> · ρ · v² · S / 2 = ' + chislo(Cy(), 1) + ' · 1,2 · ' +
      skorost.value + '² · 16 / 2 ≈ <b>' + Math.round(Y).toLocaleString('ru-RU') + ' Н</b><br>' +
      'вес самолёта m · g = <b>9 800 Н</b>. ' + vyvod;
  }
  skorost.addEventListener('input', pokazatFormulu);
  ugol.addEventListener('input', pokazatFormulu);
  pokazatFormulu();

  kazhdyyKadr(function (sek, dt) {
    const v = Number(skorost.value);
    const Y = podemnaya();

    // лишняя сила поднимает крыло, нехватка — опускает
    y -= (Y - VES) / VES * 60 * dt;
    y = Math.min(Math.max(y, 60), holst.height - 60);
    sdvig = (sdvig + v * 3 * dt) % 60;

    ctx.clearRect(0, 0, holst.width, holst.height);

    // встречный воздух: полоски бегут справа налево
    ctx.strokeStyle = TUSKLYY;
    ctx.lineWidth = 1.5;
    for (let ryad = 30; ryad < holst.height; ryad += 40) {
      for (let x = -sdvig; x < holst.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, ryad);
        ctx.lineTo(x + 30, ryad);
        ctx.stroke();
      }
    }

    // профиль крыла, нос справа, задран на угол атаки
    ctx.save();
    ctx.translate(X, y);
    ctx.rotate(-Number(ugol.value) * Math.PI / 180);
    ctx.beginPath();
    ctx.moveTo(90, 0);
    ctx.bezierCurveTo(70, -24, -20, -16, -90, 0);
    ctx.bezierCurveTo(-20, 4, 70, 10, 90, 0);
    ctx.fillStyle = 'rgba(177, 77, 255, 0.35)';
    ctx.fill();
    ctx.strokeStyle = FIOLET;
    ctx.lineWidth = 2;
    svechenie(ctx, FIOLET);
    ctx.stroke();
    svechenie(ctx, null);
    ctx.restore();

    strelka(ctx, X - 10, y, -Math.min(Y / VES * 60, y - 10), FIOLET, 'Y');
    strelka(ctx, X + 10, y, 60, SINIY, 'вес');

    ctx.fillStyle = TEKST;
    ctx.font = '15px sans-serif';
    ctx.fillText(Y > VES ? 'набирает высоту ↑' : 'снижается ↓', 10, 24);
  });
}

// ---------- 6. Фотоэффект ----------

function simFoto() {
  const holst = document.getElementById('foto-holst');
  const ctx = holst.getContext('2d');
  const lyambda = polzunok('foto-lambda');
  const metall = document.getElementById('foto-metall');
  const formula = document.getElementById('foto-formula');

  const LAMPA = { x: 60, y: 60 };
  const PLASTINA_X = 420, PLASTINA_Y1 = 80, PLASTINA_Y2 = 260;
  const SKOROST_FOTONA = 250; // пикселей в секунду
  let fotony = [];
  let elektrony = [];
  let doFotona = 0;

  function energiyaFotona() {
    return 1240 / Number(lyambda.value);
  }
  function cvetSveta(l) {
    if (l < 380) return 'ультрафиолет (глазом не видно)';
    if (l < 450) return 'фиолетовый';
    if (l < 485) return 'синий';
    if (l < 500) return 'голубой';
    if (l < 565) return 'зелёный';
    if (l < 590) return 'жёлтый';
    if (l < 625) return 'оранжевый';
    return 'красный';
  }
  function pokazatFormulu() {
    const l = Number(lyambda.value);
    const E = energiyaFotona();
    const A = Number(metall.value);
    let vyvod;
    if (E > A) {
      vyvod = 'h · ν = A + E<sub>к</sub> → E<sub>к</sub> = ' + chislo(E, 2) + ' − ' + chislo(A, 1) +
        ' ≈ <b>' + chislo(E - A, 2) + ' эВ</b>. Электроны вылетают.';
    } else {
      vyvod = chislo(E, 2) + ' эВ меньше A = ' + chislo(A, 1) + ' эВ — <b>электроны не вылетают</b>.';
    }
    formula.innerHTML = 'Свет: ' + cvetSveta(l) + '<br>' +
      'E = h · ν ≈ 1240 / λ = 1240 / ' + l + ' ≈ <b>' + chislo(E, 2) + ' эВ</b><br>' + vyvod;
  }
  lyambda.addEventListener('input', pokazatFormulu);
  metall.addEventListener('change', pokazatFormulu);
  pokazatFormulu();

  // фотон — короткая волна; чем меньше λ, тем чаще изгибы
  function foton(f) {
    const dx = f.cel.x - LAMPA.x;
    const dy = f.cel.y - LAMPA.y;
    const d = Math.hypot(dx, dy);
    const ux = dx / d, uy = dy / d;
    const shag = Number(lyambda.value) / 40;
    ctx.beginPath();
    for (let k = 0; k <= 24; k++) {
      const vdol = -k;
      const poperek = 4 * Math.sin(2 * Math.PI * vdol / shag);
      ctx.lineTo(f.x + ux * vdol - uy * poperek, f.y + uy * vdol + ux * poperek);
    }
    ctx.stroke();
  }

  kazhdyyKadr(function (sek, dt) {
    const E = energiyaFotona();
    const A = Number(metall.value);

    // новые фотоны из лампы
    doFotona -= dt;
    if (doFotona <= 0) {
      doFotona = 0.15;
      const cel = { x: PLASTINA_X, y: PLASTINA_Y1 + Math.random() * (PLASTINA_Y2 - PLASTINA_Y1) };
      fotony.push({ x: LAMPA.x, y: LAMPA.y, cel: cel });
    }

    // фотоны летят к пластине; долетел — может выбить электрон
    fotony = fotony.filter(function (f) {
      const dx = f.cel.x - f.x;
      const dy = f.cel.y - f.y;
      const d = Math.hypot(dx, dy);
      const shag = SKOROST_FOTONA * dt;
      if (d <= shag) {
        if (E > A) {
          const napr = Math.PI * (0.75 + Math.random() * 0.5); // влево, с разбросом
          const v = 120 * Math.sqrt(E - A);
          elektrony.push({ x: f.cel.x, y: f.cel.y, vx: v * Math.cos(napr), vy: v * Math.sin(napr) });
        }
        return false;
      }
      f.x += dx / d * shag;
      f.y += dy / d * shag;
      return true;
    });

    elektrony = elektrony.filter(function (e) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      return e.x > -10 && e.x < holst.width + 10 && e.y > -10 && e.y < holst.height + 10;
    });

    ctx.clearRect(0, 0, holst.width, holst.height);

    // лампа
    ctx.fillStyle = FIOLET;
    svechenie(ctx, FIOLET);
    ctx.beginPath();
    ctx.arc(LAMPA.x, LAMPA.y, 16, 0, 2 * Math.PI);
    ctx.fill();

    // фотоны
    ctx.strokeStyle = FIOLET;
    ctx.lineWidth = 2;
    fotony.forEach(foton);

    // электроны
    ctx.fillStyle = SINIY;
    svechenie(ctx, SINIY);
    elektrony.forEach(function (e) {
      ctx.beginPath();
      ctx.arc(e.x, e.y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });
    svechenie(ctx, null);

    // пластина металла
    ctx.fillStyle = 'rgba(63, 169, 255, 0.3)';
    ctx.fillRect(PLASTINA_X, PLASTINA_Y1, 14, PLASTINA_Y2 - PLASTINA_Y1);
    ctx.strokeStyle = SINIY;
    ctx.strokeRect(PLASTINA_X, PLASTINA_Y1, 14, PLASTINA_Y2 - PLASTINA_Y1);
    ctx.fillStyle = TEKST;
    ctx.font = '15px sans-serif';
    ctx.fillText(metall.options[metall.selectedIndex].text.split(' (')[0], PLASTINA_X + 22, 170);
    ctx.fillText('лампа', LAMPA.x - 20, LAMPA.y + 36);
    if (E <= A) {
      ctx.fillStyle = FIOLET;
      ctx.fillText('энергии фотона не хватает', 140, 285);
    }
  });
}

simMashina();
simBrosok();
simMayatnik();
simArhimed();
simKrylo();
simFoto();
