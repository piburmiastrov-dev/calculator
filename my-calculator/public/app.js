function calculateImportCost(params) {
  // Извлекаем значения с проверкой на наличие
  const {
    c4 = 1400, c8 = 230, c9 = 4, c11 = 18, c15 = 150, c17 = 1100,
    c25 = 65000, c26 = 5000, c27 = 15000, c28 = 26500, c29 = 26500,
    c30 = 35000, c31 = 15000, c32 = 15000, c33 = 0, c34 = 0, c36 = 100000,
    c45 = 80, c46 = 80, c47 = 80
  } = params;

  // 1. Рассчет массы и объема
  const C10 = c8 * c9;       // Масса паллета (кг)
  const C12 = C10 * c11;     // Общая масса партии (кг)
  const tons = C12 / 1000;   // Масса в тоннах

  // 2. Расчет морского фрахта
  const C16 = c15 / tons;    // Услуги порта отправки ($/t)
  const C18 = c17 / tons;    // Морской фрахт ($/t)

  // 3. Расчет таможенных платежей
  const D21 = (c4 + C18) * 0.1;    // Пошлина ($/t)
  const D22 = (c4 + C18 + D21) * 0.2; // НДС ($/t)

  // 4. Расчет ТЭО расходов
  const calcTeo = (valueRub, rate) => ({
    rubT: valueRub / tons,         // Руб/т
    usdT: (valueRub / tons) / rate // $/т
  });

  const teo = {
    E25: calcTeo(c25, c47), // Выгрузка
    E26: calcTeo(c26, c47), // Экспедирование
    E27: calcTeo(c27, c47), // Декларирование
    E28: calcTeo(c28, c47), // МИДК
    E29: calcTeo(c29, c47), // Взвешивание
    E30: calcTeo(c30, c47), // Досмотр
    E31: calcTeo(c31, c47), // Вывоз на терминал
    E32: calcTeo(c32, c47), // Перегрузка
    E33: calcTeo(c33, c47), // Хранение
    E34: calcTeo(c34, c47), // Демередж
    E36: calcTeo(c36, c47)  // Доставка
  };

  // 5. Расчет стоимости партии
  const C5 = c4 * tons; // Стоимость партии FOB ($)

  // 6. Расчет услуг платежного агента
  const agentBase = (C5 * 0.0036) * c45; // 0.36% от стоимости партии
  const C35 = (agentBase < 50000 ? 50000 : agentBase) * 1.2;
  const E35 = {
    rubT: C35 / tons,
    usdT: (C35 / tons) / c45
  };

  // 7. Итоговая себестоимость (C38 в Excel)
  const teoSum = Object.values(teo).reduce((sum, item) => sum + item.usdT, 0);
  const portCostPerTon = c4 + C16 + C18 + D21 + D22 + teoSum + E35.usdT;

  // 8. Формируем результат для Excel-подобного вывода
  const excelResult = {
    // Основные параметры
    "A1": "РАСЧЕТ СЕБЕСТОИМОСТИ ИМПОРТА",
    "C4": c4,
    "C12": C12,
    "C16": C16,
    "C18": C18,
    "D21": D21,
    "D22": D22,
    
    // ТЭО расходы
    "E25": teo.E25.usdT,
    "E26": teo.E26.usdT,
    "E27": teo.E27.usdT,
    "E28": teo.E28.usdT,
    "E29": teo.E29.usdT,
    "E30": teo.E30.usdT,
    "E31": teo.E31.usdT,
    "E32": teo.E32.usdT,
    "E33": teo.E33.usdT,
    "E34": teo.E34.usdT,
    "E35": E35.usdT,
    "E36": teo.E36.usdT,
    
    // ИТОГ - ячейка C41
    "C41": portCostPerTon
  };

  return {
    // Детализированные результаты
    totalWeight: C12,
    totalTons: tons,
    portCostPerTon,
    totalPortCost: portCostPerTon * tons,
    
    // Результат в Excel-формате
    excelResult
  };
}

// Пример использования
const userInput = {
  c4: 1400,
  c8: 230,
  c9: 4,
  c11: 18,
  c47: 80
  // ... другие параметры при необходимости
};

const result = calculateImportCost(userInput);

// Выводим результат для ячейки C41
console.log("Себестоимость в порту (РФ), $/t:", result.excelResult.C41.toFixed(2));

// Вывод всех результатов в Excel-подобном формате
console.log("\nРезультаты расчетов в формате Excel:");
for (const [cell, value] of Object.entries(result.excelResult)) {
  console.log(`Ячейка ${cell}: ${typeof value === 'number' ? value.toFixed(2) : value}`);
}