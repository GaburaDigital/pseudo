// gerar-qr.mjs — QR code do endereço do site para o README (docs/qrcode.png).
// Rode à mão se o endereço mudar: node site/gerar-qr.mjs
import QRCode from "qrcode";
await QRCode.toFile(new URL("../docs/qrcode.png", import.meta.url).pathname, "https://gaburadigital.github.io/pseudo/", {
  width: 360, margin: 2, color: { dark: "#0c1a24", light: "#ffffff" }, errorCorrectionLevel: "M",
});
console.log("docs/qrcode.png");
