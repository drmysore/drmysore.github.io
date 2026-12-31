const BENCHMARKS = {
  frontier_codesign: {
    note: "Measured locally via scripts/run_all.py on CPU (Rust 1.100, Go 1.24, Python 3.12 stdlib; zero external crates, Go modules, or Python packages). Disaggregated NVLink/PCIe4 crossover is explicitly marked analytical in benchmarks/results.json.",
    render() {
      const bars = [
        { label: "NVFP4 Outlier SQNR", val: "20.82 dB (+6.92 vs MXFP4)", pct: 100, secondary: false },
        { label: "WHT+MXFP4 Outlier SQNR", val: "19.72 dB (+5.82 vs MXFP4)", pct: 95, secondary: false },
        { label: "Naive MXFP4 Outlier SQNR", val: "13.90 dB", pct: 67, secondary: true },
        { label: "Go KV-Aware Prefix Hit", val: "79.2% (16,330 req/s)", pct: 79, secondary: false },
        { label: "Go Round-Robin Prefix Hit", val: "19.2% (11,069 req/s)", pct: 19, secondary: true },
        { label: "CBF Shield Hazard Avoided", val: "100.0% (vs 0.0% unshielded)", pct: 100, secondary: false },
      ];
      return `
        <div class="bench-bars">
          ${bars
            .map(
              (b) => `
            <div class="bench-row">
              <div>${b.label}</div>
              <div class="bar-track"><div class="bar-fill ${b.secondary ? "secondary" : ""}" style="width:${b.pct}%"></div></div>
              <div class="bench-val">${b.val}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>Pillar</th><th>Measured Result</th><th>Honest Failure Mode / Boundary</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="mono">Rust + SV/SVA (13 tests)</td>
                <td class="good">65,536 vectors, 0 14-bit err · NVFP4 20.817 dB · HEFT 2.00× (801 vs 1,605 µs)</td>
                <td>13-bit wraps 6×; high-CCR PCIe3/Eth HEFT (2,202 µs) trails 1-GPU due to greedy root placement</td>
              </tr>
              <tr>
                <td class="mono">Hetero Compute (Python, sim)</td>
                <td class="good">MoE Zipf 2.27× (2.42 vs 5.49 ms/tok) · B200+MI300X -19.4% @ 75 ms SLA · 18-paper/repo radar</td>
                <td>Uniform routing drops HBM hit 69.3% → 19.8%; 120 ms SLA ties MI300X; 25G Eth fails (105 ms xfer)</td>
              </tr>
              <tr>
                <td class="mono">Go 1.24 Serving (4 race tests)</td>
                <td class="good">16,330.4 req/s (+47.5%) · 79.2% hit · SpecDec TV 0.0019 (DFlash 6.03×)</td>
                <td>Analytical PCIe Gen4 (32 GB/s) loses at 256/2K/8K tok vs NVLink 900 GB/s winning all 3</td>
              </tr>
              <tr>
                <td class="mono">JEPA Safety (Python stdlib)</td>
                <td class="good">SIGReg e-rank 2.77 → 3.43 · additive CF R² 1.000 · CBF violations 100% → 0%</td>
                <td>Multiplicative disturbance breaks residual reuse (delta R² 0.800 → 0.605)</td>
              </tr>
              <tr>
                <td class="mono">SciML / Quantum / Photonics</td>
                <td class="good">Verlet 67,828× drift cut · Grover 0.9453 · ZNE 11.67× · MZI ideal err 0.0</td>
                <td>Euler drifts 9.54; QEC p=0.65 hurts (d3→d7: 0.724→0.795); MZI noise drops fidelity to 0.839</td>
              </tr>
              <tr>
                <td class="mono">Bio-Neuro / Quant (synthetic)</td>
                <td class="good">LIF 91.78% sparse · E(3) err 4.44e-16 · AS inv RMS 7.75 → 5.83</td>
                <td>Naive MLP breaks SO(3) (0.504 err); leaked random CV inflates Sharpe +14.56 vs -1.01 purged</td>
              </tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  silicon_tooling: {
    note: "Verified deterministic CPU runs and GitHub Actions CI across all three repositories. Differential RTL equivalence uses Rust reference/behavioral models paired with synthesizable SystemVerilog + SVA properties (zero external crates; no fabricated Haskell claims).",
    render() {
      const bars = [
        { label: "CAS Remote Action Cache", val: "180.5× (25.54 → 0.142 ms)", pct: 100, secondary: false },
        { label: "Hallucinated Claims Blocked", val: "5 / 5 (100%)", pct: 100, secondary: false },
        { label: "Hostile Paths / Egress Blocked", val: "4 / 4 (100%)", pct: 100, secondary: false },
        { label: "Clean 14-bit MXFP4 Cosim", val: "50,006 / 50,006 (0 err)", pct: 100, secondary: false },
        { label: "Buggy 13-bit Wrap Caught", val: "3 / 3 mutations caught", pct: 85, secondary: true },
      ];
      return `
        <div class="bench-bars">
          ${bars
            .map(
              (b) => `
            <div class="bench-row">
              <div>${b.label}</div>
              <div class="bar-track"><div class="bar-fill ${b.secondary ? "secondary" : ""}" style="width:${b.pct}%"></div></div>
              <div class="bench-val">${b.val}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>Repository</th><th>Stack</th><th>Verified Outcome</th><th>CI</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/silicon-agent-harness" target="_blank" rel="noopener noreferrer">silicon-agent-harness</a></td>
                <td>Python · Bazel · Docker/bwrap</td>
                <td class="good">4/4 hostile paths blocked · 4/4 grounded passed · 5/5 hallucinated/stale blocked · 180.5× CAS hit speedup</td>
                <td class="good">PASS</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/silicon-signoff-methodology" target="_blank" rel="noopener noreferrer">silicon-signoff-methodology</a></td>
                <td>Rust · Python · Bazel</td>
                <td class="good">7 findings parsed · expired/broad/invalid/unused waivers caught · noisy rule flagged REMOVE · AI PR gate PASS/BLOCK</td>
                <td class="good">PASS</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/rtl-rust-cosim-bench" target="_blank" rel="noopener noreferrer">rtl-rust-cosim-bench</a></td>
                <td>Rust · SystemVerilog · SVA</td>
                <td class="good">50,006 clean vectors (0 mismatches, max |acc_x4|=4,608) · caught 13-bit wrap (gold=1152 dut=-896)</td>
                <td class="good">PASS</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/hdl-diagnostics-lsp" target="_blank" rel="noopener noreferrer">hdl-diagnostics-lsp</a></td>
                <td>Rust · LSP · SARIF v2.1.0</td>
                <td class="good">6 SV/waiver rules (SV001–SV006) · live stdio JSON-RPC LSP handshake · rustc-style spans &amp; SARIF v2.1.0</td>
                <td class="good">CI</td>
              </tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  nvidia_stack: {
    note: "Measured local execution for TensorRT/ONNX JEPA (ONNX Runtime 1.32, PyTorch 2.16, 1 CPU thread) and TensorRT-LLM (PyTorch 2.16, 1 CPU thread); roofline-calibrated discrete-event simulation (R² = 0.9908) for NVIDIA Dynamo v1.8 multi-GPU clusters.",
    render() {
      const bars = [
        { label: "ORT Static INT8 JEPA", val: "0.192 ms (6.97×)", pct: 100, secondary: false },
        { label: "ORT Fused FP32 JEPA", val: "0.257 ms (5.19×)", pct: 74, secondary: false },
        { label: "PyTorch Eager JEPA", val: "1.336 ms (1.00×)", pct: 14, secondary: true },
        { label: "TRT-LLM Draft SpecDec", val: "178.7 tok/s (2.17×)", pct: 86, secondary: false },
        { label: "TRT-LLM Autoregressive", val: "82.5 tok/s (1.00×)", pct: 40, secondary: true },
      ];
      return `
        <div class="bench-bars">
          ${bars
            .map(
              (b) => `
            <div class="bench-row">
              <div>${b.label}</div>
              <div class="bar-track"><div class="bar-fill ${b.secondary ? "secondary" : ""}" style="width:${b.pct}%"></div></div>
              <div class="bench-val">${b.val}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>Repository</th><th>Subsystem</th><th>Measured / Simulated Outcome</th><th>Caveat</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/tensorrt-jepa-edge-compiler" target="_blank" rel="noopener noreferrer">tensorrt-jepa-edge-compiler</a></td>
                <td>ONNX Fusion + Static QDQ INT8</td>
                <td class="good">6.97× B=1 speedup (0.192 ms, 5,215 FPS); -50% encoder nodes; R² 0.855 vs 0.859</td>
                <td>NVFP4 (7.05×) degrades <code>encoder.stem.0.conv</code> unless kept mixed-precision</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/tensorrt-llm-kv-speculative-lab" target="_blank" rel="noopener noreferrer">tensorrt-llm-kv-speculative-lab</a></td>
                <td>Paged+Radix KV, NVFP4, SpecDec</td>
                <td class="good">59.4–69.1% KV mem saved; 3.56× NVFP4 (0.9935 cos); 2.17× Draft / 1.63× N-Gram (100% exact)</td>
                <td>CPU wall-clock PyTorch timings; GPU <code>trtllm-serve</code> configs included in <code>deploy/</code></td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/nvidia-dynamo-disaggregated-lab" target="_blank" rel="noopener noreferrer">nvidia-dynamo-disaggregated-lab</a></td>
                <td>Disagg P/D, Radix Router, NIXL</td>
                <td class="good">100% vs 28.2% goodput @ 16 RPS; -77.3% $/goodput tok (2P H100 + 2D A100); 63.9× lower NIXL stall</td>
                <td>Roofline cluster sim; heterogeneous A100 decode hits HBM ceiling at 19 RPS (66% goodput)</td>
              </tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  world_models: {
    note: "All 9 JEPA world-model benchmarks trained and evaluated from raw 32×32 RGB pixels (or 2-frame clips) on single-thread CPU PyTorch 2.16 (130 passing pytest checks across the 9 world-model repos).",
    render() {
      return `
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>Repository</th><th>Paper / Method</th><th>Key Result</th><th>Observed Boundary / Failure Mode</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/lewm-control-anomaly-lab" target="_blank" rel="noopener noreferrer">lewm-control-anomaly-lab</a></td>
                <td>LeWorldModel (<code>SIGReg</code>)</td>
                <td class="good">100% visual CEM; 0.961 probe R²; 0.910 VoE AUROC</td>
                <td>λ=0 collapses latent std 245× while MSE looks tiny (3.2e-5)</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/counterfactual-jepa-whatif" target="_blank" rel="noopener noreferrer">counterfactual-jepa-whatif</a></td>
                <td>Residual Reuse (0 retraining)</td>
                <td class="good">State R² 0.963 Boat / 0.992 Drone; O(h²) slope 1.93; 97.5% hindsight</td>
                <td>Degrades (0.621 → 0.289) under multiplicative action scaling</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/hjepa-hierarchical-planner" target="_blank" rel="noopener noreferrer">hjepa-hierarchical-planner</a></td>
                <td>3-Level H-JEPA (Δt∈{1,4,12})</td>
                <td class="good">2-doorway planning 10% → 50% → 70%; 99%+ distractor invariance</td>
                <td>Medium 1-doorway slightly favors 2-level (90%) over 3-level (80%)</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/jepa-planner-benchmark" target="_blank" rel="noopener noreferrer">jepa-planner-benchmark</a></td>
                <td>ALM Multiple Shooting</td>
                <td class="good">3.7× lower obstacle error &amp; 8× smaller grad norm vs SS-GD</td>
                <td>Single-shooting GD wins convex <code>Reach2D</code> (100%)</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/causal-jepa-object-wm" target="_blank" rel="noopener noreferrer">causal-jepa-object-wm</a></td>
                <td>Object-Masked C-JEPA</td>
                <td class="good">91.7% CF accuracy; 83.3% MPC with 4 slots vs 64 patches (3.3× faster)</td>
                <td>Relay removal remains harder (75%) than blocker removal (100%)</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/vjepa21-dense-robotics" target="_blank" rel="noopener noreferrer">vjepa21-dense-robotics</a></td>
                <td>Dense Loss + Deep SSL</td>
                <td class="good">0.690 frozen mIoU (+6.3%); 70% reach / 55% grasp / 45% PnP</td>
                <td>Small-object IoU (0.368) still trails gripper/goal zones</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/vl-jepa-embedding-vqa" target="_blank" rel="noopener noreferrer">vl-jepa-embedding-vqa</a></td>
                <td>Continuous VQA + Drift Gating</td>
                <td class="good">76.5% Top-1 (2.2× fewer params); 44.4× ranking; 88.7% calls saved</td>
                <td>Aggressive gating (τ=1.15) drops frame recall to 50%</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/bidirectional-intent-jepa" target="_blank" rel="noopener noreferrer">bidirectional-intent-jepa</a></td>
                <td>ReWorldModel + INTACT</td>
                <td class="good">Bi-Meet 87.5% long corridor (+50pp); INTACT 70× faster (0.51 ms)</td>
                <td>Amortized INTACT trails online Bi-Meet on longest corridors (37.5%)</td>
              </tr>
              <tr>
                <td class="mono"><a href="https://github.com/drmysore/ami-safety-guardrail-wm" target="_blank" rel="noopener noreferrer">ami-safety-guardrail-wm</a></td>
                <td>Inference-Time CBF Guardrail</td>
                <td class="good">Reactor runaway 93.8% → 0.0%; 100% novel surgical hazard avoidance</td>
                <td>Shield rejects ~33% of candidates, trading speed for zero violations</td>
              </tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  gateway: {
    note: "Live HTTP measurements against compiled Go binary (96 multi-turn shared-prefix requests, 8 sessions × 12 turns, concurrency 8, 4 prefill + 4 decode + 1 shadow worker). Source: drmysore/llm-inference-gateway BENCHMARKS.md.",
    render() {
      const rows = [
        { label: "kv_aware", val: "902.1 req/s (+21.7%)", pct: 100, secondary: false },
        { label: "least_queue", val: "854.7 req/s", pct: 94.7, secondary: true },
        { label: "round_robin", val: "741.5 req/s", pct: 82.2, secondary: true },
      ];
      return `
        <div class="bench-bars">
          ${rows
            .map(
              (r) => `
            <div class="bench-row">
              <div>${r.label}</div>
              <div class="bar-track"><div class="bar-fill ${r.secondary ? "secondary" : ""}" style="width:${r.pct}%"></div></div>
              <div class="bench-val">${r.val}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="table-scroll">
          <table>
            <thead><tr><th>Strategy</th><th>Req/s</th><th>Prefix Hit %</th><th>HBM Hits</th><th>Shadow Mirrored</th></tr></thead>
            <tbody>
              <tr><td class="mono">round_robin</td><td class="num">741.5</td><td class="num">78.9%</td><td class="num">682</td><td class="num">9</td></tr>
              <tr><td class="mono">least_queue</td><td class="num">854.7</td><td class="num">85.4%</td><td class="num">738</td><td class="num">9</td></tr>
              <tr><td class="mono good">kv_aware</td><td class="num good">902.1 (+21.7%)</td><td class="num good">86.3%</td><td class="num">746</td><td class="num">9</td></tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  engine: {
    note: "CPU-verifiable PyTorch reference benchmarks and analytical simulations (536 passing unit tests). Asterisk (*) marks analytical simulation. Source: drmysore/inference-frontier-2026 RESULTS.md.",
    render() {
      return `
        <div class="table-scroll">
          <table>
            <thead><tr><th>Module</th><th>Technique</th><th>Measured / Analytical Result</th></tr></thead>
            <tbody>
              <tr><td class="mono">nvfp4.py</td><td>NVFP4 vs MXFP4 vs MixFP4</td><td class="good">+5.39 dB SQNR on outliers (21.09 vs 15.70 dB)</td></tr>
              <tr><td class="mono">dflash_spec.py</td><td>DFlash block-diffusion specdec</td><td class="good">3.90× vs 2.90× serial EAGLE (TV = 0.00525)</td></tr>
              <tr><td class="mono">dflash_online.py</td><td>DFlash2 online alignment (drift)</td><td class="good">2.94× adaptive B+refresh vs 1.99× static*</td></tr>
              <tr><td class="mono">fp8_kv.py</td><td>MLA + FP8-E4M3 KV (8K–128K)</td><td class="good">7.01× compression (cos 0.998305 at 128K)*</td></tr>
              <tr><td class="mono">moe_tiering.py</td><td>3-tier GPU → RAM → NVMe MoE</td><td>139.72 tok/s Zipf LFU vs 38.13 tok/s LRU (3.66×)*</td></tr>
              <tr><td class="mono">pd_scheduler.py</td><td>Disaggregated P/D + radix cache</td><td>Hit 47.6% → 84.4%; TTFT p50 5.4× faster*</td></tr>
              <tr><td class="mono">slo_scheduler.py</td><td>Chunked prefill + SLO admission</td><td class="good">Overload goodput 13.69 vs 0.11 req/s FCFS*</td></tr>
              <tr><td class="mono">hadamard_gptq.py</td><td>Hadamard rotation + GPTQ W4</td><td class="good">GPTQ W4 22.66 → 26.62 dB (+3.96) after rotation</td></tr>
              <tr><td class="mono">cost_model_tco.py</td><td>Self-hosted TCO vs cloud</td><td>GB200 self-hosted break-even util 37.9%*</td></tr>
            </tbody>
          </table>
        </div>`;
    },
  },
  parity: {
    note: "Cross-stack bring-up numerical parity and TTFT budget regression checks across heterogeneous accelerator profiles. Source: drmysore/llm-inference-gateway tools/backend_bringup.py.",
    render() {
      return `
        <div class="table-scroll">
          <table>
            <thead><tr><th>Backend</th><th>Dtype</th><th>Cosine Sim</th><th>Max Abs Err</th><th>TTFT / Budget</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td class="mono">cpu_ref</td><td class="mono">fp32</td><td class="num">1.000000</td><td class="num">0.000000</td><td class="num">42.0 / 250.0 ms</td><td class="good">PASS</td></tr>
              <tr><td class="mono">cuda_vllm_nvfp4</td><td class="mono">nvfp4</td><td class="num">0.999936</td><td class="num">0.018000</td><td class="num">11.4 / 25.0 ms</td><td class="good">PASS</td></tr>
              <tr><td class="mono">rocm_sglang_fp8</td><td class="mono">fp8_e4m3</td><td class="num">0.999987</td><td class="num">0.008000</td><td class="num">14.2 / 30.0 ms</td><td class="good">PASS</td></tr>
              <tr><td class="mono">tt_metal_bfp8</td><td class="mono">bfp8_b</td><td class="num">0.999976</td><td class="num">0.011000</td><td class="num">31.8 / 55.0 ms</td><td class="good">PASS</td></tr>
            </tbody>
          </table>
        </div>`;
    },
  },
};

const INFERENCE_MODULES = [
  ["nvfp4.py", "NVFP4 / MXFP4 / MixFP4", "+5.39 dB outlier SQNR (21.09 vs 15.70 dB); MixFP4 23.62 dB uniform"],
  ["dflash_spec.py", "DFlash block-diffusion specdec", "3.90× vs 2.90× EAGLE (1.35× ratio; TV = 0.00525)"],
  ["moe_tiering.py", "3-tier GPU→RAM→NVMe MoE", "Zipf LFU 139.72 tok/s vs 38.13 tok/s uniform LRU (3.66×)"],
  ["pd_scheduler.py", "Disagg P/D + radix cache", "Hit 47.6% → 84.4%; TTFT p50 57.03 → 10.45 ms (5.4×)"],
  ["mla_kv.py", "MLA compressed KV cache", "8.0× compression (87.5% saved); max diff 1.64e-07"],
  ["kv_eviction.py", "KV eviction (sink_h2o)", "0.9996 cosine sim vs 0.1759 (fifo), 0.0746 (sink_recent)"],
  ["hw_sim.py", "Analytical roofline (Top 30)", "GB200 / MI355X / H200 / M4 Max / RTX 12GB+NVMe matrix"],
  ["fp8_kv.py", "FP8 KV vs MLA (8K–128K)", "MLA-FP8-E4M3: 7.01× (584.0 B/tok/L, cos 0.998305 at 128K)"],
  ["paged_kv.py", "Paged block table + MLA", "2 GB/P: MLA 0 evictions (5.89 ms) vs GQA 3439 (40.42 ms)"],
  ["traces.py", "Trace loader & MMBP replay", "MMBP TTFT p50 96.70 → 56.99 ms; Markov MoE LFU 112.05 tok/s"],
  ["dflash_online.py", "DFlash2 online alignment", "Drifting stream: 1.99× static → 2.94× adaptive B + refresh"],
  ["cost_model.py", "Cost & J/tok (10 GPUs/TPUs)", "Q3-32B FP4 B=32: MI355X $0.2536, GB200 $0.2884/1M (3:1)"],
  ["kv_lowbit.py", "KIVI-2/4 & TurboQuant-MSE", "KIVI-4 g=64: 3.56× (cos 0.99295); TQ-2b: 7.53× ($1.15/1M out)"],
  ["spec_compare.py", "SD family crossover B*", "H200 FP8: dflash 3.47× (B*=37), eagle3 3.36× (B*=13)"],
  ["moe_prefetch.py", "MoE router-lookahead prefetch", "bus_idle_only 8.77 vs 3.93 eager (p_hit=0.50); oracle 11.23"],
  ["kv_blend.py", "CacheBlend HKVD non-prefix", "15% recomp: cos 0.99988; 24K NVMe piped TTFT 5.48× faster"],
  ["kv_transfer.py", "KV transfer & pipelining", "128K RoCEv2: 4,271.76 → 53.40 ms (98.8% hidden)"],
  ["edge_planner.py", "Edge fit & decode planner", "M4 Max Q4 32K: L3-70B 10.3, Gemma-4 26B-A4B 192 tok/s (FIT)"],
  ["hybrid_attn.py", "Hybrid GDN / SSM + MLA", "GDN parity 5.96e-08; 7:1 GDN:MLA 128K: 34.36 → 1.33 GB"],
  ["sparse_attn.py", "Sparse NSA / DSA attention", "DSA 2K B=32: 0.9990 cos (1.00 hit); DSv3.2 128K NSA 13.47× BW"],
  ["slo_scheduler.py", "Chunked prefill + SLO admit", "Overload goodput: 13.69 req/s (93.3%) vs FCFS 0.11 (0.8%)"],
  ["weight_quant.py", "W4/W3/W2 RTN/AWQ/GPTQ/HQQ", "W4 g=64: GPTQ 24.61 dB out SQNR vs HQQ 18.77, RTN 18.19 dB"],
  ["adaptive_spec_router.py", "Adaptive specdec router (W2)", "Mixed drift: $0.2505 vs best static $0.3491 (1.030× oracle)"],
  ["paged_mla_pd.py", "MLA + FP8 + paged P/D (W2)", "MLA-FP8 15.75×; TTFT p99 32.09 vs 40.98 ms GQA-FP16"],
  ["dynamic_precision_moe.py", "Dynamic-prec MoE tiering (W2)", "wide_la_gated 2.58× (SQNR FAIL 11.75 dB); NVFP4 2.09× / 20.74 dB"],
  ["pd_autoscaler.py", "SLO-goodput P:D autoscaler (W2)", "Elastic MPC +86.3% (516.6 vs 277.2 req/$); MPC 5s cold FAIL"],
  ["cacheblend_slo.py", "CacheBlend + FP8 + SLO (W2)", "MLA-FP8 adaptive_rq_shed: 82.0% goodput, p99 542.5 ms"],
  ["pd_precision_asymmetry.py", "P/D precision asymmetry (W2)", "Pareto mi355x:mxfp4-P: 7.64 ms, $0.4606"],
  ["entropy_kv_quant.py", "Entropy-guided KV bits (W2)", "4.03× at 3.969 bpe, needle cos 0.99944"],
  ["sparse_kivi_kv.py", "DSA/NSA + KIVI-2b KV (W2)", "Adaptive dense_32fact recall 0.04 → 0.41"],
  ["hybrid_cache_budget.py", "GDN/SSM + MLA budget (W2)", "water_filling 100.0% recall vs 37.5% uniform"],
  ["edge_cloud_cascade.py", "Edge-cloud cascade / SD (W2)", "unified: $0.1644/1M, 73.0% cloud save, 0.0% leak"],
  ["trace_importers.py", "Mooncake / Azure importers (W2)", "Mooncake toolagent block-prefix hit 39.7%"],
  ["cost_model_tco.py", "TP scaling, INT8 & TCO (W2)", "GB200 TP=8 5.34×; self-hosted break-even 37.9%"],
  ["wq_vs_nvfp4.py", "INT4 WQ vs FP4 (W2)", "Student-t: GPTQ g=64 24.61 vs NVFP4 20.76 dB"],
  ["hadamard_gptq.py", "Hadamard + GPTQ/RTN (W2)", "GPTQ W4 g=128: 22.66 → 26.62 dB (+3.96)"],
  ["qjl_kv.py", "QJL 1-bit residual KV (W2)", "TQ-MSE 2b Top-1% bias -0.9259 → +0.0515"],
  ["mla_blend.py", "CacheBlend for MLA latent (W2)", "HKVD-Latent rel L2 0.01022 vs naive 0.06925"],
  ["confident_moe_prefetch.py", "Conf-gated MoE prefetch (W2)", "conf_gate 0.95: 10.60 tok/s, 1.17× vs LRU"],
  ["decode_preemption.py", "Paged-KV preemption (W2)", "MLA-b16 swap OH 29.3 vs 208.4 ms GQA-b16"],
];

const SCIENCE_MODULES = [
  ["statevector_vqe.py", "quantum-sim-lab", "src/quantum_sim_lab/statevector_vqe.py", "Noiseless H2 VQE err 7.994e-15 Ha; 4q TFIM 2.309e-14"],
  ["qaoa_maxcut.py", "quantum-sim-lab", "src/quantum_sim_lab/qaoa_maxcut.py", "Analytical p=1 err 8.88e-15; weighted 3-reg p=3 ratio 0.9136"],
  ["surface_code_qec.py", "quantum-sim-lab", "src/quantum_sim_lab/surface_code_qec.py", "d=7, p=0.05: MWPM p_L 0.0310 vs greedy 0.1090"],
  ["mps_qem.py", "quantum-sim-lab", "src/quantum_sim_lab/mps_qem.py", "GHZ N=24 91,180.5× comp.; exact PEC bias 0.000000 (Γ²=2.86×)"],
  ["quantum_kernel_svm.py", "quantum-sim-lab", "src/quantum_sim_lab/quantum_kernel_svm.py", "Ad-hoc 1.000 vs RBF 0.600; circles RBF 1.000 vs ZZ 0.950"],
  ["grover_qpe.py", "quantum-sim-lab", "src/quantum_sim_lab/grover_qpe.py", "Grover err 9.63e-14; QFT vs DFT 5.28e-13; QPE err 1.58e-13"],
  ["stabilizer_clifford.py", "quantum-sim-lab", "src/quantum_sim_lab/stabilizer_clifford.py", "128q Clifford 49,042 gates/s (64.2 KiB); 2q RB R²=0.98908"],
  ["variational_compiling.py", "quantum-sim-lab", "src/quantum_sim_lab/variational_compiling.py", "Depth-12 global slope -1.2647 (Haar -1.3863); BAS TV 0.0001"],
  ["mzi_clements.py", "photonics-sim-lab", "src/photonics_sim_lab/mzi_clements.py", "Infidelity 4.441e-16; Clements cuts N=16 loss infid. 21.4×"],
  ["optical_nn.py", "photonics-sim-lab", "src/photonics_sim_lab/optical_nn.py", "Spiral ONN 100.0%; low-pwr SiPh 409.7 fJ/MAC* vs 500 CMOS FP16"],
  ["ring_wdm.py", "photonics-sim-lab", "src/photonics_sim_lab/ring_wdm.py", "Si ring Q=184,411; DBR R=0.995904; optical ≤ copper at ~0.5 m*"],
  ["bpm_ising.py", "photonics-sim-lab", "src/photonics_sim_lab/bpm_ising.py", "Gaussian BPM err 3.391e-16; CAC-CIM ER-16 p_s=0.906"],
  ["fdtd_1d.py", "photonics-sim-lab", "src/photonics_sim_lab/fdtd_1d.py", "Slab vs TMM 3.7132e-04; cavity Q_lw=197.3 vs 197.7"],
  ["photonic_reservoir.py", "photonics-sim-lab", "src/photonics_sim_lab/photonic_reservoir.py", "Spatial ESN Mackey-Glass 0.0008, MC=57.74; NARMA-10 0.5160"],
  ["topological_photonics.py", "photonics-sim-lab", "src/photonics_sim_lab/topological_photonics.py", "Zak/π 1.000000 vs 0.000000; chiral std(E)=5.927e-08"],
  ["metasurface_phase.py", "photonics-sim-lab", "src/photonics_sim_lab/metasurface_phase.py", "ASM err 4.183e-15; FWHM/Airy 0.984; 5-spot GS PCC 0.9934"],
  ["hamiltonian_nn.py", "physics-sciml-lab", "src/physics_sciml_lab/hamiltonian_nn.py", "Kepler L_z 1.121e-14 (yoshida4); noisy HNN drift 1.15e-02 vs 8.04e-02"],
  ["pinn_pde.py", "physics-sciml-lab", "src/physics_sciml_lab/pinn_pde.py", "Poisson hard-BC 4.839e-07; Heat 8.600e-05; Burgers 1.335e-02"],
  ["fno_navier.py", "physics-sciml-lab", "src/physics_sciml_lab/fno_navier.py", "Taylor-Green 8.264e-16; FNO1d 4× zero-shot SR 0.0239 vs CNN 0.4835"],
  ["lbm_verlet.py", "physics-sciml-lab", "src/physics_sciml_lab/lbm_verlet.py", "Poiseuille L2 1.249e-03; 2D LJ NVE drift 7.287e-05, g(r)=2.897"],
  ["lagrangian_nn.py", "physics-sciml-lab", "src/physics_sciml_lab/lagrangian_nn.py", "Double pend λ_max=1.606±0.309 s⁻¹; noisy LNN drift 3.521 vs 167.4"],
  ["neural_ode_adjoint.py", "physics-sciml-lab", "src/physics_sciml_lab/neural_ode_adjoint.py", "N=1024: 7,045× mem cut; LV extrap 1,520× (spiral MLP wins: 0.030 vs 0.257)"],
  ["diffusion_phys.py", "physics-sciml-lab", "src/physics_sciml_lab/diffusion_phys.py", "Double-well NFE=4: fm_rk2 SW1 0.0303 vs DDPM 0.4430 (14.6×)"],
  ["spectral_schrodinger.py", "physics-sciml-lab", "src/physics_sciml_lab/spectral_schrodinger.py", "Heisenberg 0.500000000020; tunnel 0.00979 vs 0.00977; double-slit 0.9641"],
  ["avellaneda_stoikov.py", "quant-finance-lab", "src/quant_finance_lab/avellaneda_stoikov.py", "γ=0.10 Sharpe 9.10 vs 4.77 fixed (6.41 vs 1.90 w/ jumps)*"],
  ["hawkes_lob.py", "quant-finance-lab", "src/quant_finance_lab/hawkes_lob.py", "Hawkes MLE ratio 0.600 exact; OOS LOB AUC 0.678 → 0.557*"],
  ["stochastic_vol.py", "quant-finance-lab", "src/quant_finance_lab/stochastic_vol.py", "Parity 0.0; IV err 2.776e-16; Heston QE skew +11.59%*"],
  ["portfolio_cpcv.py", "quant-finance-lab", "src/quant_finance_lab/portfolio_cpcv.py", "CPCV 0 leakage vs 80 naive; HRP 1.00 vs 1/N 0.68; RW PBO 0.486*"],
  ["cointegration_pairs.py", "quant-finance-lab", "src/quant_finance_lab/cointegration_pairs.py", "Kalman RMSE 0.0930 vs OLS 0.4357; 20-seed SR +1.37 vs +0.76*"],
  ["deep_hedging.py", "quant-finance-lab", "src/quant_finance_lab/deep_hedging.py", "CVaR-95 wins 8/8; Heston c=0.01 dCVaR -1.707, turn 0.53×*"],
  ["factor_risk_hmm.py", "quant-finance-lab", "src/quant_finance_lab/factor_risk_hmm.py", "HMM Viterbi 86.33%, trans MAE 0.0043; Euler res 0.00e+00*"],
  ["optimal_execution.py", "quant-finance-lab", "src/quant_finance_lab/optimal_execution.py", "AC vs MC max |z|=0.37, Std err 0.46%; linear util vs TWAP*"],
  ["se3_equivariant.py", "bio-neuro-frontier-lab", "src/bio_neuro_lab/se3_equivariant.py", "SO(3)+T(3) force err 1.41e-18; net F 2.07e-19; 3,793.4× OOD MAE*"],
  ["spiking_hh.py", "bio-neuro-frontier-lab", "src/bio_neuro_lab/spiking_hh.py", "HH rest -64.996 mV, thr 6.915 uA/cm²; XOR 100.0% (0.041 SynOps/MAC)*"],
];

const RADAR_TOP5 = {
  fetched_at: "2026-12-24T17:10:22Z",
  total_repos: 200,
  categories: [
    {
      category: "LLM Inference",
      repos: [
        { name: "vllm-project/vllm", url: "https://github.com/vllm-project/vllm", stars: 99524, desc: "High-throughput and memory-efficient LLM inference and serving engine" },
        { name: "deepseek-ai/DeepInfer", url: "https://github.com/deepseek-ai/DeepInfer", stars: 28230, desc: "Large-scale inference framework for DeepSeek models" },
        { name: "mlc-ai/web-llm", url: "https://github.com/mlc-ai/web-llm", stars: 19506, desc: "In-browser WebGPU LLM inference engine" },
        { name: "FlashML-org/FreeToken", url: "https://github.com/FlashML-org/FreeToken", stars: 18146, desc: "Local datacenter-style model serving on desktop hardware" },
        { name: "alibaba/MNN", url: "https://github.com/alibaba/MNN", stars: 16844, desc: "Lightweight multi-platform inference engine" },
      ],
    },
    {
      category: "GPU Kernels",
      repos: [
        { name: "Dao-AILab/flash-attention", url: "https://github.com/Dao-AILab/flash-attention", stars: 25475, desc: "Fast and memory-efficient exact attention" },
        { name: "deepseek-ai/FlashMLA", url: "https://github.com/deepseek-ai/FlashMLA", stars: 13384, desc: "Multi-head Latent Attention GPU kernels" },
        { name: "NVIDIA/cutlass", url: "https://github.com/NVIDIA/cutlass", stars: 10873, desc: "CUDA templates and Python DSLs for high-performance linear algebra" },
        { name: "NVIDIA/cuda-samples", url: "https://github.com/NVIDIA/cuda-samples", stars: 9876, desc: "Reference CUDA Toolkit samples" },
        { name: "deepseek-ai/DeepGEMM", url: "https://github.com/deepseek-ai/DeepGEMM", stars: 9298, desc: "FP8 GEMM kernel library on GPU" },
      ],
    },
    {
      category: "Speculative & Edge",
      repos: [
        { name: "ggml-org/llama.cpp", url: "https://github.com/ggml-org/llama.cpp", stars: 140514, desc: "LLM inference in C/C++" },
        { name: "Niko1221/Strata", url: "https://github.com/Niko1221/Strata", stars: 68742, desc: "Cross-vendor consumer hardware inference engine" },
        { name: "JustVugg/colibri", url: "https://github.com/JustVugg/colibri", stars: 57589, desc: "Hierarchical MoE engine across GPU, RAM, and NVMe" },
        { name: "jundot/omlx", url: "https://github.com/jundot/omlx", stars: 26231, desc: "Continuous batching and SSD caching for Apple Silicon" },
        { name: "antirez/ds4", url: "https://github.com/antirez/ds4", stars: 25275, desc: "Local DeepSeek 4 engine for Metal, CUDA, and ROCm" },
      ],
    },
    {
      category: "JEPA & World Models",
      repos: [
        { name: "NVIDIA/cosmos", url: "https://github.com/NVIDIA/cosmos", stars: 12699, desc: "Open world foundation models, datasets, and physical AI tools" },
        { name: "NVlabs/Sana", url: "https://github.com/NVlabs/Sana", stars: 10069, desc: "Efficient generative models and inference engines" },
        { name: "deeplethe/utopia", url: "https://github.com/deeplethe/utopia", stars: 7160, desc: "Open-source enterprise world model" },
        { name: "facebookresearch/vjepa2", url: "https://github.com/facebookresearch/vjepa2", stars: 5070, desc: "PyTorch code and weights for V-JEPA 2 / 2.1" },
        { name: "lucas-maes/le-wm", url: "https://github.com/lucas-maes/le-wm", stars: 4736, desc: "Official LeWorldModel: stable end-to-end JEPA from pixels" },
      ],
    },
    {
      category: "RLVR & Post-Training",
      repos: [
        { name: "hiyouga/LlamaFactory", url: "https://github.com/hiyouga/LlamaFactory", stars: 76703, desc: "Unified fine-tuning for 100+ LLMs & VLMs" },
        { name: "verl-project/verl", url: "https://github.com/verl-project/verl", stars: 24661, desc: "HybridFlow RL post-training framework" },
        { name: "huggingface/trl", url: "https://github.com/huggingface/trl", stars: 20080, desc: "Transformer reinforcement learning library" },
        { name: "modelscope/ms-swift", url: "https://github.com/modelscope/ms-swift", stars: 16365, desc: "LLM/VLM fine-tuning and post-training suite" },
        { name: "Farama-Foundation/Gymnasium", url: "https://github.com/Farama-Foundation/Gymnasium", stars: 12944, desc: "Standard RL environment API" },
      ],
    },
    {
      category: "Frontier Architectures",
      repos: [
        { name: "deepspeedai/DeepSpeed", url: "https://github.com/deepspeedai/DeepSpeed", stars: 43505, desc: "Distributed training and inference optimization library" },
        { name: "NVIDIA/Megatron-LM", url: "https://github.com/NVIDIA/Megatron-LM", stars: 18879, desc: "Large-scale distributed pre-training framework" },
        { name: "BlinkDL/RWKV-LM", url: "https://github.com/BlinkDL/RWKV-LM", stars: 14816, desc: "Linear-complexity RNN language model" },
        { name: "BlinkDL/ChatRWKV", url: "https://github.com/BlinkDL/ChatRWKV", stars: 9469, desc: "Open-source chat powered by RWKV" },
        { name: "josStorer/RWKV-Runner", url: "https://github.com/josStorer/RWKV-Runner", stars: 6511, desc: "Lightweight RWKV deployment runner" },
      ],
    },
    {
      category: "AI Agents",
      repos: [
        { name: "deepseek-ai/deepseek-harness", url: "https://github.com/deepseek-ai/deepseek-harness", stars: 299769, desc: "Plugin-centric agent harness" },
        { name: "NousResearch/hermes-agent", url: "https://github.com/NousResearch/hermes-agent", stars: 275912, desc: "Adaptive open-source agent framework" },
        { name: "firecrawl/firecrawl", url: "https://github.com/firecrawl/firecrawl", stars: 223685, desc: "Web data extraction infrastructure for agents" },
        { name: "stablyai/orca", url: "https://github.com/stablyai/orca", stars: 210314, desc: "Multi-agent orchestration runtime" },
        { name: "Significant-Gravitas/AutoGPT", url: "https://github.com/Significant-Gravitas/AutoGPT", stars: 188712, desc: "Autonomous agent platform" },
      ],
    },
    {
      category: "Evaluation",
      repos: [
        { name: "ifixai-ai/iFixAi", url: "https://github.com/ifixai-ai/iFixAi", stars: 47353, desc: "Independent auditing for AI agents" },
        { name: "langfuse/langfuse", url: "https://github.com/langfuse/langfuse", stars: 39018, desc: "Open-source LLM observability and evals" },
        { name: "mlflow/mlflow", url: "https://github.com/mlflow/mlflow", stars: 30055, desc: "Experiment tracking and model evaluation" },
        { name: "promptfoo/promptfoo", url: "https://github.com/promptfoo/promptfoo", stars: 28814, desc: "Testing and red-teaming for LLM apps" },
        { name: "comet-ml/opik", url: "https://github.com/comet-ml/opik", stars: 23712, desc: "Debug and evaluate RAG and agent workflows" },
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
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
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

function renderModuleTables() {
  const infBody = document.querySelector("#inference-modules-table tbody");
  if (infBody) {
    infBody.innerHTML = INFERENCE_MODULES.map(
      ([file, focus, res]) => `
        <tr>
          <td class="mono"><a href="https://github.com/drmysore/inference-frontier-2026/blob/main/src/inference_frontier/${escHtml(file)}" target="_blank" rel="noopener noreferrer">${escHtml(file)}</a></td>
          <td>${escHtml(focus)}</td>
          <td class="mono">${escHtml(res)}</td>
        </tr>`
    ).join("");
  }

  const sciBody = document.querySelector("#science-modules-table tbody");
  if (sciBody) {
    sciBody.innerHTML = SCIENCE_MODULES.map(
      ([file, repo, path, res]) => `
        <tr>
          <td class="mono"><a href="https://github.com/drmysore/${escHtml(repo)}/blob/main/${escHtml(path)}" target="_blank" rel="noopener noreferrer">${escHtml(file)}</a></td>
          <td>${escHtml(repo)}</td>
          <td class="mono">${escHtml(res)}</td>
        </tr>`
    ).join("");
  }
}

function renderRadar() {
  const grid = document.getElementById("radar-grid");
  const note = document.getElementById("radar-note");
  if (!grid) return;

  grid.innerHTML = RADAR_TOP5.categories.map(
    (cat) => `
      <div class="radar-card">
        <h4>${escHtml(cat.category)}</h4>
        <ul class="radar-list">
          ${cat.repos
            .map(
              (r) => `
            <li>
              <div class="radar-top">
                <a href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escHtml(r.name)}</a>
                <span class="radar-stars">★ ${fmtStars(r.stars)}</span>
              </div>
              <div class="radar-desc">${escHtml(r.desc)}</div>
            </li>`
            )
            .join("")}
        </ul>
      </div>`
  ).join("");

  if (note) {
    note.innerHTML = `GitHub API snapshot fetched <code>${escHtml(RADAR_TOP5.fetched_at)}</code> (${RADAR_TOP5.total_repos} active repos across ${RADAR_TOP5.categories.length} categories in <a href="https://github.com/drmysore/frontier-ai-200-radar" target="_blank" rel="noopener noreferrer">drmysore/frontier-ai-200-radar</a>).`;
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
      const idx =
        ((((Number(sHw.value) * nM + Number(sModel.value)) * nP + Number(sPrec.value)) * nB + Number(sBatch.value)) * nS +
          Number(sSpec.value)) *
          nPh +
        Number(sPrefix.value);
      const row = data.rows[idx];
      if (!row) return;
      const [inUsd, outUsd, blUsd, dTps, pTps, jOut, fit, tierI, cpI] = row;
      const hw = hwMap[ax.hardware[Number(sHw.value)]];
      const tier = data.tiers[tierI];
      const cp = data.compute_precisions[cpI];

      document.getElementById("cx-bl-usd").textContent = fmtUsd(blUsd);
      document.getElementById("cx-io-usd").textContent = `${fmtUsd(inUsd)} / ${fmtUsd(outUsd)}`;
      document.getElementById("cx-tps").textContent = `${fmtNum(dTps)} / ${fmtNum(pTps)}`;
      document.getElementById("cx-energy").textContent = `${fmtNum(jOut)} J`;

      const fitLabel = fit ? "Fits HBM/VRAM" : `Offload (${tier})`;
      const srcLink = hw.pricing_url
        ? `<a href="${escHtml(hw.pricing_url)}" target="_blank" rel="noopener noreferrer">Pricing source (${escHtml(hw.pricing_date || "ref")})</a>`
        : "";
      document.getElementById("cx-meta").innerHTML = [
        `<span>Fit: <strong style="color:${fit ? "var(--ok)" : "var(--warn)"}">${escHtml(fitLabel)}</strong></span>`,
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

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("drmysore_theme");
  const apply = (theme) => {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (btn) btn.textContent = "Light";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (btn) btn.textContent = "Dark";
    }
  };
  apply(saved || "light");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("drmysore_theme", next);
      apply(next);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderBench("frontier_codesign");
  renderModuleTables();
  renderRadar();
  initCostExplorer();

  document.querySelectorAll(".bench-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".bench-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderBench(btn.dataset.bench);
    });
  });

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      document.querySelectorAll(".project-card").forEach((card) => {
        const cats = (card.dataset.category || "").split(/\s+/);
        card.classList.toggle("hidden", filter !== "all" && !cats.includes(filter));
      });
    });
  });

  const copyBtn = document.getElementById("copy-url-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = "https://drmysore.github.io/";
      try {
        await navigator.clipboard.writeText(url);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = orig), 1600);
      } catch {
        copyBtn.textContent = url;
      }
    });
  }
});
