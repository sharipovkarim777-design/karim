// Демонстрационный каталог. Цены указаны условно и нужны для работы учебного алгоритма.
const catalog = {
  cpu: [
    {name:"AMD Ryzen 5 5500", price:8500, score:62, platform:"AM4", watts:65},
    {name:"AMD Ryzen 5 5600", price:10500, score:76, platform:"AM4", watts:65},
    {name:"AMD Ryzen 7 5700X", price:14500, score:88, platform:"AM4", watts:65},
    {name:"Intel Core i5-12400F", price:11500, score:78, platform:"LGA1700", watts:65}
  ],
  gpu: [
    {name:"Radeon RX 6600 8 ГБ", price:19000, score:65, watts:132},
    {name:"GeForce RTX 3060 12 ГБ", price:25000, score:76, watts:170},
    {name:"Radeon RX 7600 8 ГБ", price:28500, score:84, watts:165},
    {name:"GeForce RTX 4060 8 ГБ", price:31000, score:88, watts:115},
    {name:"GeForce RTX 4070 12 ГБ", price:52000, score:115, watts:200}
  ],
  ram: [
    {name:"16 ГБ DDR4 (2×8)", price:4500, score:10, type:"DDR4"},
    {name:"32 ГБ DDR4 (2×16)", price:8000, score:15, type:"DDR4"}
  ],
  board: [
    {name:"Материнская плата B550M", price:7500, platform:"AM4", ram:"DDR4"},
    {name:"Материнская плата A520M", price:6000, platform:"AM4", ram:"DDR4"},
    {name:"Материнская плата B660M", price:9500, platform:"LGA1700", ram:"DDR4"}
  ],
  psu: [
    {name:"Блок питания 550 Вт", price:4500, watts:550},
    {name:"Блок питания 650 Вт", price:6000, watts:650},
    {name:"Блок питания 750 Вт", price:7500, watts:750}
  ],
  ssd: [
    {name:"SSD 500 ГБ", price:3500, score:3},
    {name:"SSD 1 ТБ", price:5500, score:5}
  ],
  case: [
    {name:"Корпус с вентиляцией", price:4000},
    {name:"Корпус с 3 вентиляторами", price:5500}
  ]
};

const budget = document.getElementById("budget");
const range = document.getElementById("budgetRange");
budget.addEventListener("input", () => { if(budget.value) range.value = Math.max(25000, Math.min(200000, +budget.value)); });
range.addEventListener("input", () => budget.value = range.value);
document.getElementById("buildBtn").addEventListener("click", buildPC);

function buildPC() {
  const limit = Number(budget.value);
  const result = document.getElementById("result");
  if(!Number.isFinite(limit) || limit < 25000) {
    result.classList.remove("hidden");
    result.innerHTML = "<h3>Укажи бюджет от 25 000 ₽</h3>";
    return;
  }
  let best = null;
  // Перебираем комбинации деталей и проверяем платформу, тип памяти и мощность БП.
  for(const cpu of catalog.cpu)
  for(const gpu of catalog.gpu)
  for(const ram of catalog.ram)
  for(const board of catalog.board)
  for(const psu of catalog.psu)
  for(const ssd of catalog.ssd)
  for(const pcCase of catalog.case) {
    if(cpu.platform !== board.platform || ram.type !== board.ram) continue;
    const requiredPower = Math.ceil((cpu.watts + gpu.watts + 100) * 1.35);
    if(psu.watts < requiredPower) continue;
    const parts = [
      ["Процессор",cpu],["Видеокарта",gpu],["Оперативная память",ram],
      ["Материнская плата",board],["Блок питания",psu],["SSD",ssd],["Корпус",pcCase]
    ];
    const cost = parts.reduce((sum,item)=>sum+item[1].price,0);
    if(cost > limit) continue;
    // Условный балл: видеокарта имеет наибольший вес для игрового ПК.
    const performance = gpu.score*1.6 + cpu.score + ram.score + ssd.score;
    if(!best || performance > best.performance || (performance === best.performance && cost < best.cost)) {
      best = {parts,cost,performance};
    }
  }
  result.classList.remove("hidden");
  if(!best) {
    result.innerHTML = "<h3>Не удалось найти сборку</h3><p class='result-note'>Попробуй увеличить бюджет. Минимальная сумма зависит от выбранного набора деталей.</p>";
    return;
  }
  const percent = Math.round(best.cost/limit*100);
  result.innerHTML = `
    <div class="result-top">
      <div><div class="eyebrow">ОПТИМАЛЬНЫЙ ВАРИАНТ</div><h3>Твоя игровая сборка</h3></div>
      <div class="total">${best.cost.toLocaleString("ru-RU")} ₽</div>
    </div>
    <div class="parts">${best.parts.map(([category,item])=>`
      <div class="part"><small>${category}</small><strong>${item.name}</strong><b>${item.price.toLocaleString("ru-RU")} ₽</b></div>
    `).join("")}</div>
    <p class="result-note">Использовано ${percent}% бюджета. Условный балл производительности: ${best.performance.toFixed(1)}. Алгоритм перебрал варианты, исключил несовместимые комбинации и выбрал сборку с максимальным баллом в пределах указанной суммы. Перед реальной покупкой нужно отдельно проверить размеры корпуса, разъёмы и актуальные цены.</p>`;
  result.scrollIntoView({behavior:"smooth",block:"start"});
}
