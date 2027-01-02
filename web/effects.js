import { visualStudy } from "./studies.js";
// 按归一化时间采样。拖动、实时播放和录制共用同一帧计算。
export function renderStudy(c, id, m, r, t, next, travel = false) {
  const size = c.canvas.width;
  c.scale(size / 500, size / 500);
  const still = () => c.drawImage(m, 0, 0, 500, 500);
  const line = (a, b, u, v) => {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(u, v);
    c.stroke();
  };
  const dot = (x, y, d) => {
    c.beginPath();
    c.arc(x, y, d, 0, Math.PI * 2);
    c.fill();
  };
  const tint = (a, b) => {
    let g = c.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, 500, 500);
  };
  switch (id) {
    case "v3": {
      tint("#151434", "#291348");
      c.globalCompositeOperation = "lighter";
      const q = Math.min(t / 0.85, 1),
        u = 1 - (1 - q) ** 3;
      for (let i = 0; i < 650; i++) {
        const a = i * 2.39996,
          phase = a + (1 - u) * (1 + 7 * r),
          rad =
            (1 - u) * (260 + 130 * Math.cos(i * 23)) +
            u *
              (55 + 136 * Math.abs(Math.sin(3 * a))) *
              (0.62 + 0.38 * Math.sin(i * 37));
        c.fillStyle = i % 3 ? "#fb659eaa" : "#ffc267aa";
        dot(
          250 + rad * Math.cos(phase),
          250 + rad * Math.sin(phase),
          1 + (i % 4) * 0.46,
        );
      }
      break;
    }
    case "v4": {
      still();
      c.fillStyle = "#10224d88";
      c.fillRect(0, 0, 500, 500);
      const n = Math.floor(2 + 9 * r);
      for (let i = 0; i < n; i++) {
        let age = (t + i / n) % 1;
        c.lineWidth = 1 + 6 * (1 - age);
        c.strokeStyle = "rgba(247,251,255," + (1 - age) ** 2 + ")";
        c.beginPath();
        c.ellipse(250, 320, age * 410, age * 132, 0, 0, 7);
        c.stroke();
      }
      break;
    }
    case "v5": {
      tint("#fff2ce", "#ff9665");
      c.fillStyle = "#9a3e36";
      c.fillRect(0, 420, 500, 80);
      if (travel) c.translate(360 * (t - 0.5), 0);
      const age = (t * 3) % 1,
        h = 265 * 4 * age * (1 - age),
        squash = r * 0.35 * Math.exp(-Math.min(age, 1 - age) * 34),
        stretch = r * 0.09 * Math.abs(1 - 2 * age),
        k = 1 - squash + stretch;
      c.fillStyle = "#61233166";
      c.beginPath();
      c.ellipse(250, 424, 55 + h * 0.12, 8, 0, 0, 7);
      c.fill();
      c.translate(250, 420 - h - 48 * k);
      c.scale(1 / k, k);
      let g = c.createRadialGradient(-16, -16, 3, 0, 0, 51);
      g.addColorStop(0, "#ffd4d0");
      g.addColorStop(0.36, "#ec4e49");
      g.addColorStop(1, "#9d1c36");
      c.fillStyle = g;
      dot(0, 0, 48);
      break;
    }
    case "v6": {
      still();
      let n = Math.floor(4 + 18 * r);
      if (next.naturalWidth) {
        c.beginPath();
        for (let i = 0; i < n; i++) {
          let y = Math.min(1, Math.max(0, (t - (0.42 * i) / n) / 0.58));
          c.rect((i * 500) / n, 0, 500 / n + 1, y * 500);
        }
        c.clip();
        c.drawImage(next, 0, 0, 500, 500);
      }
      break;
    }
    case "p5":
      still();
      c.strokeStyle = "white";
      c.lineWidth = 3;
      c.globalAlpha = r;
      for (let [a, b] of [
        [0, 46],
        [500, 55],
        [22, 500],
        [440, 500],
      ])
        line(a, b, 230, 330);
      c.fillStyle = "#fa7d34";
      dot(230, 330, 8);
      break;
    case "p6":
      c.drawImage(
        m,
        m.width * 0.195 * r,
        0,
        m.width * (1 - 0.39 * r),
        m.height * (1 - 0.39 * r),
        0,
        0,
        500,
        500,
      );
      break;
    case "p7":
      still();
      c.beginPath();
      c.rect(0, 315, 500, 185);
      c.clip();
      c.filter = "blur(" + r * 13 + "px)";
      c.drawImage(m, -8, -8, 516, 516);
      break;
    case "p8":
      still();
      c.globalCompositeOperation = "color";
      c.fillStyle = "rgba(74,157,249," + r + ")";
      c.fillRect(0, 0, 500, 500);
      break;
    case "f3":
      c.filter = "contrast(" + (1 + r * 0.58) + ")";
      still();
      break;
    case "f4":
      still();
      c.strokeStyle = "#fff";
      c.lineWidth = 4;
      c.globalAlpha = r;
      c.strokeRect(150, 80, 182, 170);
      break;
    case "f5":
      c.filter = "grayscale(" + r + ")";
      still();
      break;
    case "f6":
      c.drawImage(m, -300 * r, -80 * r, 500 + 600 * r, 500 + 600 * r);
      break;
    case "h3":
      still();
      c.strokeStyle = "#fff";
      c.setLineDash([8, 5]);
      c.lineWidth = 3;
      line(150 + r * 200, 0, 150 + r * 200, 500);
      break;
    case "h4": {
      still();
      let x = 100 + r * 300,
        g = c.createRadialGradient(x, 325, 10, x, 325, 245);
      g.addColorStop(0, "#ffdfa73a");
      g.addColorStop(1, "#160c169e");
      c.fillStyle = g;
      c.fillRect(0, 0, 500, 500);
      break;
    }
    case "h5":
      still();
      c.globalAlpha = r;
      c.font = "bold 22px sans-serif";
      c.fillStyle = "#30265abf";
      c.fillRect(0, 0, 500, 218);
      c.fillStyle = "#134935aa";
      c.fillRect(0, 222, 500, 278);
      c.fillStyle = "white";
      c.fillText("休息区", 25, 64);
      c.fillText("工作区", 25, 272);
      break;
    case "h6": {
      still();
      let g = c.createLinearGradient(0, 0, 500, 0);
      g.addColorStop(0, "transparent");
      g.addColorStop(1, "rgba(23,15,10," + r * 0.85 + ")");
      c.fillStyle = g;
      c.fillRect(0, 0, 500, 500);
      break;
    }
    default:
      return visualStudy(c, id, m, r, t);
  }
}
