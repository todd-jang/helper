# Helper Platform — Docker & Kubernetes 배포 가이드

## 구성 앱

| 앱 | 위치 | 스택 |
|----|------|------|
| helper-app | `helper-app/` | Next.js 16 (standalone) |
| ai-tutor | `Desktop/ai-tutor/` | Next.js 14 FE + Express BE + MariaDB |

## 로컬 Docker 실행

### helper-app 단독

```sh
cd helper-app
docker build -t helper-app:latest .
docker compose up -d
# http://localhost:3000
```

### ai-tutor 단독

```sh
cd Desktop/ai-tutor
docker compose up -d
# FE http://localhost:3100  /  BE http://localhost:3101
```

### 통합 실행 (헬퍼매치 + AI 과외)

helper-app이 `/tutor/*` 요청을 ai-tutor FE로 프록시합니다.

```sh
# 1) ai-tutor 기동
cd Desktop/ai-tutor && docker compose up -d

# 2) helper-app 기동 (AI_TUTOR_ORIGIN 지정)
cd helper-app
docker build -t helper-app:latest .
docker run --rm -p 3000:3000 -e AI_TUTOR_ORIGIN=http://localhost:3100 helper-app:latest
# http://localhost:3000/tutor → AI 과외
```

## Kubernetes 배포

### 선행 조건
- kubectl + 클러스터 (Docker Desktop K8s / k3s / GKE)
- Ingress Controller (nginx) 설치
- 이미지를 `ghcr.io/your-org/*` 로 빌드/푸시 후 매니페스트의 image 태그 교체

### helper-app

```sh
cd helper-app/k8s
kubectl apply -f 00-namespace.yaml
kubectl apply -f 01-configmap.yaml
kubectl apply -f 02-deployment.yaml
kubectl apply -f 03-service.yaml
kubectl apply -f 04-ingress.yaml
kubectl apply -f 05-hpa.yaml
```

### ai-tutor

```sh
cd Desktop/ai-tutor/k8s
kubectl apply -f 00-namespace.yaml
kubectl apply -f 01-configmap.yaml
kubectl apply -f 02-secret.yaml
kubectl apply -f 03-db-statefulset.yaml
kubectl apply -f 04-db-service.yaml
kubectl apply -f 05-backend-deployment.yaml
kubectl apply -f 06-backend-service.yaml
kubectl apply -f 07-frontend-deployment.yaml
kubectl apply -f 08-frontend-service.yaml
kubectl apply -f 09-ingress.yaml
kubectl apply -f 10-backend-alias-service.yaml
```

## 하이브리드 클러스터 (설계 단계)

목표: 로컬/엣지 노드(GPU vLLM) + 클라우드 노드(GCP asia-northeast3)를 하나의 K8s로 통합.

### 확장 포인트

1. **노드 분리**:
   - `ai-tutor-backend` Deployment에 `nodeSelector`/`affinity` 추가
   - GPU 노드: `nvidia.com/gpu` 라벨 → vLLM Pod 배치
   - CPU 노드: helper-app/backend/frontend 배치

2. **vLLM (GPU)**: `infra/scripts/deploy-vllm.sh` 참고, GPU 노드에 `vllm` Deployment로 추가 배치.

3. **Ingress 통합**: helper-app ingress에 `/tutor` 경로를 ai-tutor-frontend 서비스로 라우팅 (현재는 rewrite 프록시).

```yaml
# ingress에 추가할 경로 (단일 도메인 통합 시)
- path: /tutor
  pathType: Prefix
  backend:
    service:
      name: ai-tutor-frontend
      port:
        name: http
```

### 토폴로지 후보
- A. 로컬 GPU + GCP CPU/DB 단일 클러스터 (k3s 노드 조인)
- B. GKE 단일 클러스터 + GPU/CPU 노드풀
- C. k3s 온프렘 + GKE 멀티 클러스터 (게이트웨이 통합)

## 주의사항
- `desktop/ai-tutor/k8s/02-secret.yaml` 은 **개발용** — 운영 시 Secret Manager(Vault/GCP SM) 사용
- MariaDB 5Gi PVC는 단일 노드 ReadWriteOnce 기준 — 멀티 노드 시 스토리지 클래스 확인
- helper-app 프록시(`/tutor`)는 `AI_TUTOR_ORIGIN` 환경변수로 대상 변경 가능