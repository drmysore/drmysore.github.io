const BENCHMARKS = {
  gateway: {
    note: "Live HTTP measurements against compiled Go binary (96 multi-turn shared-prefix requests, 8 sessions × 12 turns, concurrency 8, 4 prefill + 4 decode + 1 shadow worker at 10% mirror ratio, nvidia-b300 analytical profile). Source: drmysore/llm-inference-gateway BENCHMARKS.md.",
    render() {
      const rows = [
        { label: "kv_aware", val: 902.1, unit: "req/s · 86.3% hit", pct: 100, primary: true },
        { label: "least_queue", val: 854.7, unit: "req/s · 85.4% hit", pct: 94.7, primary: false },
        { label: "round_robin", val: 741.5, unit: "req/s · 78.9% hit", pct: 82.2, primary: false },
      ];
      return rows
        .map(
          (r) => `
          <div class="bench-row">
            <div class="bench-label">${r.label}</div>
            <div class="bar-track">
              <div class="bar-fill ${r.primary ? "" : "muted-bar"}" style="width:${r.pct}%"></div>
            </div>
            <div class="bench-val">${r.val} <span style="color:var(--muted);font-size:0.75rem">${r.unit.split(" · ")[0]}</span></div>
          </div>`
        )
        .join("") +
        `<table class="bench-subtable">
          <thead><tr><th>Strategy</th><th>Req/s</th><th>Prefix Hit %</th><th>HBM Hits</th><th>Shadow Mirrored</th></tr></thead>
          <tbody>
            <tr><td>round_robin</td><td>741.5</td><td>78.9%</td><td>682</td><td>9</td></tr>
            <tr><td>least_queue</td><td>854.7</td><td>85.4%</td><td>738</td><td>9</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">kv_aware</td><td style="color:var(--green);font-weight:600">902.1 (+21.7%)</td><td style="color:var(--green);font-weight:600">86.3%</td><td>746</td><td>9</td></tr>
          </tbody>
        </table>`;
    },
  },
  engine: {
    note: "CPU-verifiable PyTorch reference benchmarks (Python 3.12, PyTorch CPU, 66 passing unit tests). Source: drmysore/inference-frontier-2026 RESULTS.md.",
    render() {
      return `<table class="bench-subtable">
        <thead><tr><th>Module</th><th>Technique</th><th>Measured Result</th></tr></thead>
        <tbody>
          <tr><td>nvfp4.py</td><td>NVFP4 vs MXFP4 vs MixFP4</td><td style="color:var(--green)">+5.39 dB SQNR on outliers (21.09 vs 15.70 dB)</td></tr>
          <tr><td>dflash_spec.py</td><td>DFlash block-diffusion specdec</td><td style="color:var(--green)">3.90× vs 2.90× serial EAGLE (TV = 0.00525)</td></tr>
          <tr><td>moe_tiering.py</td><td>3-tier GPU → RAM → NVMe MoE</td><td>139.7 tok/s Zipf LFU vs 38.1 tok/s LRU (3.66×)</td></tr>
          <tr><td>pd_scheduler.py</td><td>Disaggregated P/D + radix cache</td><td>Hit rate 47.6% → 84.4%; TTFT p50 5.4× faster</td></tr>
          <tr><td>mla_kv.py</td><td>Multi-head Latent Attention KV</td><td style="color:var(--green)">8.0× compression (87.5% saved, 1.64e-07 diff)</td></tr>
          <tr><td>kv_eviction.py</td><td>sink_h2o vs FIFO / sink_recent</td><td>0.9996 cosine sim vs 0.1759 (FIFO)</td></tr>
        </tbody>
      </table>`;
    },
  },
  parity: {
    note: "Cross-stack bring-up numerical parity & TTFT budget regression checks across heterogeneous accelerator profiles. Source: drmysore/llm-inference-gateway tools/backend_bringup.py.",
    render() {
      return `<table class="bench-subtable">
        <thead><tr><th>Backend</th><th>Dtype</th><th>Cosine Sim</th><th>Max Abs Err</th><th>TTFT / Budget</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>cpu_ref</td><td>fp32</td><td>1.000000</td><td>0.000000</td><td>42.0 / 250.0 ms</td><td style="color:var(--green)">PASS</td></tr>
          <tr><td>cuda_vllm_nvfp4</td><td>nvfp4</td><td>0.999936</td><td>0.018000</td><td>11.4 / 25.0 ms</td><td style="color:var(--green)">PASS</td></tr>
          <tr><td>rocm_sglang_fp8</td><td>fp8_e4m3</td><td>0.999987</td><td>0.008000</td><td>14.2 / 30.0 ms</td><td style="color:var(--green)">PASS</td></tr>
          <tr><td>tt_metal_bfp8</td><td>bfp8_b</td><td>0.999976</td><td>0.011000</td><td>31.8 / 55.0 ms</td><td style="color:var(--green)">PASS</td></tr>
        </tbody>
      </table>`;
    },
  },
};

function renderBench(key) {
  const entry = BENCHMARKS[key];
  if (!entry) return;
  document.getElementById("bench-content").innerHTML = entry.render();
  document.getElementById("bench-note").textContent = entry.note;
}

document.addEventListener("DOMContentLoaded", () => {
  // Initial benchmark view
  renderBench("gateway");

  // Benchmark tab switching
  document.querySelectorAll(".bench-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".bench-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderBench(btn.dataset.bench);
    });
  });

  // Project category filtering
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll(".project-card").forEach((card) => {
        if (filter === "all" || card.dataset.category === filter) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  // Copy portfolio URL button
  const copyBtn = document.getElementById("copy-url-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = "https://drmysore.github.io/";
      try {
        await navigator.clipboard.writeText(url);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Copied URL ✓";
        setTimeout(() => (copyBtn.textContent = orig), 1800);
      } catch {
        copyBtn.textContent = url;
      }
    });
  }
});
