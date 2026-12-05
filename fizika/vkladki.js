// Переключение вкладок «Формулы» и «Симуляции».
// Старая вкладка плавно исчезает, потом новая плавно появляется (см. .vkladka в style.css).

const knopki = document.querySelectorAll('.knopka-vkladki');
const POLOVINA = 250; // мс: столько длится исчезание и столько же появление
let idetSmena = false; // пока идёт смена, новые нажатия не принимаем

knopki.forEach(function (knopka) {
  knopka.addEventListener('click', function () {
    const novaya = document.getElementById(knopka.dataset.vkladka);
    const staraya = document.querySelector('.vkladka.aktivnaya');
    if (novaya === staraya || idetSmena) return;

    idetSmena = true;
    knopki.forEach(function (k) {
      k.classList.toggle('vybrana', k === knopka);
    });

    staraya.classList.remove('vidna');
    setTimeout(function () {
      staraya.classList.remove('aktivnaya');
      novaya.classList.add('aktivnaya');
      void novaya.offsetWidth; // браузер сначала рисует вкладку прозрачной, иначе не будет плавности
      novaya.classList.add('vidna');
      idetSmena = false;
    }, POLOVINA);
  });
});
