document.addEventListener("DOMContentLoaded", () => {
  // 1. 隨機數字
  const randMin = document.getElementById("randMin");
  const randMax = document.getElementById("randMax");
  const genRandNumBtn = document.getElementById("genRandNumBtn");
  const randNumResult = document.getElementById("randNumResult");

  genRandNumBtn.addEventListener("click", () => {
    const min = parseInt(randMin.value, 10);
    const max = parseInt(randMax.value, 10);

    if (isNaN(min) || isNaN(max)) {
      alert("請輸入有效的整數！");
      return;
    }
    if (min > max) {
      alert("最小值不可大於最大值！");
      return;
    }

    const num = Math.floor(Math.random() * (max - min + 1)) + min;
    randNumResult.textContent = num;
  });

  // 2. 名單抽籤
  const drawListInput = document.getElementById("drawListInput");
  const removeWinnerCheck = document.getElementById("removeWinnerCheck");
  const drawLotBtn = document.getElementById("drawLotBtn");
  const drawLotResult = document.getElementById("drawLotResult");

  drawLotBtn.addEventListener("click", () => {
    const items = drawListInput.value
      .split(/\n/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (items.length === 0) {
      alert("請先輸入至少一個抽籤項目！");
      return;
    }

    const randomIndex = Math.floor(Math.random() * items.length);
    const winner = items[randomIndex];
    drawLotResult.textContent = `🎉 ${winner}`;

    if (removeWinnerCheck.checked) {
      items.splice(randomIndex, 1);
      drawListInput.value = items.join("\n");
    }
  });

  // 3. 隨機選擇器
  const choiceListInput = document.getElementById("choiceListInput");
  const pickChoiceBtn = document.getElementById("pickChoiceBtn");
  const pickChoiceResult = document.getElementById("pickChoiceResult");
  const tagBtns = document.querySelectorAll(".tag-btn");

  const presets = {
    food: "牛肉麵\n日式拉麵\n健康水煮餐\n咖哩飯\n義大利麵\n泰式料理",
    weekend: "淡水看夕陽\n華山文創看展\n陽明山踏青\n居家閱讀與超慢跑\n咖啡廳放空"
  };

  tagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset;
      if (presets[key]) choiceListInput.value = presets[key];
    });
  });

  pickChoiceBtn.addEventListener("click", () => {
    const options = choiceListInput.value
      .split(/[\n,，]/)
      .map((opt) => opt.trim())
      .filter((opt) => opt.length > 0);

    if (options.length === 0) {
      alert("請輸入至少一個選項！");
      return;
    }

    const chosen = options[Math.floor(Math.random() * options.length)];
    pickChoiceResult.textContent = `✨ ${chosen}`;
  });
});