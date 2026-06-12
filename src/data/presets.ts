export interface SizePreset {
  name: string;
  width: number;
  height: number;
  category: string;
}

export const PRESETS: SizePreset[] = [
  // SNS
  { name: '인스타그램 정방형', width: 1080, height: 1080, category: 'SNS' },
  { name: '인스타그램 가로형', width: 1080, height: 566, category: 'SNS' },
  { name: '인스타그램 세로형', width: 1080, height: 1350, category: 'SNS' },
  { name: '인스타그램 스토리', width: 1080, height: 1920, category: 'SNS' },
  { name: '카카오채널 커버', width: 1280, height: 720, category: 'SNS' },
  { name: '유튜브 썸네일', width: 1280, height: 720, category: 'SNS' },
  { name: '유튜브 채널 아트', width: 2560, height: 1440, category: 'SNS' },
  { name: '네이버 블로그 썸네일', width: 900, height: 600, category: 'SNS' },
  { name: '트위터 커버', width: 1500, height: 500, category: 'SNS' },
  // 문서 및 프레젠테이션
  { name: 'A4 (72dpi)', width: 595, height: 842, category: '문서' },
  { name: 'A4 가로 (72dpi)', width: 842, height: 595, category: '문서' },
  { name: '16:9 프레젠테이션', width: 1920, height: 1080, category: '문서' },
  { name: '4:3 프레젠테이션', width: 1024, height: 768, category: '문서' },
  // 증명사진
  { name: '증명사진 (3×4cm)', width: 113, height: 151, category: '증명사진' },
  { name: '여권사진 (3.5×4.5cm)', width: 132, height: 170, category: '증명사진' },
  { name: '반명함판 (3×4cm)', width: 113, height: 151, category: '증명사진' },
  // 일반 화면
  { name: 'HD (1280×720)', width: 1280, height: 720, category: '화면' },
  { name: 'Full HD (1920×1080)', width: 1920, height: 1080, category: '화면' },
  { name: '4K UHD (3840×2160)', width: 3840, height: 2160, category: '화면' },
];

export function getPresetsByCategory(): Record<string, SizePreset[]> {
  return PRESETS.reduce<Record<string, SizePreset[]>>((acc, preset) => {
    const list = acc[preset.category] ?? [];
    list.push(preset);
    acc[preset.category] = list;
    return acc;
  }, {});
}
