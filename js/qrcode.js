document.addEventListener("DOMContentLoaded", () => {
  const qrTextInput = document.getElementById("qrTextInput");
  const generateQrBtn = document.getElementById("generateQrBtn");
  const clearQrBtn = document.getElementById("clearQrBtn");
  const qrOutputArea = document.getElementById("qrOutputArea");
  const qrCanvasContainer = document.getElementById("qrCanvasContainer");
  const downloadQrBtn = document.getElementById("downloadQrBtn");

  generateQrBtn.addEventListener("click", () => {
    const text = qrTextInput.value.trim();
    if (!text) {
      alert("請輸入網址或文字內容！");
      return;
    }

    qrCanvasContainer.innerHTML = "";
    new QRCode(qrCanvasContainer, {
      text: text,
      width: 220,
      height: 220,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });

    qrOutputArea.classList.remove("hidden");
  });

  clearQrBtn.addEventListener("click", () => {
    qrTextInput.value = "";
    qrCanvasContainer.innerHTML = "";
    qrOutputArea.classList.add("hidden");
  });

  downloadQrBtn.addEventListener("click", () => {
    const canvas = qrCanvasContainer.querySelector("canvas");
    const img = qrCanvasContainer.querySelector("img");

    let dataUrl = "";
    if (canvas) {
      dataUrl = canvas.toDataURL("image/png");
    } else if (img && img.src) {
      dataUrl = img.src;
    }

    if (!dataUrl) return;

    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `qrcode-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});