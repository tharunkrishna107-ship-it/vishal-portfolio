const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Subtle rotating focus area in hero
const words = ['Computer vision', 'Natural language processing', 'MLOps pipelines'];
const typed = document.getElementById('typed');
let w = 0, i = words[0].length, step = -1;

function type() {
  i += step;
  typed.textContent = words[w].slice(0, i) || '\u00a0';
  let wait = step > 0 ? 65 : 32;
  if (i <= 0) {
    step = 1;
    w = (w + 1) % words.length;
  } else if (i >= words[w].length) {
    step = -1;
    wait = 1800;
  }
  setTimeout(type, wait);
}
if (!calm && typed) setTimeout(type, 2200);

// Timeline progress line on scroll
const timeline = document.querySelector('.timeline');
function drawTimeline() {
  if (!timeline) return;
  const r = timeline.getBoundingClientRect();
  const p = calm ? 1 : Math.max(0, Math.min((innerHeight * 0.78 - r.top) / r.height, 1));
  timeline.style.setProperty('--p', p * 100 + '%');
}
addEventListener('scroll', drawTimeline, { passive: true });
drawTimeline();

// Subtle ambient network in hero background
const canvas = document.getElementById('net');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let dots = [];
  let mouse = { x: -999, y: -999 };

  function size() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const count = Math.min(55, (canvas.width / 20) | 0);
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: Math.random() * 0.34 - 0.17,
      vy: Math.random() * 0.34 - 0.17
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
    dots.forEach((d, n) => {
      if (!calm) {
        d.x += d.vx;
        d.y += d.vy;
      }
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;

      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2);
      ctx.fill();

      for (let m = n + 1; m < dots.length; m++) {
        const o = dots[m];
        const dist = Math.hypot(d.x - o.x, d.y - o.y);
        if (dist < 115) {
          ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - dist / 115) * 0.14})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(o.x, o.y);
          ctx.stroke();
        }
      }

      const mouseDist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (mouseDist < 130) {
        ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - mouseDist / 130) * 0.2})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    });
    if (!calm) requestAnimationFrame(frame);
  }

  canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  });

  addEventListener('resize', () => {
    size();
    if (calm) frame();
  });

  size();
  frame();
}
