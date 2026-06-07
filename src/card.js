const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1350;

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }

    if (lines.length === maxLines) {
      break;
    }
  }

  if (line && lines.length < maxLines) {
    lines.push(line);
  }

  lines.forEach((lineText, index) => {
    ctx.fillText(lineText, x, y + index * lineHeight);
  });

  return y + lines.length * lineHeight;
}

function drawRoundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

export function renderCard(canvas, analysis) {
  const ctx = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  canvas.width = CARD_WIDTH * ratio;
  canvas.height = CARD_HEIGHT * ratio;
  canvas.style.aspectRatio = `${CARD_WIDTH} / ${CARD_HEIGHT}`;
  ctx.scale(ratio, ratio);

  ctx.fillStyle = "#f7f5ef";
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  ctx.fillStyle = "#161616";
  drawRoundRect(ctx, 64, 64, CARD_WIDTH - 128, CARD_HEIGHT - 128, 8);

  ctx.fillStyle = "#f7f5ef";
  ctx.font = "700 38px Arial, sans-serif";
  ctx.fillText("Revenue Leak Roast", 104, 132);

  ctx.fillStyle = "#d7ff5f";
  ctx.font = "700 26px Arial, sans-serif";
  ctx.fillText("FIX BEFORE ADS", 104, 174);

  ctx.fillStyle = "#ff3b30";
  ctx.font = "800 148px Arial, sans-serif";
  const scoreText = String(analysis.score);
  ctx.fillText(scoreText, 104, 330);

  ctx.fillStyle = "#f7f5ef";
  ctx.font = "700 48px Arial, sans-serif";
  ctx.fillText("/100", 124 + ctx.measureText(scoreText).width, 310);

  ctx.fillStyle = "#d7ff5f";
  ctx.font = "700 36px Arial, sans-serif";
  ctx.fillText(analysis.leakLevel, 104, 386);

  ctx.fillStyle = "#f7f5ef";
  ctx.font = "700 46px Arial, sans-serif";
  const nextY = wrapText(ctx, analysis.roast, 104, 492, 840, 56, 3);

  ctx.fillStyle = "#d7ff5f";
  ctx.font = "700 25px Arial, sans-serif";
  ctx.fillText("3 LEAKS", 104, nextY + 50);

  ctx.fillStyle = "#f7f5ef";
  ctx.font = "400 26px Arial, sans-serif";
  let y = nextY + 96;
  analysis.bullets.forEach((bullet, index) => {
    ctx.fillStyle = "#ff3b30";
    ctx.font = "700 26px Arial, sans-serif";
    ctx.fillText(`0${index + 1}`, 104, y);
    ctx.fillStyle = "#f7f5ef";
    ctx.font = "400 26px Arial, sans-serif";
    y = wrapText(ctx, bullet, 170, y, 760, 34, 2) + 20;
  });

  ctx.fillStyle = "#d7ff5f";
  ctx.font = "700 25px Arial, sans-serif";
  ctx.fillText("3 FIXES", 104, y + 12);

  y += 58;
  analysis.fixes.forEach((fix, index) => {
    ctx.fillStyle = "#d7ff5f";
    ctx.font = "700 24px Arial, sans-serif";
    ctx.fillText(`0${index + 1}`, 104, y);
    ctx.fillStyle = "#f7f5ef";
    ctx.font = "400 24px Arial, sans-serif";
    y = wrapText(ctx, fix, 170, y, 760, 31, 2) + 16;
  });

  ctx.fillStyle = "#9e9a8d";
  ctx.font = "400 26px Arial, sans-serif";
  ctx.fillText("Opinion-only diagnostic. Paste-only. No storage.", 104, 1240);
  ctx.fillText("revenueleakroast.com", 104, 1284);
}

export function downloadCanvas(canvas, filename = "revenue-leak-roast.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
