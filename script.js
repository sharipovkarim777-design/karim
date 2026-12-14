// Каталог демонстрационный. Цены ориентировочные, редактируй их в этом файле.
const catalog = {
  cpu: [
    {name:"AMD Ryzen 3 3200G",price:5500,score:35,platform:"AM4",watts:65,igpu:true},
    {name:"AMD Ryzen 5 4600G",price:8500,score:58,platform:"AM4",watts:65,igpu:true},
    {name:"AMD Ryzen 5 5500",price:9500,score:65,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 5 5600",price:12500,score:78,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 7 5700X",price:18500,score:92,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 7 5800X3D",price:35000,score:112,platform:"AM4",watts:105,igpu:false},
    {name:"Intel Core i3-12100F",price:9500,score:65,platform:"LGA1700",watts:60,igpu:false},
    {name:"Intel Core i5-12400F",price:14000,score:82,platform:"LGA1700",watts:65,igpu:false},
    {name:"Intel Core i5-13600KF",price:27000,score:112,platform:"LGA1700",watts:125,igpu:false}
  ],
  gpu: [
    {name:"GeForce GTX 1650 4 ГБ",price:14000,score:42,watts:75},
    {name:"Radeon RX 6600 8 ГБ",price:22000,score:67,watts:132},
    {name:"GeForce RTX 3060 12 ГБ",price:30000,score:78,watts:170},
    {name:"Radeon RX 7600 8 ГБ",price:33000,score:85,watts:165},
    {name:"GeForce RTX 4060 8 ГБ",price:36000,score:90,watts:115},
    {name:"GeForce RTX 4070 SUPER 12 ГБ",price:65000,score:125,watts:220},
    {name:"GeForce RTX 4080 SUPER 16 ГБ",price:100000,score:160,watts:320}
  ],
  ram: [
    {name:"8 ГБ DDR4 3200 МГц",price:4000,score:4,type:"DDR4"},
    {name:"16 ГБ DDR4 3200 МГц (2×8)",price:10000,score:10,type:"DDR4"},
    {name:"32 ГБ DDR4 3200 МГц (2×16)",price:18000,score:17,type:"DDR4"},
    {name:"64 ГБ DDR4 3200 МГц (2×32)",price:32000,score:22,type:"DDR4"}
  ],
  board: [
    {name:"Материнская плата A320M",price:4500,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата A520M",price:6000,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата B550M",price:9000,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата H610M",price:7000,platform:"LGA1700",ram:"DDR4"},
    {name:"Материнская плата B760M",price:12500,platform:"LGA1700",ram:"DDR4"}
  ],
  psu: [
    {name:"Блок питания 450 Вт",price:4000,watts:450},
    {name:"Блок питания 550 Вт",price:5500,watts:550},
    {name:"Блок питания 650 Вт",price:8000,watts:650},
    {name:"Блок питания 750 Вт",price:11000,watts:750},
    {name:"Блок питания 850 Вт",price:14500,watts:850},
    {name:"Блок питания 1000 Вт",price:19000,watts:1000}
  ],
  ssd: [
    {name:"SSD 256 ГБ",price:2500,score:2},
    {name:"SSD 500 ГБ",price:5500,score:4},
    {name:"SSD 1 ТБ",price:10500,score:7},
    {name:"SSD 2 ТБ",price:19000,score:10}
  ],
  case: [
    {name:"Базовый корпус",price:3000},
    {name:"Корпус с вентиляторами",price:6000},
    {name:"Просторный корпус с хорошим охлаждением",price:10000}
  ]
};

const budget=document.getElementById("budget");
const range=document.getElementById("budgetRange");
budget.addEventListener("input",()=>{if(budget.value)range.value=Math.max(25000,Math.min(200000,+budget.value));});
range.addEventListener("input",()=>budget.value=range.value);
document.getElementById("buildBtn").addEventListener("click",buildPC);

function buildPC(){
  const limit=Number(budget.value),result=document.getElementById("result");
  if(!Number.isFinite(limit)||limit<25000||limit>200000){
    result.classList.remove("hidden");
    result.innerHTML="<h3>Укажи бюджет от 25 000 до 200 000 ₽</h3>";return;
  }
  let best=null;
  for(const cpu of catalog.cpu)for(const board of catalog.board){
    if(cpu.platform!==board.platform)continue;
    for(const ram of catalog.ram){
      if(ram.type!==board.ram)continue;
      const gpuOptions=cpu.igpu?[null,...catalog.gpu]:catalog.gpu;
      for(const gpu of gpuOptions)for(const psu of catalog.psu)
      for(const ssd of catalog.ssd)for(const pcCase of catalog.case){
        const needed=Math.ceil((cpu.watts+(gpu?gpu.watts:0)+100)*1.35);
        if(psu.watts<needed)continue;
        const parts=[
          ["Процессор",cpu],
          ["Видеокарта",gpu||{name:"Встроенная графика процессора",price:0}],
          ["Оперативная память",ram],["Материнская плата",board],
          ["Блок питания",psu],["SSD",ssd],["Корпус",pcCase]
        ];
        const cost=parts.reduce((s,p)=>s+p[1].price,0);
        if(cost>limit)continue;
        const performance=(gpu?gpu.score:18)*1.8+cpu.score+ram.score+ssd.score;
        const valueScore=performance+(cost/limit)*4;
        if(!best||valueScore>best.valueScore)best={parts,cost,performance,valueScore};
      }
    }
  }
  result.classList.remove("hidden");
  if(!best){
    result.innerHTML="<h3>Не удалось найти сборку</h3><p class='result-note'>Попробуй увеличить бюджет. В самых дешёвых вариантах используется встроенная графика процессора.</p>";return;
  }
  const percent=Math.round(best.cost/limit*100);
  result.innerHTML=`
    <div class="result-top"><div><div class="eyebrow">ОПТИМАЛЬНЫЙ ВАРИАНТ</div><h3>Твоя игровая сборка</h3></div><div class="total">${best.cost.toLocaleString("ru-RU")} ₽</div></div>
    <div class="parts">${best.parts.map(([category,item])=>`<div class="part"><small>${category}</small><strong>${item.name}</strong><b>${item.price.toLocaleString("ru-RU")} ₽</b></div>`).join("")}</div>
    <p class="result-note">Использовано ${percent}% бюджета. Остаток: ${(limit-best.cost).toLocaleString("ru-RU")} ₽. Условный балл производительности: ${best.performance.toFixed(1)}. Проверены платформа процессора и платы, тип памяти и достаточность мощности БП. Бюджетные сборки могут использовать встроенную графику, которая подходит только для нетребовательных игр. Цены ориентировочные — перед покупкой проверь актуальные предложения.</p>`;
  result.scrollIntoView({behavior:"smooth",block:"start"});
}
// Каталог демонстрационный. Цены ориентировочные, редактируй их в этом файле.
const catalog = {
  cpu: [
    {name:"AMD Ryzen 3 3200G",price:5500,score:35,platform:"AM4",watts:65,igpu:true},
    {name:"AMD Ryzen 5 4600G",price:8500,score:58,platform:"AM4",watts:65,igpu:true},
    {name:"AMD Ryzen 5 5500",price:9500,score:65,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 5 5600",price:12500,score:78,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 7 5700X",price:18500,score:92,platform:"AM4",watts:65,igpu:false},
    {name:"AMD Ryzen 7 5800X3D",price:35000,score:112,platform:"AM4",watts:105,igpu:false},
    {name:"Intel Core i3-12100F",price:9500,score:65,platform:"LGA1700",watts:60,igpu:false},
    {name:"Intel Core i5-12400F",price:14000,score:82,platform:"LGA1700",watts:65,igpu:false},
    {name:"Intel Core i5-13600KF",price:27000,score:112,platform:"LGA1700",watts:125,igpu:false}
  ],
  gpu: [
    {name:"GeForce GTX 1650 4 ГБ",price:14000,score:42,watts:75},
    {name:"Radeon RX 6600 8 ГБ",price:22000,score:67,watts:132},
    {name:"GeForce RTX 3060 12 ГБ",price:30000,score:78,watts:170},
    {name:"Radeon RX 7600 8 ГБ",price:33000,score:85,watts:165},
    {name:"GeForce RTX 4060 8 ГБ",price:36000,score:90,watts:115},
    {name:"GeForce RTX 4070 SUPER 12 ГБ",price:65000,score:125,watts:220},
    {name:"GeForce RTX 4080 SUPER 16 ГБ",price:100000,score:160,watts:320}
  ],
  ram: [
    {name:"8 ГБ DDR4 3200 МГц",price:4000,score:4,type:"DDR4"},
    {name:"16 ГБ DDR4 3200 МГц (2×8)",price:10000,score:10,type:"DDR4"},
    {name:"32 ГБ DDR4 3200 МГц (2×16)",price:18000,score:17,type:"DDR4"},
    {name:"64 ГБ DDR4 3200 МГц (2×32)",price:32000,score:22,type:"DDR4"}
  ],
  board: [
    {name:"Материнская плата A320M",price:4500,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата A520M",price:6000,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата B550M",price:9000,platform:"AM4",ram:"DDR4"},
    {name:"Материнская плата H610M",price:7000,platform:"LGA1700",ram:"DDR4"},
    {name:"Материнская плата B760M",price:12500,platform:"LGA1700",ram:"DDR4"}
  ],
  psu: [
    {name:"Блок питания 450 Вт",price:4000,watts:450},
    {name:"Блок питания 550 Вт",price:5500,watts:550},
    {name:"Блок питания 650 Вт",price:8000,watts:650},
    {name:"Блок питания 750 Вт",price:11000,watts:750},
    {name:"Блок питания 850 Вт",price:14500,watts:850},
    {name:"Блок питания 1000 Вт",price:19000,watts:1000}
  ],
  ssd: [
    {name:"SSD 256 ГБ",price:2500,score:2},
    {name:"SSD 500 ГБ",price:5500,score:4},
    {name:"SSD 1 ТБ",price:10500,score:7},
    {name:"SSD 2 ТБ",price:19000,score:10}
  ],
  case: [
    {name:"Базовый корпус",price:3000},
    {name:"Корпус с вентиляторами",price:6000},
    {name:"Просторный корпус с хорошим охлаждением",price:10000}
  ]
};

const budget=document.getElementById("budget");
const range=document.getElementById("budgetRange");
budget.addEventListener("input",()=>{if(budget.value)range.value=Math.max(25000,Math.min(200000,+budget.value));});
range.addEventListener("input",()=>budget.value=range.value);
document.getElementById("buildBtn").addEventListener("click",buildPC);

function buildPC(){
  const limit=Number(budget.value),result=document.getElementById("result");
  if(!Number.isFinite(limit)||limit<25000||limit>200000){
    result.classList.remove("hidden");
    result.innerHTML="<h3>Укажи бюджет от 25 000 до 200 000 ₽</h3>";return;
  }
  let best=null;
  for(const cpu of catalog.cpu)for(const board of catalog.board){
    if(cpu.platform!==board.platform)continue;
    for(const ram of catalog.ram){
      if(ram.type!==board.ram)continue;
      const gpuOptions=cpu.igpu?[null,...catalog.gpu]:catalog.gpu;
      for(const gpu of gpuOptions)for(const psu of catalog.psu)
      for(const ssd of catalog.ssd)for(const pcCase of catalog.case){
        const needed=Math.ceil((cpu.watts+(gpu?gpu.watts:0)+100)*1.35);
        if(psu.watts<needed)continue;
        const parts=[
          ["Процессор",cpu],
          ["Видеокарта",gpu||{name:"Встроенная графика процессора",price:0}],
          ["Оперативная память",ram],["Материнская плата",board],
          ["Блок питания",psu],["SSD",ssd],["Корпус",pcCase]
        ];
        const cost=parts.reduce((s,p)=>s+p[1].price,0);
        if(cost>limit)continue;
        const performance=(gpu?gpu.score:18)*1.8+cpu.score+ram.score+ssd.score;
        const valueScore=performance+(cost/limit)*4;
        if(!best||valueScore>best.valueScore)best={parts,cost,performance,valueScore};
      }
    }
  }
  result.classList.remove("hidden");
  if(!best){
    result.innerHTML="<h3>Не удалось найти сборку</h3><p class='result-note'>Попробуй увеличить бюджет. В самых дешёвых вариантах используется встроенная графика процессора.</p>";return;
  }
  const percent=Math.round(best.cost/limit*100);
  result.innerHTML=`
    <div class="result-top"><div><div class="eyebrow">ОПТИМАЛЬНЫЙ ВАРИАНТ</div><h3>Твоя игровая сборка</h3></div><div class="total">${best.cost.toLocaleString("ru-RU")} ₽</div></div>
    <div class="parts">${best.parts.map(([category,item])=>`<div class="part"><small>${category}</small><strong>${item.name}</strong><b>${item.price.toLocaleString("ru-RU")} ₽</b></div>`).join("")}</div>
    <p class="result-note">Использовано ${percent}% бюджета. Остаток: ${(limit-best.cost).toLocaleString("ru-RU")} ₽. Условный балл производительности: ${best.performance.toFixed(1)}. Проверены платформа процессора и платы, тип памяти и достаточность мощности БП. Бюджетные сборки могут использовать встроенную графику, которая подходит только для нетребовательных игр. Цены ориентировочные — перед покупкой проверь актуальные предложения.</p>`;
  result.scrollIntoView({behavior:"smooth",block:"start"});
}
