/**
 * AI Industry Report 2026 - Charts
 * All ECharts visualizations for the global AI market analysis report
 */
(function() {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();

  // --- Chart 1: AI IT Investment Scale (Bar) ---
  (function() {
    var el = document.getElementById('chart-investment');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'axis', appendToBody: true, formatter: function(p) { return p[0].name + '<br/>' + p[0].marker + ' ' + p[0].seriesName + ': ' + p[0].value + ' 亿美元'; } },
      animation: false,
      grid: { left: 60, right: 30, top: 30, bottom: 50 },
      xAxis: { type: 'category', data: ['2024', '2025E', '2026E', '2027E', '2028E', '2029E'], axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } } },
      yAxis: { type: 'value', name: '亿美元', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: rule } } },
      series: [{
        type: 'bar', name: 'AI IT总投资',
        data: [3159, 4167, 5496, 7249, 9564, 12619],
        itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] },
        label: { show: true, position: 'top', color: ink, fontWeight: 600, formatter: function(p) { return p.value + '亿'; } }
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 2: VC Trend (Bar + Line) ---
  (function() {
    var el = document.getElementById('chart-vc-trend');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'axis', appendToBody: true },
      animation: false,
      legend: { data: ['AI风险投资', '占全球风投比例'], textStyle: { color: muted }, bottom: 0 },
      grid: { left: 60, right: 30, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: ['2023', '2024', '2025E', '2026 Q1'], axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } } },
      yAxis: [
        { type: 'value', name: '亿美元', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: rule } } },
        { type: 'value', name: '%', nameTextStyle: { color: muted }, axisLabel: { color: muted, formatter: '{value}%' }, splitLine: { show: false }, min: 0, max: 100 }
      ],
      series: [
        { type: 'bar', name: 'AI风险投资', data: [679, 1100, 1760, 2390], itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] }, label: { show: true, position: 'top', color: ink, fontWeight: 600, formatter: function(p) { return p.value + '亿'; } } },
        { type: 'line', name: '占全球风投比例', yAxisIndex: 1, data: [25, 42, 55, 81], smooth: true, symbol: 'circle', symbolSize: 8, lineStyle: { color: accent2, width: 3 }, itemStyle: { color: accent2 }, areaStyle: { color: accent2, opacity: 0.1 }, label: { show: true, color: accent2, fontWeight: 600, formatter: function(p) { return p.value + '%'; } } }
      ]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 3: Regional Distribution (Pie) ---
  (function() {
    var el = document.getElementById('chart-region');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'item', appendToBody: true, formatter: function(p) { return p.name + '<br/>' + p.marker + ' ' + p.value + '亿美元 (' + p.percent + '%)'; } },
      animation: false,
      series: [{
        type: 'pie', radius: ['30%', '60%'], center: ['50%', '50%'],
        data: [
          { value: 808, name: '美国', itemStyle: { color: accent } },
          { value: 128, name: '欧洲', itemStyle: { color: accent2 } },
          { value: 76, name: '中国', itemStyle: { color: '#f59e0b' } },
          { value: 88, name: '其他地区', itemStyle: { color: muted } }
        ],
        label: { color: ink, formatter: function(p) { return p.name + '\n' + p.percent + '%'; } },
        labelLine: { lineStyle: { color: rule } },
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } }
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 4: Country Comparison (Bar) ---
  (function() {
    var el = document.getElementById('chart-country');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'axis', appendToBody: true },
      animation: false,
      grid: { left: 50, right: 20, top: 20, bottom: 40 },
      xAxis: { type: 'category', data: ['美国', '中国', '英国', '法国', '德国'], axisLabel: { color: muted, rotate: 0 }, axisLine: { lineStyle: { color: rule } } },
      yAxis: { type: 'value', name: '亿美元', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: rule } } },
      series: [{
        type: 'bar', data: [
          { value: 808, itemStyle: { color: accent } },
          { value: 76, itemStyle: { color: '#f59e0b' } },
          { value: 32, itemStyle: { color: accent2 } },
          { value: 28, itemStyle: { color: '#8b5cf6' } },
          { value: 22, itemStyle: { color: '#ec4899' } }
        ],
        label: { show: true, position: 'top', color: ink, fontWeight: 600, formatter: function(p) { return p.value + '亿'; } },
        barMaxWidth: 50
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 5: GenAI Market Forecast (Line) ---
  (function() {
    var el = document.getElementById('chart-genai');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'axis', appendToBody: true },
      animation: false,
      legend: { data: ['生成式AI市场规模', '占AI总投资比例'], textStyle: { color: muted }, bottom: 0 },
      grid: { left: 60, right: 30, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: ['2024', '2025E', '2026E', '2027E', '2028E', '2029E'], axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } } },
      yAxis: [
        { type: 'value', name: '亿美元', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: rule } } },
        { type: 'value', name: '%', nameTextStyle: { color: muted }, axisLabel: { color: muted, formatter: '{value}%' }, splitLine: { show: false }, min: 0, max: 60 }
      ],
      series: [
        { type: 'line', name: '生成式AI市场规模', data: [650, 1015, 1587, 2481, 3878, 6071], smooth: true, symbol: 'diamond', symbolSize: 10, lineStyle: { color: accent2, width: 3 }, itemStyle: { color: accent2 }, areaStyle: { color: accent2, opacity: 0.08 }, label: { show: true, color: accent2, fontWeight: 600, formatter: function(p) { return p.value + '亿'; } } },
        { type: 'line', name: '占AI总投资比例', yAxisIndex: 1, data: [20.6, 24.4, 28.9, 34.2, 40.5, 48.1], smooth: true, symbol: 'circle', symbolSize: 8, lineStyle: { color: accent, width: 3, type: 'dashed' }, itemStyle: { color: accent }, label: { show: true, color: accent, fontWeight: 600, formatter: function(p) { return p.value + '%'; } } }
      ]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 6: Funding Stage Distribution (Bar) ---
  (function() {
    var el = document.getElementById('chart-funding-stage');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'axis', appendToBody: true, formatter: function(p) { return p[0].name + '<br/>' + p[0].marker + ' 金额: ' + p[0].value + '亿美元<br/>' + (p[1] ? p[1].marker + ' 笔数: ' + p[1].value : ''); } },
      animation: false,
      legend: { data: ['融资金额 (亿美元)', '交易笔数'], textStyle: { color: muted }, bottom: 0 },
      grid: { left: 60, right: 40, top: 30, bottom: 40 },
      xAxis: { type: 'category', data: ['种子轮', '早期 (A-B轮)', '后期 (C轮+)'], axisLabel: { color: muted }, axisLine: { lineStyle: { color: rule } } },
      yAxis: [
        { type: 'value', name: '亿美元', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { lineStyle: { color: rule } } },
        { type: 'value', name: '笔数', nameTextStyle: { color: muted }, axisLabel: { color: muted }, splitLine: { show: false } }
      ],
      series: [
        { type: 'bar', name: '融资金额 (亿美元)', data: [120, 413, 2466], itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] }, label: { show: true, position: 'top', color: ink, fontWeight: 600, formatter: function(p) { return p.value + '亿'; } } },
        { type: 'line', name: '交易笔数', yAxisIndex: 1, data: [3800, 1800, 584], smooth: false, symbol: 'circle', symbolSize: 8, lineStyle: { color: accent2, width: 3 }, itemStyle: { color: accent2 }, label: { show: true, color: accent2, fontWeight: 600, formatter: function(p) { return p.value + '笔'; } } }
      ]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 7: Technology Heatmap (Radar) ---
  (function() {
    var el = document.getElementById('chart-tech-heatmap');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'item', appendToBody: true },
      animation: false,
      legend: { data: ['投资热度', '技术成熟度', '增长潜力'], textStyle: { color: muted }, bottom: 0 },
      radar: {
        indicator: [
          { name: '生成式AI/大语言模型', max: 100 },
          { name: 'AI Agent', max: 100 },
          { name: 'AI芯片', max: 100 },
          { name: '多模态AI', max: 100 },
          { name: '自动驾驶', max: 100 },
          { name: 'AI安全/治理', max: 100 }
        ],
        shape: 'polygon',
        splitNumber: 5,
        axisName: { color: ink, fontSize: 11 },
        splitLine: { lineStyle: { color: rule } },
        splitArea: { areaStyle: { color: [bg2, bg2 + '66'] } },
        axisLine: { lineStyle: { color: rule } }
      },
      series: [{
        type: 'radar',
        data: [
          { value: [95, 60, 80], name: '投资热度', lineStyle: { color: accent, width: 2 }, itemStyle: { color: accent }, areaStyle: { color: accent, opacity: 0.1 } },
          { value: [85, 45, 75], name: '技术成熟度', lineStyle: { color: accent2, width: 2 }, itemStyle: { color: accent2 }, areaStyle: { color: accent2, opacity: 0.1 } },
          { value: [70, 85, 90], name: '增长潜力', lineStyle: { color: '#f59e0b', width: 2 }, itemStyle: { color: '#f59e0b' }, areaStyle: { color: '#f59e0b', opacity: 0.1 } }
        ]
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 8: Industry Distribution (Pie) ---
  (function() {
    var el = document.getElementById('chart-industry');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'item', appendToBody: true, formatter: function(p) { return p.name + '<br/>' + p.marker + ' ' + p.percent + '%'; } },
      animation: false,
      series: [{
        type: 'pie', radius: ['20%', '55%'], center: ['50%', '50%'],
        data: [
          { value: 43.5, name: '软件和信息服务', itemStyle: { color: accent } },
          { value: 7.0, name: '通讯', itemStyle: { color: accent2 } },
          { value: 6.0, name: '银行业', itemStyle: { color: '#f59e0b' } },
          { value: 5.5, name: '制造业', itemStyle: { color: '#8b5cf6' } },
          { value: 5.0, name: '医疗', itemStyle: { color: '#ec4899' } },
          { value: 4.5, name: '零售', itemStyle: { color: '#14b8a6' } },
          { value: 3.5, name: '交通', itemStyle: { color: '#f97316' } },
          { value: 25.0, name: '其他行业', itemStyle: { color: muted } }
        ],
        label: { color: ink, formatter: function(p) { return p.name + ' ' + p.percent + '%'; } },
        labelLine: { lineStyle: { color: rule } },
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } }
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 9: Enterprise AI Adoption (Pie) ---
  (function() {
    var el = document.getElementById('chart-adoption');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'item', appendToBody: true, formatter: function(p) { return p.name + '<br/>' + p.marker + ' ' + p.percent + '%'; } },
      animation: false,
      series: [{
        type: 'pie', radius: ['25%', '55%'], center: ['50%', '50%'],
        data: [
          { value: 33, name: '规模化应用', itemStyle: { color: accent } },
          { value: 55, name: '实验/试点阶段', itemStyle: { color: accent2 } },
          { value: 12, name: '未使用AI', itemStyle: { color: muted } }
        ],
        label: { color: ink, formatter: function(p) { return p.name + ' ' + p.percent + '%'; } },
        labelLine: { lineStyle: { color: rule } },
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } }
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

  // --- Chart 10: High Performer Comparison (Radar) ---
  (function() {
    var el = document.getElementById('chart-high-performer');
    if (!el) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      tooltip: { trigger: 'item', appendToBody: true },
      animation: false,
      legend: { data: ['高绩效企业 (6%)', '其他企业 (94%)'], textStyle: { color: muted }, bottom: 0 },
      radar: {
        indicator: [
          { name: '流程重构', max: 100 },
          { name: 'AI投入占比', max: 100 },
          { name: '高管参与度', max: 100 },
          { name: 'Agent采用率', max: 100 },
          { name: '注重创新', max: 100 }
        ],
        shape: 'polygon',
        splitNumber: 5,
        axisName: { color: ink, fontSize: 11 },
        splitLine: { lineStyle: { color: rule } },
        splitArea: { areaStyle: { color: [bg2, bg2 + '66'] } },
        axisLine: { lineStyle: { color: rule } }
      },
      series: [{
        type: 'radar',
        data: [
          { value: [55, 20, 48, 35, 65], name: '高绩效企业 (6%)', lineStyle: { color: accent, width: 2 }, itemStyle: { color: accent }, areaStyle: { color: accent, opacity: 0.15 } },
          { value: [20, 8, 16, 8, 20], name: '其他企业 (94%)', lineStyle: { color: muted, width: 2 }, itemStyle: { color: muted }, areaStyle: { color: muted, opacity: 0.08 } }
        ]
      }]
    });
    window.addEventListener('resize', function() { chart.resize(); });
  })();

})();