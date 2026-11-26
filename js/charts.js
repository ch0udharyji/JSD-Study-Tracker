/* charts.js -- SVG chart drawing */
var App = App || {};

(function() {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs.hasOwnProperty(k)) { e.setAttribute(k, attrs[k]); }
      }
    }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  /* Read a CSS custom property from :root */
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /* ======== Weekly Bar Chart ======== */

  function renderWeeklyChart(containerId, data) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    /* data: [{date, label, minutes}] */
    var hasData = data.some(function(d) { return d.minutes > 0; });
    if (!hasData) {
      container.innerHTML = '<div class="chart-empty">No focus sessions in the last 7 days. Start a Pomodoro to see your progress here.</div>';
      return;
    }

    var W = 600, H = 280;
    var pad = { top: 30, right: 20, bottom: 50, left: 55 };
    var chartW = W - pad.left - pad.right;
    var chartH = H - pad.top - pad.bottom;

    var maxMin = Math.max.apply(null, data.map(function(d) { return d.minutes; }));
    maxMin = Math.max(maxMin, 10);
    /* Round up to a nice number */
    var step = maxMin <= 30 ? 10 : maxMin <= 60 ? 15 : maxMin <= 120 ? 30 : 60;
    var yMax = Math.ceil(maxMin / step) * step;

    var svg = el('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      'aria-labelledby': 'weekly-chart-title',
      role: 'img'
    });
    svg.appendChild(el('title', { id: 'weekly-chart-title' }, 'Focus minutes per day for the last 7 days'));

    var barWidth = chartW / data.length * 0.55;
    var barGap = chartW / data.length;

    /* Grid lines and Y-axis labels */
    var gridLines = Math.min(5, yMax / step);
    for (var g = 0; g <= gridLines; g++) {
      var yVal = (yMax / gridLines) * g;
      var y = pad.top + chartH - (yVal / yMax) * chartH;
      svg.appendChild(el('line', {
        x1: pad.left, y1: y, x2: W - pad.right, y2: y,
        stroke: cssVar('--border'), 'stroke-width': '1'
      }));
      svg.appendChild(el('text', {
        x: pad.left - 8, y: y + 4,
        'text-anchor': 'end', fill: cssVar('--text-secondary'),
        'font-size': '12', 'font-family': 'inherit'
      }, Math.round(yVal) + ''));
    }

    /* Bars and X-axis labels */
    for (var i = 0; i < data.length; i++) {
      var d = data[i];
      var barH = (d.minutes / yMax) * chartH;
      var x = pad.left + i * barGap + (barGap - barWidth) / 2;
      var barY = pad.top + chartH - barH;

      if (d.minutes > 0) {
        svg.appendChild(el('rect', {
          x: x, y: barY, width: barWidth, height: barH,
          rx: '4', fill: cssVar('--accent'), opacity: '0.85'
        }));
        /* Value label above bar */
        svg.appendChild(el('text', {
          x: x + barWidth / 2, y: barY - 6,
          'text-anchor': 'middle', fill: cssVar('--accent'),
          'font-size': '11', 'font-weight': '600', 'font-family': 'inherit'
        }, d.minutes + ''));
      }

      /* Day label */
      svg.appendChild(el('text', {
        x: x + barWidth / 2, y: pad.top + chartH + 20,
        'text-anchor': 'middle', fill: cssVar('--text-secondary'),
        'font-size': '12', 'font-family': 'inherit'
      }, d.label));
    }

    /* Y-axis title */
    var yTitle = el('text', {
      x: 14, y: pad.top + chartH / 2,
      'text-anchor': 'middle', fill: cssVar('--text-secondary'),
      'font-size': '12', 'font-family': 'inherit',
      transform: 'rotate(-90, 14, ' + (pad.top + chartH / 2) + ')'
    }, 'Minutes');
    svg.appendChild(yTitle);

    container.appendChild(svg);
  }

  /* ======== Subject Donut Chart ======== */

  function renderSubjectChart(containerId, data) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    /* data: [{subjectId, name, color, minutes}] */
    if (!data || data.length === 0) {
      container.innerHTML = '<div class="chart-empty">No subject data yet. Complete a Pomodoro session linked to a task to see time per subject.</div>';
      return;
    }

    var total = 0;
    for (var i = 0; i < data.length; i++) { total += data[i].minutes; }
    if (total === 0) {
      container.innerHTML = '<div class="chart-empty">No focus minutes recorded yet.</div>';
      return;
    }

    var W = 400, H = 300;
    var cx = W / 2, cy = 130;
    var R = 100, r = 55;

    var svg = el('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      'aria-labelledby': 'subject-chart-title',
      role: 'img'
    });
    svg.appendChild(el('title', { id: 'subject-chart-title' }, 'Focus time distribution by subject'));

    var startAngle = -Math.PI / 2;

    for (var j = 0; j < data.length; j++) {
      var d = data[j];
      var fraction = d.minutes / total;
      var angle = fraction * 2 * Math.PI;
      var endAngle = startAngle + angle;
      var largeArc = angle > Math.PI ? 1 : 0;

      var x1o = cx + R * Math.cos(startAngle);
      var y1o = cy + R * Math.sin(startAngle);
      var x2o = cx + R * Math.cos(endAngle);
      var y2o = cy + R * Math.sin(endAngle);
      var x1i = cx + r * Math.cos(endAngle);
      var y1i = cy + r * Math.sin(endAngle);
      var x2i = cx + r * Math.cos(startAngle);
      var y2i = cy + r * Math.sin(startAngle);

      var pathD = 'M ' + x1o + ' ' + y1o +
                  ' A ' + R + ' ' + R + ' 0 ' + largeArc + ' 1 ' + x2o + ' ' + y2o +
                  ' L ' + x1i + ' ' + y1i +
                  ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 0 ' + x2i + ' ' + y2i +
                  ' Z';

      svg.appendChild(el('path', {
        d: pathD,
        fill: d.color,
        stroke: cssVar('--bg-secondary'),
        'stroke-width': '2'
      }));

      startAngle = endAngle;
    }

    /* Center text: total time */
    svg.appendChild(el('text', {
      x: cx, y: cy - 6,
      'text-anchor': 'middle', fill: cssVar('--text-secondary'),
      'font-size': '12', 'font-family': 'inherit'
    }, 'Total'));
    svg.appendChild(el('text', {
      x: cx, y: cy + 14,
      'text-anchor': 'middle', fill: cssVar('--text-primary'),
      'font-size': '18', 'font-weight': '700', 'font-family': 'inherit'
    }, App.Stats.formatMinutes(total)));

    container.appendChild(svg);

    /* Legend below chart */
    var legend = document.createElement('div');
    legend.className = 'chart-legend';
    for (var k = 0; k < data.length; k++) {
      var item = document.createElement('div');
      item.className = 'chart-legend-item';

      var dot = document.createElement('span');
      dot.className = 'chart-legend-dot';
      dot.style.backgroundColor = data[k].color;

      var label = document.createElement('span');
      var pct = Math.round(data[k].minutes / total * 100);
      label.textContent = data[k].name + ' (' + App.Stats.formatMinutes(data[k].minutes) + ', ' + pct + '%)';

      item.appendChild(dot);
      item.appendChild(label);
      legend.appendChild(item);
    }
    container.appendChild(legend);
  }

  App.Charts = {
    renderWeeklyChart: renderWeeklyChart,
    renderSubjectChart: renderSubjectChart
  };
})();
