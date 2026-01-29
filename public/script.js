let chartInstance = null;

async function updateDashboard() {
  const field = document.getElementById('fieldInput').value;
  const start = document.getElementById('startInput').value;
  const end = document.getElementById('endInput').value;
  const chartType = document.getElementById('typeInput').value;

  try {
    const dataRes = await fetch(
      `/api/measurements?field=${field}&start_date=${start}&end_date=${end}`
    );
    const chartData = await dataRes.json();

    const metricsRes = await fetch(
      `/api/measurements/metrics?field=${field}&start_date=${start}&end_date=${end}`
    );
    const stats = await metricsRes.json();

    if (stats.metrics) {
      document.getElementById('avgVal').innerText = Number(stats.metrics.average).toFixed(2);
      document.getElementById('minVal').innerText = Number(stats.metrics.min);
      document.getElementById('maxVal').innerText = Number(stats.metrics.max);
      document.getElementById('stdVal').innerText = Number(stats.metrics.stdDev).toFixed(2);
    }

    renderChart(chartData, field, chartType);
  } catch (err) {
    console.error("Frontend error:", err);
  }
}

function renderChart(data, fieldName, type) {
  const ctx = document.getElementById('myChart').getContext('2d');
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type,
    data: {
      labels: data.map(d => new Date(d.timestamp).toLocaleDateString()),
      datasets: [{
        label: fieldName,
        data: data.map(d => d[fieldName]),
        borderColor: '#ff4646',
        backgroundColor: 'rgb(189, 39, 39)',
        fill: type === 'line'
      }]
    }
  });
}
