// 画面坐标采用 500×500 的设计尺寸。每一帧只依赖素材、时间和参数。
export function visualStudy(c, id, m, r, t) {
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const circle = (x, y, radius, color) => {
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const path = (points, color, width) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = c.lineCap = "round";
    c.stroke();
  };
  const sky = (a, b) => {
    const g = c.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    rect(0, 0, 500, 500, g);
  };
  const crop = (cx = 250, cy = 250, z = 1) =>
    c.drawImage(m, (1 - z) * cx, (1 - z) * cy, 500 * z, 500 * z);
  const fade = (cx, cy, radius, opacity) => {
    let g = c.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, "transparent");
    g.addColorStop(1, "rgba(8,11,26," + opacity + ")");
    rect(0, 0, 500, 500, g);
  };
  const zones = (labels, ys) => {
    c.globalAlpha = r;
    labels.forEach((text, i) => {
      rect(18, ys[i], 130, 36, "#14273fde");
      c.fillStyle = "white";
      c.font = "bold 18px sans-serif";
      c.fillText(text, 29, ys[i] + 25);
    });
  };
  switch (id) {
    case "p9":
      crop(430, 242, 1 + 1.6 * r);
      break;
    case "p10":
      c.filter =
        "contrast(" + (1 + r * 0.7) + ") brightness(" + (1 - r * 0.24) + ")";
      crop();
      break;
    case "p11":
      crop();
      c.beginPath();
      c.rect(0, 155, 500, 345);
      c.clip();
      for (let k = 1; k < 19; k++) {
        const shift = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * r * 6;
        c.globalAlpha = 1 / (k + 1);
        c.drawImage(m, 0, shift, 500, 500);
      }
      break;
    case "p12":
      crop();
      fade(163, 370, 288, 0.8 * r);
      break;
    case "p13":
      crop(258, 225, 1 + r * 1.7);
      break;
    case "p14":
      crop();
      c.globalAlpha = r;
      c.setLineDash([10, 6]);
      path(
        [
          [96, 79],
          [376, 92],
          [411, 362],
          [160, 417],
          [96, 79],
        ],
        "#fff",
        4,
      );
      circle(249, 219, 7, "#ffe25e");
      break;
    case "f7":
      c.filter = "grayscale(" + (1 - r) + ")";
      crop();
      c.filter = "none";
      c.beginPath();
      c.rect(0, 0, 500, 445);
      c.clip();
      crop();
      break;
    case "f8":
      crop();
      {
        const y = 116 + r * 143;
        path(
          [
            [64, y],
            [436, y],
          ],
          "#18244399",
          6,
        );
        path(
          [
            [64, y],
            [436, y],
          ],
          "white",
          2,
        );
        path(
          [
            [84, 24],
            [84, y],
          ],
          "#ffe087",
          5,
        );
        path(
          [
            [84, y],
            [84, 475],
          ],
          "white",
          5,
        );
        circle(84, y, 6, "#984c22");
      }
      break;
    case "f9":
      crop(233, 238, 1 + 1.9 * r);
      break;
    case "f10":
      crop(229, 202, 1 + 1.8 * r);
      break;
    case "f11":
      crop();
      c.globalAlpha = r;
      c.setLineDash([6, 6]);
      path(
        [
          [271, 171],
          [271, 428],
        ],
        "#3d2947",
        4,
      );
      path(
        [
          [271, 171],
          [448, 360],
        ],
        "white",
        4,
      );
      break;
    case "f12":
      crop();
      {
        const im = c.getImageData(0, 0, c.canvas.width, c.canvas.height),
          a = im.data;
        for (let i = 0; i < a.length; i += 4) {
          const f =
              (1 - r) *
              Math.min(
                1,
                Math.max(0, (a[i + 2] - Math.max(a[i], a[i + 1])) / 28),
              ),
            gray = 0.3 * a[i] + 0.6 * a[i + 1] + 0.1 * a[i + 2];
          for (let j = 0; j < 3; j++) a[i + j] += (gray - a[i + j]) * f;
        }
        c.putImageData(im, 0, 0);
      }
      break;
    case "h7":
      crop();
      zones(["随手挂包", "坐下换鞋", "收好鞋子"], [95, 310, 414]);
      break;
    case "h8":
      crop();
      {
        const w = 78 + r * 162,
          pts = [
            [250 - w * 0.8, 330],
            [250 + w * 0.8, 330],
            [250 + w, 473],
            [250 - w, 473],
          ];
        path([...pts, pts[0]], "white", 3);
        c.fillStyle = "#30747857";
        c.fill();
      }
      break;
    case "h9":
      crop();
      {
        const g = c.createLinearGradient(0, 126, 0, 331);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.35, "rgba(12,20,43," + 0.88 * (1 - r) + ")");
        g.addColorStop(0.78, "rgba(12,20,43," + 0.72 * (1 - r) + ")");
        g.addColorStop(1, "transparent");
        rect(0, 126, 500, 205, g);
      }
      break;
    case "h10":
      crop();
      circle(108, 165, 108, "rgba(211,192,167," + (1 - r) + ")");
      break;
    case "h11":
      crop();
      for (const side of [0, 500]) {
        const g = c.createLinearGradient(side, 0, side === 0 ? 142 : 358, 0);
        g.addColorStop(0, "rgba(15,20,16," + r * 0.9 + ")");
        g.addColorStop(1, "transparent");
        rect(side ? 358 : 0, 0, 142, 500, g);
      }
      break;
    case "h12":
      crop();
      {
        const g = c.createLinearGradient(155, 0, 460, 0);
        g.addColorStop(0, "transparent");
        g.addColorStop(1, "rgba(12,17,37," + 0.96 * r + ")");
        rect(155, 0, 345, 500, g);
      }
      break;
    case "v7": {
      sky("#796ccb", "#ffc896");
      circle(354, 138, 49, "#ffe7a4");
      for (let layer = 0; layer < 3; layer++) {
        const shift = t * (62 + r * layer * 185),
          color = ["#b381aa", "#70578d", "#312e5a"][layer];
        c.beginPath();
        c.moveTo(0, 500);
        for (let i = -4; i <= 504; i += 4) {
          const u = i + shift;
          c.lineTo(
            i,
            212 +
              layer * 76 +
              Math.sin(u * 0.018 + layer) * 39 +
              Math.sin(u * 0.047) * 12 +
              Math.cos(u * 0.072) * 4,
          );
        }
        c.lineTo(500, 500);
        c.fillStyle = color;
        c.fill();
      }
      for (let i = 0; i < 15; i++) {
        const x = i * 52 - ((t * (62 + 600 * r)) % 208),
          y = 286 + Math.sin((i * Math.PI) / 2) * 42;
        for (let j = 0; j < 4; j++) {
          const a = 15 + j * 8,
            b = y + j * 23;
          c.fillStyle = "#191e39";
          c.beginPath();
          c.moveTo(x, b);
          c.lineTo(x - a, b + 90);
          c.lineTo(x + a, b + 90);
          c.fill();
        }
        rect(x - 3, y + 90, 6, 170, "#191e39");
      }
      break;
    }
    case "v8": {
      const dx = (1 - r) * 91;
      if (t < 0.5) {
        sky("#6d629b", "#ffb054");
        circle(250, 233 + (t - 0.5) * 110, 92, "#ffbc45");
        rect(0, 342, 500, 158, "#493a6d");
        for (let i = 0; i < 25; i++) {
          let a = 64 + 19 * Math.cos(i * 2 + t * 20);
          rect(250 - a, 348 + i * 6, 2 * a, 2, "#f0ac7288");
        }
      } else {
        rect(0, 0, 500, 500, "#6abad1");
        circle(250 + dx, 242, 170, "#337f97");
        circle(250 + dx, 233, 170, "#fff7df");
        circle(250 + dx, 233, 139, "#f1deb9");
        circle(250 + dx, 233, 92, "#ff9b19");
        circle(250 + dx, 233, 82, "#ffcb53");
        c.translate(250 + dx, 233);
        c.rotate((t - 0.5) * 0.8);
        for (let i = 0; i < 9; i++) {
          c.rotate((2 * Math.PI) / 9);
          path(
            [
              [0, 0],
              [82, 0],
            ],
            "#fff2ca",
            5,
          );
        }
        circle(0, 0, 11, "#fff6cf");
      }
      break;
    }
    case "v9":
      crop(388, 164, 1 + 1.4 * r * t * t * (3 - 2 * t));
      break;
    case "v10": {
      sky("#1b284e", "#397895");
      for (let i = 0; i < 17; i++) {
        const h = 70 + 90 * Math.sin(i * 17) ** 2;
        rect(i * 32, 325 - h, 30, h, "#15243d");
        for (let j = 0; j < 4; j++)
          rect(
            i * 32 + 5,
            334 - h + 18 * j,
            13,
            5,
            (j + i) % 3 ? "#29445b" : "#e7b45b",
          );
      }
      rect(0, 325, 500, 175, "#101c35");
      path(
        [
          [34, 403],
          [466, 403],
        ],
        "#7892b1",
        2,
      );
      circle(50 + 400 * t, 403, 7, "#ffdb81");
      const x = 50 + 400 * (t + r * (t * t * (3 - 2 * t) - t));
      rect(x - 44, 270, 88, 49, "#ffc162");
      rect(x - 36, 277, 53, 20, "#204058");
      rect(x + 23, 277, 16, 20, "#204058");
      for (let i of [-26, 26]) {
        circle(x + i, 319, 11, "#0b192c");
        circle(x + i, 319, 5, "#c4d8dc");
      }
      break;
    }
    case "v11": {
      sky("#fde6bb", "#ca8d99");
      const px = (u) => 250 + 121 * Math.sin(u * 2 * Math.PI),
        x = px(t);
      circle(x, 212, 44, "#343355");
      rect(x - 28, 245, 56, 97, "#343355");
      for (let i = 0; i < 2; i++)
        path(
          [
            [x + (i ? 16 : -16), 330],
            [x + (i ? 27 : -27), 404],
          ],
          "#343355",
          17,
        );
      const pts = Array.from({ length: 41 }, (_, i) => [
        px(t - i * r * 0.004) + i * 2.7,
        254 + i * 1.9 + Math.sin(i * 0.13 - 6.28 * t) * i * 0.47,
      ]);
      path(pts, "#b72444", 20);
      path(pts, "#ff8464", 5);
      path(
        [
          [x - 30, 248],
          [x + 29, 248],
        ],
        "#c52f43",
        23,
      );
      break;
    }
    case "v12": {
      sky("#11162e", "#353162");
      for (let i = 0; i < 88; i++)
        circle(
          (i * 183) % 500,
          (i * i * 393) % 500,
          (i % 2) + 0.5,
          "#fff5e666",
        );
      c.globalCompositeOperation = "lighter";
      for (let i = 85; i >= 0; i--) {
        let a = (t - i * r * 0.004) * Math.PI * 2,
          x = 250 + 185 * Math.sin(a),
          y = 250 + 117 * Math.sin(2 * a),
          s = 1 - i / 86;
        circle(x, y, 3 + 6 * s, "rgba(81,212,251," + s * 0.48 + ")");
        if (i === 0) {
          circle(x, y, 26, "#62e9ff29");
          circle(x, y, 10, "white");
        }
      }
      break;
    }
    default:
      throw Error("缺少画面 " + id);
  }
}
