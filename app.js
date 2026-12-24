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
    note: "CPU-verifiable PyTorch reference benchmarks & analytical simulations (Python 3.12, PyTorch 2.16.0+cpu, 536 passing unit tests). Source: drmysore/inference-frontier-2026 RESULTS.md.",
    render() {
      return `<table class="bench-subtable">
        <thead><tr><th>Module</th><th>Technique</th><th>Measured / Analytical Result</th></tr></thead>
        <tbody>
          <tr><td>nvfp4.py</td><td>NVFP4 vs MXFP4 vs MixFP4</td><td style="color:var(--green)">+5.39 dB SQNR on outliers (21.09 vs 15.70 dB)</td></tr>
          <tr><td>dflash_spec.py</td><td>DFlash block-diffusion specdec</td><td style="color:var(--green)">3.90× vs 2.90× serial EAGLE (TV = 0.00525)</td></tr>
          <tr><td>dflash_online.py</td><td>DFlash2 online alignment (drift)</td><td style="color:var(--green)">2.94× adaptive B+refresh vs 1.99× static*</td></tr>
          <tr><td>fp8_kv.py</td><td>MLA + FP8-E4M3 KV (8K–128K)</td><td style="color:var(--green)">7.01× compression (cos 0.998305 at 128K)*</td></tr>
          <tr><td>moe_tiering.py</td><td>3-tier GPU → RAM → NVMe MoE</td><td>139.72 tok/s Zipf LFU vs 38.13 tok/s LRU (3.66×)*</td></tr>
          <tr><td>pd_scheduler.py</td><td>Disaggregated P/D + radix cache</td><td>Hit 47.6% → 84.4%; TTFT p50 5.4× faster*</td></tr>
          <tr><td>slo_scheduler.py</td><td>Chunked prefill + SLO admission</td><td style="color:var(--green)">Overload goodput 13.69 vs 0.11 req/s FCFS*</td></tr>
          <tr><td>cost_model.py</td><td>Cost/token (10 accelerators)</td><td>Q3-32B FP4 B=32: MI355X $0.2536/1M (3:1)*</td></tr>
          <tr><td>hadamard_gptq.py</td><td>Hadamard rotation + GPTQ W4</td><td style="color:var(--green)">GPTQ W4 22.66 → 26.62 dB (+3.96) after rotation</td></tr>
          <tr><td>cost_model_tco.py</td><td>Self-hosted TCO vs cloud</td><td>GB200 self-hosted break-even util 37.9%*</td></tr>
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

const RADAR_TOP5 = {
  fetched_at: "2026-12-24T17:10:22Z",
  total_repos: 200,
  categories: [
    {
      category: "LLM Inference",
      repos: [
        { name: "vllm-project/vllm", url: "https://github.com/vllm-project/vllm", stars: 99524, desc: "A high-throughput and memory-efficient inference and serving engine for LLMs" },
        { name: "deepseek-ai/DeepInfer", url: "https://github.com/deepseek-ai/DeepInfer", stars: 28230, desc: "DeepInfer: High-performance, large-scale inference framework for DeepSeek models" },
        { name: "mlc-ai/web-llm", url: "https://github.com/mlc-ai/web-llm", stars: 19506, desc: "High-performance In-browser LLM Inference Engine" },
        { name: "FlashML-org/FreeToken", url: "https://github.com/FlashML-org/FreeToken", stars: 18146, desc: "FreeToken brings datacenter-scale model serving to your desktop. Run massive models loc..." },
        { name: "alibaba/MNN", url: "https://github.com/alibaba/MNN", stars: 16844, desc: "MNN: A blazing-fast, lightweight inference engine battle-tested by Alibaba, powering hi..." },
      ],
    },
    {
      category: "GPU Kernels",
      repos: [
        { name: "Dao-AILab/flash-attention", url: "https://github.com/Dao-AILab/flash-attention", stars: 25475, desc: "Fast and memory-efficient exact attention" },
        { name: "deepseek-ai/FlashMLA", url: "https://github.com/deepseek-ai/FlashMLA", stars: 13384, desc: "FlashMLA: Efficient Multi-head Latent Attention Kernels" },
        { name: "NVIDIA/cutlass", url: "https://github.com/NVIDIA/cutlass", stars: 10873, desc: "CUDA Templates and Python DSLs for High-Performance Linear Algebra" },
        { name: "NVIDIA/cuda-samples", url: "https://github.com/NVIDIA/cuda-samples", stars: 9876, desc: "Samples for CUDA Developers which demonstrates features in CUDA Toolkit" },
        { name: "deepseek-ai/DeepGEMM", url: "https://github.com/deepseek-ai/DeepGEMM", stars: 9298, desc: "DeepGEMM: clean and efficient BLAS kernel library on GPU" },
      ],
    },
    {
      category: "Speculative/Edge",
      repos: [
        { name: "ggml-org/llama.cpp", url: "https://github.com/ggml-org/llama.cpp", stars: 140514, desc: "LLM inference in C/C++" },
        { name: "Niko1221/Strata", url: "https://github.com/Niko1221/Strata", stars: 68742, desc: "Big AI models on any consumer hardware: one-click install for Windows / Linux / Mac. St..." },
        { name: "JustVugg/colibri", url: "https://github.com/JustVugg/colibri", stars: 57589, desc: "A hierarchical inference engine for frontier MoE models: hot experts on the GPU (CUDA,..." },
        { name: "jundot/omlx", url: "https://github.com/jundot/omlx", stars: 26231, desc: "LLM inference server with continuous batching & SSD caching for Apple Silicon \u2014 managed..." },
        { name: "antirez/ds4", url: "https://github.com/antirez/ds4", stars: 25275, desc: "DeepSeek 4 Flash and PRO local inference engine for Metal, CUDA and ROCm" },
      ],
    },
    {
      category: "JEPA & World Models",
      repos: [
        { name: "NVIDIA/cosmos", url: "https://github.com/NVIDIA/cosmos", stars: 12699, desc: "NVIDIA Cosmos is an open platform of world models, datasets, and tools that enables dev..." },
        { name: "NVlabs/Sana", url: "https://github.com/NVlabs/Sana", stars: 10069, desc: "SANA & Sol: Efficient Generative Models and Full-Stack Training & Inference Engines for..." },
        { name: "deeplethe/utopia", url: "https://github.com/deeplethe/utopia", stars: 7160, desc: "World's first open-source enterprise world model." },
        { name: "facebookresearch/vjepa2", url: "https://github.com/facebookresearch/vjepa2", stars: 5070, desc: "PyTorch code and models for VJEPA2 self-supervised learning from video." },
        { name: "lucas-maes/le-wm", url: "https://github.com/lucas-maes/le-wm", stars: 4736, desc: "Official code base for LeWorldModel: Stable End-to-End Joint-Embedding Predictive Archi..." },
      ],
    },
    {
      category: "RLVR/Reasoning",
      repos: [
        { name: "hiyouga/LlamaFactory", url: "https://github.com/hiyouga/LlamaFactory", stars: 76703, desc: "Unified Efficient Fine-Tuning of 100+ LLMs & VLMs (ACL 2024)" },
        { name: "verl-project/verl", url: "https://github.com/verl-project/verl", stars: 24661, desc: "verl/HybridFlow: A Flexible and Efficient RL Post-Training Framework" },
        { name: "huggingface/trl", url: "https://github.com/huggingface/trl", stars: 20080, desc: "Train transformer language models with reinforcement learning." },
        { name: "modelscope/ms-swift", url: "https://github.com/modelscope/ms-swift", stars: 16365, desc: "ModelScope's open-source LLM training framework: fine-tune and post-train 1000+ LLMs, m..." },
        { name: "Farama-Foundation/Gymnasium", url: "https://github.com/Farama-Foundation/Gymnasium", stars: 12944, desc: "A standard API for single-agent reinforcement learning environments, with popular refer..." },
      ],
    },
    {
      category: "Frontier Architectures",
      repos: [
        { name: "deepspeedai/DeepSpeed", url: "https://github.com/deepspeedai/DeepSpeed", stars: 43505, desc: "DeepSpeed is a deep learning optimization library that makes distributed training and i..." },
        { name: "NVIDIA/Megatron-LM", url: "https://github.com/NVIDIA/Megatron-LM", stars: 18879, desc: "Framework for distributed pre-training and post-training of generative AI models." },
        { name: "BlinkDL/RWKV-LM", url: "https://github.com/BlinkDL/RWKV-LM", stars: 14816, desc: "RWKV (pronounced RwaKuv) is an RNN with great LLM performance, which can also be direct..." },
        { name: "BlinkDL/ChatRWKV", url: "https://github.com/BlinkDL/ChatRWKV", stars: 9469, desc: "ChatRWKV is like ChatGPT but powered by RWKV (100% RNN) language model, and open source." },
        { name: "josStorer/RWKV-Runner", url: "https://github.com/josStorer/RWKV-Runner", stars: 6511, desc: "A RWKV management and startup tool, full automation, only 8MB. And provides an interfac..." },
      ],
    },
    {
      category: "AI Agents",
      repos: [
        { name: "deepseek-ai/deepseek-harness", url: "https://github.com/deepseek-ai/deepseek-harness", stars: 299769, desc: "DeepSeek Harness: Everything is a Plugin." },
        { name: "NousResearch/hermes-agent", url: "https://github.com/NousResearch/hermes-agent", stars: 275912, desc: "The agent that grows with you" },
        { name: "firecrawl/firecrawl", url: "https://github.com/firecrawl/firecrawl", stars: 223685, desc: "Firecrawl is the knowledge infrastructure to make your agents smarter. It connects your..." },
        { name: "stablyai/orca", url: "https://github.com/stablyai/orca", stars: 210314, desc: "Orca lets you run a fleet of bots with your own subscription (e.g. Claude Code, Grok, A..." },
        { name: "Significant-Gravitas/AutoGPT", url: "https://github.com/Significant-Gravitas/AutoGPT", stars: 188712, desc: "AutoGPT gives you a team of AI experts for research, content, sales, and operations. Us..." },
      ],
    },
    {
      category: "Evaluation",
      repos: [
        { name: "ifixai-ai/iFixAi", url: "https://github.com/ifixai-ai/iFixAi", stars: 47353, desc: "Independent Auditing of AI Agents. Run by human or the agent itself, to answer the most..." },
        { name: "langfuse/langfuse", url: "https://github.com/langfuse/langfuse", stars: 39018, desc: "\ud83e\udea2 Open source AI engineering platform: AI Gateway, agent observability, evals, and prom..." },
        { name: "mlflow/mlflow", url: "https://github.com/mlflow/mlflow", stars: 30055, desc: "The open source AI engineering platform for agents, LLMs, and ML models. MLflow enables..." },
        { name: "promptfoo/promptfoo", url: "https://github.com/promptfoo/promptfoo", stars: 28814, desc: "Test your prompts, agents, and RAGs. Red teaming/pentesting/vulnerability scanning for..." },
        { name: "comet-ml/opik", url: "https://github.com/comet-ml/opik", stars: 23712, desc: "Debug, evaluate, and monitor your LLM applications, RAG systems, and agentic workflows..." },
      ],
    },
  ],
};

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtStars(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function fmtUsd(v) {
  if (v >= 100) return `$${v.toFixed(1)}`;
  if (v >= 1) return `$${v.toFixed(2)}`;
  if (v >= 0.01) return `$${v.toFixed(3)}`;
  return `$${v.toFixed(4)}`;
}

function fmtNum(v) {
  if (v >= 1000) return Math.round(v).toLocaleString("en-US");
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

function renderBench(key) {
  const entry = BENCHMARKS[key];
  if (!entry) return;
  document.getElementById("bench-content").innerHTML = entry.render();
  document.getElementById("bench-note").textContent = entry.note;
}

function renderRadar() {
  const grid = document.getElementById("radar-grid");
  const note = document.getElementById("radar-note");
  if (!grid) return;

  grid.innerHTML = RADAR_TOP5.categories
    .map(
      (cat) => `
      <div class="card radar-card">
        <h3>
          <span>${escHtml(cat.category)}</span>
          <span class="tag tag-cyan">Top 5</span>
        </h3>
        <ul class="radar-list">
          ${cat.repos
            .map(
              (r) => `
            <li>
              <div class="radar-item-top">
                <a href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escHtml(r.name)}</a>
                <span class="radar-stars">★ ${fmtStars(r.stars)}</span>
              </div>
              <p class="radar-desc">${escHtml(r.desc)}</p>
            </li>`
            )
            .join("")}
        </ul>
      </div>`
    )
    .join("");

  if (note) {
    note.innerHTML = `Live GitHub API snapshot fetched <code>${escHtml(RADAR_TOP5.fetched_at)}</code> · ${RADAR_TOP5.total_repos} unique active repos across ${RADAR_TOP5.categories.length} categories in <a href="https://github.com/drmysore/frontier-ai-200-radar" target="_blank" rel="noopener noreferrer" style="color:var(--cyan);">drmysore/frontier-ai-200-radar</a>.`;
  }
}

async function initCostExplorer() {
  const errEl = document.getElementById("cost-error");
  const uiEl = document.getElementById("cost-ui");
  if (!errEl || !uiEl) return;

  try {
    const resp = await fetch("data/cost_explorer.json");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();

    const ax = data.axes;
    const hwMap = Object.fromEntries(data.hardware.map((h) => [h.key, h]));
    const modelMap = Object.fromEntries(data.models.map((m) => [m.key, m]));

    const fill = (id, vals, labelFn, defaultIdx) => {
      const el = document.getElementById(id);
      el.innerHTML = vals
        .map((v, i) => `<option value="${i}"${i === defaultIdx ? " selected" : ""}>${escHtml(labelFn(v))}</option>`)
        .join("");
      return el;
    };

    const sHw = fill("cx-hw", ax.hardware, (k) => `${hwMap[k].label} ($${hwMap[k].usd_hr}/hr)`, 0);
    const sModel = fill("cx-model", ax.model, (k) => modelMap[k].label, Math.max(0, ax.model.indexOf("qwen3_32b")));
    const sPrec = fill("cx-prec", ax.precision, (p) => p.toUpperCase(), Math.max(0, ax.precision.indexOf("fp4")));
    const sBatch = fill("cx-batch", ax.batch_size, (b) => `B = ${b}`, Math.max(0, ax.batch_size.indexOf(32)));
    const sSpec = fill("cx-spec", ax.spec_speedup, (s) => `${s.toFixed(1)}×`, 0);
    const sPrefix = fill("cx-prefix", ax.prefix_hit_rate, (p) => `${Math.round(p * 100)}%`, 0);

    const nM = ax.model.length;
    const nP = ax.precision.length;
    const nB = ax.batch_size.length;
    const nS = ax.spec_speedup.length;
    const nPh = ax.prefix_hit_rate.length;

    const update = () => {
      const hi = Number(sHw.value);
      const mi = Number(sModel.value);
      const pi = Number(sPrec.value);
      const bi = Number(sBatch.value);
      const si = Number(sSpec.value);
      const phi = Number(sPrefix.value);
      const idx = ((((hi * nM + mi) * nP + pi) * nB + bi) * nS + si) * nPh + phi;
      const row = data.rows[idx];
      if (!row) return;
      // [in_usd, out_usd, bl_usd, d_tps, p_tps, j_out, fit, tier_i, cp_i]
      const [inUsd, outUsd, blUsd, dTps, pTps, jOut, fit, tierI, cpI] = row;
      const hw = hwMap[ax.hardware[hi]];
      const tier = data.tiers[tierI];
      const cp = data.compute_precisions[cpI];

      document.getElementById("cx-bl-usd").textContent = fmtUsd(blUsd);
      document.getElementById("cx-io-usd").textContent = `${fmtUsd(inUsd)} / ${fmtUsd(outUsd)}`;
      document.getElementById("cx-tps").textContent = `${fmtNum(dTps)} / ${fmtNum(pTps)}`;
      document.getElementById("cx-energy").textContent = `${fmtNum(jOut)} J`;

      const fitLabel = fit ? "Fits HBM/VRAM" : `Offload (${tier})`;
      const srcLink = hw.pricing_url
        ? `<a href="${escHtml(hw.pricing_url)}" target="_blank" rel="noopener noreferrer">Pricing src (${escHtml(hw.pricing_date || "ref")}) ↗</a>`
        : "";
      document.getElementById("cx-meta").innerHTML = [
        `<span>Fit: <strong style="color:${fit ? "var(--green)" : "var(--amber)"}">${escHtml(fitLabel)}</strong></span>`,
        `<span>Compute: <strong>${escHtml(cp.toUpperCase())}</strong></span>`,
        `<span>Rate: <strong>$${hw.usd_hr}/hr</strong></span>`,
        `<span>TDP: <strong>${hw.tdp_w} W</strong></span>`,
        `<span>Mem: <strong>${hw.hbm_gb} GB @ ${hw.bw_gbs} GB/s</strong></span>`,
        srcLink,
      ]
        .filter(Boolean)
        .join("");
    };

    [sHw, sModel, sPrec, sBatch, sSpec, sPrefix].forEach((el) => el.addEventListener("change", update));
    update();
  } catch (err) {
    uiEl.style.display = "none";
    errEl.style.display = "block";
    errEl.textContent = `Unable to load cost_explorer.json (${err.message}).`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Initial benchmark view
  renderBench("gateway");
  renderRadar();
  initCostExplorer();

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
