import Image from 'next/image';
import styles from './InPress.module.scss';

interface PressLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const LOGOS: PressLogo[] = [
  { src: '/icons/press/instyle.svg', alt: 'InStyle', width: 140, height: 93 },
  { src: '/icons/press/wwd.svg', alt: 'WWD', width: 140, height: 93 },
  { src: '/icons/press/vogue.svg', alt: 'Vogue', width: 140, height: 93 },
  { src: '/icons/press/allure.svg', alt: 'Allure', width: 140, height: 93 },
  { src: '/icons/press/glamour.svg', alt: 'Glamour', width: 140, height: 93 },
  { src: '/icons/press/id.svg', alt: 'i-D', width: 74, height: 46 },
];

export function InPress() {
  return (
    <section className={styles.inpress}>
      <h2 className={styles.heading}>In the press</h2>
      <div className={styles.block}>
        {LOGOS.map((logo) => (
          <Image
            key={logo.src}
            src={logo.src}
            alt={logo.alt}
            width={logo.width}
            height={logo.height}
            className={styles.logo}
          />
        ))}
      </div>
    </section>
  );
}
