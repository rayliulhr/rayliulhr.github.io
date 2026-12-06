(() => {
  const sigma = 0.4;
  const midpoint = 4;
  const duration = 8;
  const samples = 640;
  const step = duration / samples;
  const gaussian = (time, center) => Math.exp(-0.5 * ((time - center) / sigma) ** 2);

  function setup(root) {
    const zh = root.lang.startsWith('zh');
    const slider = root.querySelector('input');
    const value = root.querySelector('.hl-peaks__value');
    const chart = root.querySelector('.hl-peaks__chart');
    const percent = root.querySelector('.hl-peaks__result strong');
    const takeaway = root.querySelector('.hl-peaks__result p');
    const messages = zh ? [
      '两个峰完全重合。检测器只显示一个更高的峰。仅凭峰的数量，无法判断有多少个组分。',
      '两个组分的中心不同，但叠加曲线只有一个峰顶。仅仅数峰，会漏掉其中一个组分。',
      '叠加曲线已经出现两个峰顶，但两个组分的信号仍有重叠。每个峰顶的高度都包含另一个组分的贡献。',
      '两个峰分得更开了，重叠区域很小。检测器记录的两个峰顶高度都接近各组分单独出现时的峰高。'
    ] : [
      'The peaks coincide. The detector shows one taller peak. Counting peaks alone cannot tell you how many components are present.',
      'The components have different centers, yet the detector shows a single maximum. Counting peaks would miss one component.',
      'Two maxima are visible, but the signals still overlap. The height at either maximum includes some signal from the other peak.',
      'The peaks are far enough apart that little area is shared. Each maximum is close to the height of the corresponding component on its own.'
    ];
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    chart.append(svg);

    function draw() {
      const width = Math.max(180, chart.clientWidth);
      const height = chart.clientHeight;
      const left = 33, right = width - 11, top = 30, bottom = height - 49;
      const x = time => left + time / duration * (right - left);
      const y = signal => bottom - signal / 2.05 * (bottom - top);
      const point = (t, v) => x(t).toFixed(2) + ',' + y(v).toFixed(2);
      const distance = Number(slider.value);
      const centerA = midpoint - distance / 2, centerB = midpoint + distance / 2;
      const a = [], b = [], sum = [], shared = [];
      let sharedArea = 0;
      for (let i = 0; i <= samples; i++) {
        const time = i * step;
        const first = gaussian(time, centerA), second = gaussian(time, centerB);
        const lower = Math.min(first, second);
        // Trapezoidal area. Even at maximum spacing the nearest edge is 6.5 SD away.
        sharedArea += lower * step * (i === 0 || i === samples ? .5 : 1);
        a.push(point(time, first));
        b.push(point(time, second));
        sum.push(point(time, first + second));
        shared.push(point(time, lower));
      }
      const overlap = Math.min(1, sharedArea / (sigma * Math.sqrt(2 * Math.PI)));
      const amount = overlap < .001 ? (zh ? '小于 0.1%' : '<0.1%') : (100 * overlap).toFixed(1) + '%';
      const description = messages[distance === 0 ? 0 : distance <= 2 * sigma ? 1 : overlap >= .05 ? 2 : 3];
      const units = zh ? ' 分钟' : ' min';
      value.textContent = distance.toFixed(2) + units;
      slider.setAttribute('aria-valuetext', value.textContent);
      if (percent.textContent !== amount) percent.textContent = amount;
      if (takeaway.textContent !== description) takeaway.textContent = description;
      chart.setAttribute('aria-label', zh
        ? '峰 A 和峰 B 的中心分别在 ' + centerA.toFixed(3) + ' 和 ' + centerB.toFixed(3) + ' 分钟。重叠比例为 ' + amount + '。' + description
        : 'Peaks A and B are centered at ' + centerA.toFixed(3) + ' and ' + centerB.toFixed(3) + ' minutes. Overlap is ' + amount + '. ' + description);
      const axis = [];
      for (let n = 0; n <= 2; n += .5) {
        axis.push('<path d="M' + left + ' ' + y(n) + 'H' + right + '" stroke="' + (n ? '#cbdbea' : '#8498b0') + '"/>');
        axis.push('<text x="' + (left - 9) + '" y="' + (y(n) + 4) + '" text-anchor="end">' + n + '</text>');
      }
      for (let t = 0; t <= duration; t += width < 470 ? 2 : 1) {
        axis.push('<text x="' + x(t) + '" y="' + (bottom + 19) + '" text-anchor="middle">' + t + '</text>');
      }
      const line = points => 'M' + points.join('L');
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      svg.innerHTML = '<g fill="currentColor">' + axis.join('') +
        '<text x="0" y="14">' + (zh ? '信号强度' : 'Signal') + '</text>' +
        '<text x="' + ((left + right) / 2) + '" y="' + (height - 4) + '" text-anchor="middle">' + (zh ? '保留时间（分钟）' : 'Retention time (min)') + '</text></g>' +
        '<path fill="#c8ccf7" d="' + line(shared) + 'L' + right + ',' + bottom + 'H' + left + 'Z"/>' +
        '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' +
        '<path stroke="#112d4c" stroke-width="3.6" d="' + line(sum) + '"/>' +
        '<path stroke="#0068ca" stroke-width="2.3" stroke-dasharray="8 6" d="' + line(a) + '"/>' +
        '<path stroke="#803bb7" stroke-width="2.6" stroke-dasharray="1 6" d="' + line(b) + '"/></g>';
    }
    slider.addEventListener('input', draw);
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(chart);
    else window.addEventListener('resize', draw);
  }
  const init = () => document.querySelectorAll('.hl-peaks').forEach(setup);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
