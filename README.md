# 이미지툴 (Image Tools)

한국 사용자를 위한 브라우저 기반 무료 이미지 유틸리티 모음.  
이미지는 브라우저에서만 처리되며 서버로 업로드되지 않습니다.

## 제공 도구

| 도구 | 경로 |
|------|------|
| 이미지 압축 | `/image-compress` |
| 이미지 크기 변경 | `/image-resize` |
| 형식 변환 (JPG/PNG/WebP) | `/image-convert` |
| 이미지 자르기 | `/image-crop` |
| 이미지 회전/반전 | `/image-rotate` |
| 메타데이터 제거 | `/remove-metadata` |
| 일괄 크기 변경 | `/batch-resize` |
| 일괄 파일명 변경 | `/batch-rename` |

## 기술 스택

- **Astro 5** — 정적 사이트 생성
- **Preact** — 인터랙티브 도구 컴포넌트
- **Canvas API** — 브라우저 내 이미지 처리
- **TypeScript** — strict mode
- **Cloudflare Workers Static Assets** — 배포

## 로컬 개발

```bash
# 의존성 설치
pnpm install

# 개발 서버 시작
pnpm dev

# 타입 검사 + 린트 + 테스트 + 빌드
pnpm check
```

## 빌드 및 배포

```bash
# 정적 빌드 (dist/ 폴더 생성)
pnpm build

# 빌드 결과 미리보기
pnpm preview

# Cloudflare Workers에 배포
pnpm deploy
```

## 테스트

```bash
# 단위 테스트
pnpm test

# E2E 테스트 (빌드 후 실행)
pnpm build && pnpm test:e2e
```

## Cloudflare 빌드 설정

Cloudflare Workers Builds에서 GitHub 저장소 연결 시:

| 설정 | 값 |
|------|-----|
| Build command | `pnpm install && pnpm build` |
| Deploy command | (자동 배포 사용) |
| Build output directory | `dist` |
| Node.js version | `18` |

## 환경변수

`.env.example` 참고.  
로컬에서는 `.env` 파일을 생성하고, Cloudflare에서는 Workers > Settings > Variables에서 설정합니다.

## 커스텀 도메인 연결 후 확인 항목

1. `astro.config.mjs`의 `site` 옵션을 실제 도메인으로 업데이트
2. `wrangler.jsonc`의 `name` 이 Workers 서비스 이름과 일치하는지 확인
3. `sitemap-index.xml` 접근 가능한지 확인 (`/sitemap-index.xml`)
4. `robots.txt`의 Sitemap URL이 실제 도메인으로 되어 있는지 확인
5. Google Search Console에 사이트 등록

## 프라이버시

이미지 파일은 서버로 전송되지 않습니다.  
모든 처리는 사용자의 브라우저에서만 이루어집니다.  
파일명, 이미지 내용, 메타데이터는 애널리틱스로 전송되지 않습니다.
