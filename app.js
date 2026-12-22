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
  fleet: {
    note: "Heterogeneous 8-node fleet (2× GB200 NVL72 + 2× MI350X + 2× H100 + 2× TPU v6e) with 2 XID faults, vLLM AFD (10A:6F, 32K MoE), 6-worker vLLM+SGLang Mooncake KV router, and Mooncake Elastic EP. Source: drmysore/inference-frontier-2026 RESULTS.md (Sections 7–8).",
    render() {
      const rows = [
        { label: "dynamo_llmd_mooncake", val: 88.7, unit: "% hit · 5.33 ms p50", pct: 100, primary: true },
        { label: "pure_kv_affinity", val: 43.9, unit: "% hit · 244 ms p50", pct: 49.5, primary: false },
        { label: "least_queue", val: 41.1, unit: "% hit · 48.0 ms p50", pct: 46.3, primary: false },
        { label: "round_robin", val: 31.6, unit: "% hit · 53.3 ms p50", pct: 35.6, primary: false },
      ];
      return (
        rows
          .map(
            (r) => `
          <div class="bench-row">
            <div class="bench-label">${r.label}</div>
            <div class="bar-track">
              <div class="bar-fill ${r.primary ? "" : "muted-bar"}" style="width:${r.pct}%"></div>
            </div>
            <div class="bench-val">${r.val}% <span style="color:var(--muted);font-size:0.75rem">${r.unit.split(" · ")[1]}</span></div>
          </div>`
          )
          .join("") +
        `<table class="bench-subtable">
          <thead><tr><th>Orchestration / Engine</th><th>Workload</th><th>Measured Result</th></tr></thead>
          <tbody>
            <tr><td style="color:var(--cyan);font-weight:600">Dynamo / llm-d Elastic Fleet</td><td>4 shifting windows + 2 XID faults</td><td style="color:var(--green);font-weight:600">100% TTFT &amp; TPOT SLO · 0 dropped (vs 37 static)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">vLLM AFD (10 Attn : 6 FFN)</td><td>32K context MoE decode</td><td style="color:var(--green);font-weight:600">1,550 vs 1,226 tok/s/die (+26.4%)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Mooncake KV-Aware Router</td><td>6 mixed vLLM + SGLang workers</td><td style="color:var(--green)">88.7% hit (81.3% HBM + 7.5% remote) · 10.0× TTFT p50</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Mooncake Elastic EP</td><td>8 ranks, 128 experts, Zipf α=1.35</td><td style="color:var(--green)">Imbalance 6.51× → 1.43× · p99 8.27 → 2.30 ms (3.59×)</td></tr>
          </tbody>
        </table>`
      );
    },
  },
  engine: {
    note: "CPU-verifiable PyTorch & Triton kernel-fusion benchmarks (Python 3.12, PyTorch CPU, 73 passing unit tests). Source: drmysore/inference-frontier-2026 RESULTS.md (Sections 1–6).",
    render() {
      return `<table class="bench-subtable">
        <thead><tr><th>Module</th><th>Technique</th><th>Measured Result</th></tr></thead>
        <tbody>
          <tr><td>nvfp4.py / triton_nvfp4.py</td><td>NVFP4 vs MXFP4 + packed E2M1 GEMV</td><td style="color:var(--green)">+5.39 dB SQNR · 0.00e+00 rel L2 · 4.5001 bpe</td></tr>
          <tr><td>fused_ops.py</td><td>Tiled Online-Softmax Attn (Flash)</td><td style="color:var(--green)">17.00× HBM cut (2281.7 → 134.2 MB · 3.58e-07 diff)</td></tr>
          <tr><td>fused_ops.py</td><td>Fused SwiGLU &amp; Add+RMSNorm+FP8</td><td style="color:var(--green)">2.73× SwiGLU · 1.86× Add+RMSNorm+FP8 · 2.00× MoE</td></tr>
          <tr><td>dflash_spec.py</td><td>DFlash &amp; DFlash2 Online Alignment</td><td style="color:var(--green)">3.90× vs 2.90× EAGLE · +1.16× under 3-domain drift</td></tr>
          <tr><td>moe_tiering.py</td><td>3-tier GPU → RAM → NVMe MoE</td><td>139.7 tok/s Zipf LFU vs 38.1 tok/s LRU (3.66×)</td></tr>
          <tr><td>mla_kv.py / paged_kv.py</td><td>MLA-FP8 (128K) &amp; Paged Block Table</td><td style="color:var(--green)">128K KV 671.1 → 167.8 MB · RDMA 13.57 → 3.51 ms</td></tr>
          <tr><td>kv_eviction.py</td><td>sink_h2o vs FIFO / sink_recent</td><td>0.9996 cosine sim vs 0.1759 (FIFO)</td></tr>
        </tbody>
      </table>`;
    },
  },
  dec2026: {
    note: "Measured CPU PyTorch benchmarks for breaking Dec 14–22, 2026 releases & papers (Spec-MK, Progressive 2/3/4-Bit MoE, SealKV, DEFECT, KV-Cheese, Ville e-Process Stopping, ARCA, TrieDecision, CALICO, MeTAPlan, Escape Push — 55 new tests, 253 total across both repos). Sources: inference-frontier-2026 & jepa-frontier-research-2026.",
    render() {
      const rows = [
        { label: "DEFECT KV (2.13 BPE)", val: 7.32, unit: "× vs BF16 · 5.51× lower logit MSE", pct: 100, primary: true },
        { label: "SealKV 2-Bit (TCQ)", val: 6.12, unit: "× vs BF16 · 22.94 dB · 100% needle", pct: 83.6, primary: true },
        { label: "Adaptive MoE (16b)", val: 4.48, unit: "× less I/O · 8.93× lower MSE vs 2b", pct: 61.2, primary: true },
        { label: "ARCA CoT Control", val: 3.27, unit: "× fewer tokens · 90.0% (+23.3 pp)", pct: 44.7, primary: true },
        { label: "TrieDecision (3-Lvl)", val: 3.21, unit: "× FLOP speedup · 0.0 leakage", pct: 43.9, primary: false },
      ];
      return (
        rows
          .map(
            (r) => `
          <div class="bench-row">
            <div class="bench-label">${r.label}</div>
            <div class="bar-track">
              <div class="bar-fill ${r.primary ? "" : "muted-bar"}" style="width:${r.pct}%"></div>
            </div>
            <div class="bench-val">${r.val.toFixed(2)}× <span style="color:var(--muted);font-size:0.75rem">${r.unit.split(" · ")[1]}</span></div>
          </div>`
          )
          .join("") +
        `<table class="bench-subtable">
          <thead><tr><th>Dec 14–22, 2026 Breakthrough</th><th>Paper / Release</th><th>Measured Gain vs. Baseline</th></tr></thead>
          <tbody>
            <tr><td style="color:var(--cyan);font-weight:600">Spec-MK MegaKernel</td><td>arXiv:2612.30452 (Dec 18)</td><td style="color:var(--green);font-weight:600">0.0 diff · 1.34–1.47× vs SGLang (B200) · 1.38–1.54× (MI350X)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Adaptive 2/3/4-Bit MoE</td><td>arXiv:2612.31103 (Dec 21)</td><td style="color:var(--green)">+6.0 dB/plane · 4.48× less traffic · 8.93× lower MSE vs uniform 2b</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">SealKV / DEFECT / KV-Cheese</td><td>arXiv:2612.02036 / 22714 / 22802</td><td style="color:var(--green)">22.94 dB 2b · 5.51× lower logit MSE @ 2.13 BPE · 60% evict, 0 reprefill, 2.3× tput</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">ARCA &amp; Ville e-Process</td><td>arXiv:2612.31065 / 04034</td><td style="color:var(--green);font-weight:600">ARCA 66.7→90.0% @ 3.27× fewer toks · e-Process -59.8% (Type-I 0.0275)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">TrieDecision (Open-Set)</td><td>arXiv:2612.30851 (Dec 17)</td><td style="color:var(--green)">0.0 upward/lateral leakage · 3.21× FLOP speedup · 93.9% vs 42.1% acc</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">CALICO / MeTAPlan / Push</td><td>arXiv:2612.03945 / 03543 / 08401</td><td style="color:var(--green);font-weight:600">-95.0% overconf (9.76× regret cut) · -55.4% CF TTA MSE (+20 pp plan) · +3.0 pp Sudoku</td></tr>
          </tbody>
        </table>`
      );
    },
  },
  radar200: {
    note: "Live GitHub-verified 200-repository Frontier AI Radar (4,810,764 combined stars across 8 domains × 25 repos). Currently 47/200 contributed (55 verified DCO-signed PR branches — all 8 domains active!); daily GH Actions cron refreshes the queue for the remaining 153 repos. Source: drmysore/frontier-ai-200-radar.",
    render() {
      const rows = [
        { label: "Speculative & Edge (20/25)", val: 80.0, unit: "% · 20 branches", pct: 80.0, primary: true },
        { label: "Inference & Serving (8/25)", val: 32.0, unit: "% · 14 branches", pct: 32.0, primary: true },
        { label: "JEPA & World Models (6/25)", val: 24.0, unit: "% · 6 branches", pct: 24.0, primary: true },
        { label: "GPU Kernels & Quant (6/25)", val: 24.0, unit: "% · 8 branches", pct: 24.0, primary: true },
        { label: "Frontier Arch / RLVR (5/50)", val: 10.0, unit: "% · 5 branches", pct: 14.0, primary: false },
        { label: "Agents/MCP & Eval (2/50)", val: 4.0, unit: "% · 2 branches", pct: 8.0, primary: false },
      ];
      return (
        rows
          .map(
            (r) => `
          <div class="bench-row">
            <div class="bench-label">${r.label}</div>
            <div class="bar-track">
              <div class="bar-fill ${r.primary ? "" : "muted-bar"}" style="width:${r.pct}%"></div>
            </div>
            <div class="bench-val">${r.val.toFixed(0)}% <span style="color:var(--muted);font-size:0.75rem">${r.unit.split(" · ")[1]}</span></div>
          </div>`
          )
          .join("") +
        `<table class="bench-subtable">
          <thead><tr><th>Wave 6 Parallel Fleet (10 Repos)</th><th>Domain</th><th>Verified Upstream Fix &amp; CPU Tests</th></tr></thead>
          <tbody>
            <tr><td style="color:var(--cyan);font-weight:600">Dao-AILab/flash-attention</td><td>Kernels / CuTe</td><td style="color:var(--green)">Guarded bwd_pack_gqa_heuristic vs empty batch/seq (166+78 pytest)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">tile-ai/tilelang</td><td>Kernels / Quant</td><td style="color:var(--green);font-weight:600">Masked source_bits in general_compress (28/28; 20 failed pre-fix)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">huggingface/trl</td><td>RLVR / PPO</td><td style="color:var(--green);font-weight:600">Fixed 5.545 logit-shift cancellation in ChunkedLogProb (17/17 pass)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">lucidrains/titans-pytorch</td><td>Frontier Arch</td><td style="color:var(--green);font-weight:600">Bottom-right cached causal mask alignment (6/6 fp64 + 296/296)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">google-deepmind/gemma</td><td>Frontier Arch</td><td style="color:var(--green)">Validated LoRA einsum weights_shape &amp; subscripts (3/3 pytest)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Farama-Foundation/Gymnasium</td><td>World Models</td><td style="color:var(--green)">Tuple index bounds &amp; neg-index duplicate check (20/20 + ruff)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">nicklashansen/tdmpc2</td><td>World Models</td><td style="color:var(--green);font-weight:600">Clamped two_hot upper boundary wrap-around (13/13; 9 failed pre-fix)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">modelcontextprotocol/python-sdk</td><td>Agents / MCP</td><td style="color:var(--green)">Bounded ModelPreferences priorities to [0.0, 1.0] (494/494 pytest)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">EleutherAI/lm-evaluation-harness</td><td>Eval Systems</td><td style="color:var(--green)">Normalized strip &amp; empty-branch skip in regex filter (12/12 pass)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">ml-explore/mlx-lm</td><td>Edge / MLX</td><td style="color:var(--green)">Fixed NUL byte decode &amp; finalize() KeyError (6/6 + 255 subtests)</td></tr>
          </tbody>
        </table>`
      );
    },
  },
  jepa: {
    note: "Parameter-matched (~21.4K params) CPU PyTorch ablations (seed=42, 139/139 pytest passing) proving OmniFlow-WM strictly beats Deterministic JEPA (LeWM + SIGReg) across multimodal branching, OOD distractors, long-horizon safe planning, and epistemic uncertainty, plus Dec 2026 CALICO & MeTAPlan. Source: drmysore/jepa-frontier-research-2026.",
    render() {
      const rows = [
        { label: "OmniFlow-WM (Full)", val: 100.0, unit: "% plan · 100% hazard avoid · 0.0649 OOD MSE", pct: 100, primary: true },
        { label: "OmniFlow-NoSG", val: 62.5, unit: "% plan · 50% hazard avoid · 0.1474 OOD MSE", pct: 62.5, primary: false },
        { label: "OmniFlow-NoFork", val: 12.5, unit: "% plan · 62.5% hazard avoid · 0.2474 OOD MSE", pct: 12.5, primary: false },
        { label: "DeterministicJEPA", val: 12.5, unit: "% plan · 50% hazard avoid · 0.9155 OOD MSE", pct: 12.5, primary: false },
      ];
      return (
        rows
          .map(
            (r) => `
          <div class="bench-row">
            <div class="bench-label">${r.label}</div>
            <div class="bar-track">
              <div class="bar-fill ${r.primary ? "" : "muted-bar"}" style="width:${r.pct}%"></div>
            </div>
            <div class="bench-val">${r.val.toFixed(1)}% <span style="color:var(--muted);font-size:0.75rem">${r.unit.split(" · ")[2]}</span></div>
          </div>`
          )
          .join("") +
        `<table class="bench-subtable">
          <thead><tr><th>Architecture / Axis</th><th>Baseline (Det-JEPA / LeWM)</th><th>Beyond-JEPA Measured Result</th></tr></thead>
          <tbody>
            <tr><td style="color:var(--cyan);font-weight:600">OmniFlow-WM (All 4 Axes)</td><td>1.301 mode · 0.916 OOD · 0.545 h=8 · 12.5% plan</td><td style="color:var(--green);font-weight:600">0.221 (5.9×) · 0.065 (14.1×) · 0.091 (6.0×) · 100% plan · 0.990 AUROC</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">CALICO &amp; MeTAPlan (Dec '26)</td><td>2.449 overconf · 47.8% fail · 30% Naive TTA</td><td style="color:var(--green);font-weight:600">0.123 (-95%) · 4.2% fail · 9.76× regret cut · 50% TTA plan (-55.4% CF MSE)</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">MoP-JEPA &amp; S-JEPA (Paradox)</td><td>100.0% midpoint collapse · 1.181 Chamfer</td><td style="color:var(--green);font-weight:600">0.46% collapse (MoP) · 0.081 Chamfer (14.5×) · 100% coverage · 1.000 AUROC</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Flow-JEPA (arXiv:2608.29029)</td><td>OOD R² 0.541 · OOD CEM 68.8% · OOD MSE 0.306</td><td style="color:var(--green)">OOD R² 0.845 · OOD CEM 81.3% · 1.62× lower OOD MSE · 3.20× ODE scaling</td></tr>
            <tr><td style="color:var(--cyan);font-weight:600">Semigroup + Fork-JEPA</td><td>h=8 LRC 0.885 · 89.8% counterfactual acc</td><td style="color:var(--green)">h=8 LRC 0.289 (3.06×) · 8.03× composition gap · 97.3% action ranking</td></tr>
          </tbody>
        </table>`
      );
    },
  },
  deepmind: {
    note: "CPU-verifiable PyTorch reference implementations of late-2026 Google DeepMind breakthroughs (Gemma 4 arXiv:2607.02770, Genie 4 Oct–Nov 2026, AlphaEvolve). Source: drmysore/inference-frontier-2026 RESULTS.md (Section 9).",
    render() {
      return `<table class="bench-subtable">
        <thead><tr><th>DeepMind System</th><th>Implemented Architecture / Loop</th><th>Measured Result</th></tr></thead>
        <tbody>
          <tr><td style="color:var(--cyan);font-weight:600">Gemma 4 (arXiv:2607.02770)</td><td>Per-Layer Embeddings (PLE) + Type-Safe Shared KV</td><td style="color:var(--green);font-weight:600">41.7% KV saved (50.3 → 29.4 MB @ 32K, sliding/global safe)</td></tr>
          <tr><td style="color:var(--cyan);font-weight:600">Genie 4 World Model</td><td>Action + Live Prompt-Steered Latent Dynamics</td><td style="color:var(--green);font-weight:600">5.30× drift reduction (MSE 0.1882 → 0.0355) · 23 → 48 steps</td></tr>
          <tr><td style="color:var(--cyan);font-weight:600">AlphaEvolve Policy Search</td><td>Closed-Loop Evolutionary KV-Router Evaluator</td><td style="color:var(--green)">6 gens / 31 evals → 48.00 ms TTFT p99 on 6-worker cluster</td></tr>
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
  renderBench("dec2026");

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
