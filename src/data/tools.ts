export interface ToolMeta {
  id: string;
  path: string;
  title: string;
  pageTitle: string;
  description: string;
  shortDescription: string;
  category: 'basic' | 'batch';
  keywords: string[];
  relatedIds: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'image-compress',
    path: '/image-compress',
    title: '이미지 압축',
    pageTitle: '이미지 압축 - 무료 온라인 JPG PNG WebP 용량 줄이기',
    description:
      'JPG, PNG, WebP 이미지를 브라우저에서 직접 압축합니다. 서버 업로드 없이 안전하게 파일 용량을 줄이세요.',
    shortDescription: 'JPG, PNG, WebP 이미지 용량 줄이기',
    category: 'basic',
    keywords: ['이미지 압축', '사진 용량 줄이기', 'JPG 압축', 'PNG 압축', 'WebP 압축'],
    relatedIds: ['image-resize', 'image-convert', 'remove-metadata'],
  },
  {
    id: 'image-resize',
    path: '/image-resize',
    title: '이미지 크기 변경',
    pageTitle: '이미지 크기 변경 - 무료 온라인 사진 리사이즈',
    description:
      '이미지의 너비와 높이를 원하는 크기로 변경합니다. 비율 유지, 픽셀 및 퍼센트 입력을 지원합니다.',
    shortDescription: '이미지 너비·높이 조절, 비율 유지',
    category: 'basic',
    keywords: ['이미지 크기 변경', '사진 리사이즈', '이미지 줄이기', '해상도 변경'],
    relatedIds: ['image-compress', 'image-crop', 'batch-resize'],
  },
  {
    id: 'image-convert',
    path: '/image-convert',
    title: '이미지 형식 변환',
    pageTitle: '이미지 형식 변환 - JPG PNG WebP 무료 변환',
    description:
      'JPG, PNG, WebP 이미지를 원하는 형식으로 변환합니다. 변환 시 품질 설정도 가능합니다.',
    shortDescription: 'JPG ↔ PNG ↔ WebP 형식 변환',
    category: 'basic',
    keywords: ['이미지 형식 변환', 'JPG PNG 변환', 'WebP 변환', '이미지 포맷 변환'],
    relatedIds: ['image-compress', 'remove-metadata', 'image-resize'],
  },
  {
    id: 'image-crop',
    path: '/image-crop',
    title: '이미지 자르기',
    pageTitle: '이미지 자르기 - 무료 온라인 사진 크롭',
    description: '이미지의 원하는 영역만 잘라냅니다. 마우스로 영역을 선택하거나 좌표를 직접 입력할 수 있습니다.',
    shortDescription: '이미지 원하는 영역 자르기',
    category: 'basic',
    keywords: ['이미지 자르기', '사진 크롭', '이미지 크롭', '사진 잘라내기'],
    relatedIds: ['image-resize', 'image-rotate', 'image-compress'],
  },
  {
    id: 'image-rotate',
    path: '/image-rotate',
    title: '이미지 회전/반전',
    pageTitle: '이미지 회전 반전 - 무료 온라인 사진 돌리기',
    description: '이미지를 90°, 180°, 270° 회전하거나 좌우·상하 반전합니다.',
    shortDescription: '이미지 90°·180° 회전, 좌우·상하 반전',
    category: 'basic',
    keywords: ['이미지 회전', '사진 돌리기', '이미지 반전', '사진 뒤집기'],
    relatedIds: ['image-crop', 'image-resize', 'image-compress'],
  },
  {
    id: 'remove-metadata',
    path: '/remove-metadata',
    title: '메타데이터 제거',
    pageTitle: '이미지 메타데이터 제거 - EXIF 정보 삭제',
    description:
      '이미지에 포함된 GPS 위치, 촬영 날짜, 카메라 정보 등 메타데이터(EXIF)를 제거합니다.',
    shortDescription: 'GPS·EXIF 등 이미지 메타데이터 삭제',
    category: 'basic',
    keywords: ['메타데이터 제거', 'EXIF 삭제', 'GPS 정보 제거', '사진 정보 삭제'],
    relatedIds: ['image-compress', 'image-convert', 'image-resize'],
  },
  {
    id: 'batch-resize',
    path: '/batch-resize',
    title: '일괄 크기 변경',
    pageTitle: '이미지 일괄 크기 변경 - 여러 사진 한 번에 리사이즈',
    description: '여러 이미지를 한 번에 같은 크기로 변경합니다. ZIP 파일로 다운로드할 수 있습니다.',
    shortDescription: '여러 이미지 한 번에 크기 변경',
    category: 'batch',
    keywords: ['일괄 크기 변경', '여러 이미지 리사이즈', '사진 일괄 처리', '배치 리사이즈'],
    relatedIds: ['image-resize', 'batch-rename', 'image-compress'],
  },
  {
    id: 'batch-rename',
    path: '/batch-rename',
    title: '일괄 파일명 변경',
    pageTitle: '이미지 파일명 일괄 변경 - 여러 사진 이름 바꾸기',
    description:
      '여러 이미지 파일의 이름을 일괄 변경합니다. 번호 순서, 날짜, 접두사/접미사 패턴을 지원합니다.',
    shortDescription: '여러 이미지 파일명 패턴으로 일괄 변경',
    category: 'batch',
    keywords: ['파일명 일괄 변경', '이미지 이름 바꾸기', '배치 파일 이름', '사진 파일명'],
    relatedIds: ['batch-resize', 'image-compress', 'image-resize'],
  },
];

export function getToolById(id: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getRelatedTools(toolId: string): ToolMeta[] {
  const tool = getToolById(toolId);
  if (!tool) return [];
  return tool.relatedIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolMeta => t !== undefined);
}
