import type { DocsAside } from '@/widgets/docs-page';

// Figma "Pane/관련 문서"(1089:129372)의 링크다.
// - 로고 내려받기: Figma에는 파일이 정해져 있지 않다. 링크 하나로 v1 문서가 따로 내려받게 하던
//   네 파일(흰·검정 × SVG·PNG)을 로고마다 zip 하나로 묶었다(public/images/docs).
// - PKCE 가이드: 'OAuth > PKCE 가이드'.
export const DESIGN_ASIDE: DocsAside = {
  type: 'links',
  title: '관련 문서',
  links: [
    {
      label: 'Pixel Logo 내려받기',
      href: '/images/docs/datagsm-pixel-logo.zip',
      download: true,
    },
    { label: 'Logotype 내려받기', href: '/images/docs/datagsm-logotype.zip', download: true },
    { label: 'PKCE 가이드', href: '/oauth/pkce' },
  ],
};
