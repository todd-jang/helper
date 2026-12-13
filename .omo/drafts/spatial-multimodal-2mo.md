# Draft: spatial-multimodal-2mo

## Routing
- Intent: CLEAR (user stated outcome: notebook mastery → spatial multimodal model → prototype app → deployment research)
- Project: 2-month plan for US pitch narrative (helper-app pitching context)
- Classify: Architecture (5+ modules, external deps, long-term impact)

## User answers (interview round 1 - pre-planning)
1. Multimodal focus: **Spatial understanding** feeding 3 north-star applications:
   - 배송/물류 휴머노이드 (delivery/logistics humanoids)
   - FSD 자율주행 + 인카결제 (FSD autonomous driving + in-car payment)
   - 첨단 physics simulation 통합 (advanced physics simulation integration)
2. Deliverable: **spatial 이해 멀티모달 prototype** (앱: prototype)
3. Deployment: **둘 다** (cloud serving + mobile lightweight)

## Topology (working)
- C1: Notebook mastery phase (4 domains × ~20 notebooks in ~/Downloads)
- C2: Spatial understanding multimodal model (build phase)
- C3: Physics simulation integration (MuJoCo installed? PyBullet?)
- C4: Prototype app (web-first, scenario defined)
- C5: Deployment research (cloud ONNX/vLLM + mobile TFLite)
- C6: US pitch narrative asset (deck/demo tie-in)

## Research log

### Notebook inventory (~/Downloads, 4 domains = existing spatial understanding stack)
| Domain | Notebook | Framework | Arch | Dataset | Metrics |
|---|---|---|---|---|---|
| DET | KITTI_RetinaNet_Autonomous_Driving_Submission-3.ipynb (19 code) | PyTorch | **RetinaNet + ResNet50** | **KITTI** | IoU/mAP/F1 |
| SEG | segmentation_project_with_unetpp_overlay.ipynb (21 code) | PyTorch | **UNet / UNet++** | **KITTI** | IoU/mAP/F1 |
| POSE | pose_estimation_submission_final_v2_transferChatgpt5.6.ipynb (56 code) | PyTorch | **Hourglass + ResNet50** | **MPII** | mAP/F1 |
| LANG | Seq2seq와_Attention_프로젝트.ipynb | PyTorch | **Seq2Seq + Bahdanau Attention (GRU)** | 한-영 번역 | BLEU |

→ 사용자의 기존 스택이 정확히 grounding→layout→human-state→language 순의 spatial understanding 파이프라인.

### Environment survey
- Hardware: MacBook Air **M1 8GB**, disk 여유 **~16GB** (제약), Node v24, kubectl 있음 (gcloud 없음)
- ML env: conda **venv** = torch 2.12.1, torchvision 0.27.1, transformers 5.12.1, datasets 5.0.0, onnxruntime 1.27.0, opencv, sentence-transformers, sentencepiece. cv_stable/w2v엔 torch 없음.
- **mujoco 미설치** (`~/.mujoco`에는 spinning/test.py만), mediapipe 미설치 → 물리 시뮬레이션은 PyBullet/three.js 또는 MuJoCo 설치 플랜 필요
- helper-app: Next 16.3.4, socket.io 4.8.3, Prisma 8, Tailwind 4, `output:'standalone'`, .env.example엔 DATABASE_URL만. moderation.ts는 rule-based(비ML). AI Tutor 카드는 `/Users/robotjang/Desktop/ai-tutor`(Next14+Express+MariaDB, vLLM/BKT)에 존재.

### External architecture research (KEY FINDINGS)
1. **Qwen3-VL/Qwen2.5-VL**: 최고의 spatial perception (2D/3D grounding, embodied AI). Qwen2.5-VL-3B VRAM: BF16 5.75GB / INT8 2.87GB / INT4 1.44GB → T4로 Colab 가능. **⚠️ Qwen Research License = 비상업** → 미국 피칭 데모에 라이선스 리스크.
2. **상업 안전 모델군 (Apache/MIT)**: **Florence-2** (base 500MB large 1.5GB, 캡션+BB+세그, LoRA 쉬움), GroundingDINO, SAM2, Depth Anything V2, **VisionPsy-Nano-460M** (SigLIP2+SmolLM2, Q4_K_M 289MB, 완전 온디바이스, Apache 2.0) → 모바일 데모 후보.
3. **DRScaffold (2026-05)**: 경량 VLM의 dense-scene reasoning 한계 → **4단계 구조화 파이프라인 (entity grounding → scene graph → staged reasoning → answer)**. Qwen2.5-VL-3B가 frozen 32B 능가. → **사용자가 원하는 spatial understanding의 정확한 아키텍처 스토리.**
4. **Deployment**: 웹 = ONNX Runtime Web + WebGPU / Transformers.js, GGUF+llama.cpp WASM (wllama), WebLLM. 모바일 = GGUF Q4_K_M / TFLite / MLX (M1 8GB도 OK).

## Decisions ledger (interim, pending user confirmation)
- D1: 백본 후보 = Florence-2 (상업 안전) vs Qwen2.5-VL-3B (리서치, 성능 우위) — 라이선스 포크에서 결정
- D2: 아키텍처 = DRScaffold 스타일 4단계 파이프라인 채택 예정
- D3: 데모 시나리오 포크 (AD / 물류휴머노이드 / 안전) — 인터뷰 2라운드에서 결정
- D4: 배포 = "둘 다" 확정 (클라우드 ONNX/vLLM + 모바일 GGUF/web)

## Status
exploring