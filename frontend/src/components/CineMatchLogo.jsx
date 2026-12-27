import cinematchLogoImg from '../assets/cinematch-logo.png';

const SIZE_CLASSES = {
  nav: 'size-[34px] rounded-[9px]',
  auth: 'size-[44px] rounded-[11px]',
  hero: 'size-[64px] rounded-[16px]',
  ai: 'size-[78px] rounded-[20px]',
  about: 'size-[98px] rounded-[24px]',
};

export default function CineMatchLogo({ size = 'nav', className = '' }) {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.nav;

  return (
    <img
      src={cinematchLogoImg}
      alt="CineMatch AI"
      className={`shrink-0 object-contain select-none drop-shadow-[0px_0px_10px_rgba(143,79,255,0.4)] ${sizeClass} ${className}`}
    />
  );
}
