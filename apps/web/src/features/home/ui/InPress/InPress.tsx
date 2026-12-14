import Image from 'next/image';
import styles from './InPress.module.scss';

interface PressLogo {
  src: string;
  alt: string;
  href: string;
  width: number;
  height: number;
}

const LOGOS: PressLogo[] = [
  { src: '/icons/press/instyle.svg', alt: 'InStyle', href: 'https://www.instyle.com/', width: 140, height: 93 },
  { src: '/icons/press/wwd.svg', alt: 'WWD', href: 'https://wwd.com/', width: 140, height: 93 },
  { src: '/icons/press/vogue.svg', alt: 'Vogue', href: 'https://www.vogue.com/', width: 140, height: 93 },
  { src: '/icons/press/allure.svg', alt: 'Allure', href: 'https://www.allure.com/', width: 140, height: 93 },
  { src: '/icons/press/glamour.svg', alt: 'Glamour', href: 'https://www.glamour.com/', width: 140, height: 93 },
  { src: '/icons/press/id.svg', alt: 'i-D', href: 'https://i-d.co/', width: 74, height: 46 },
];

export function InPress() {
  return (
    <section className={styles.inpress}>
      <h2 className={styles.heading}>In the press</h2>
      <ul className={styles.block}>
        {LOGOS.map((logo) => (
          <li key={logo.src}>
            <a
              href={logo.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
              aria-label={`${logo.alt} (opens in a new tab)`}
            >
              <Image
                src={logo.src}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
                className={styles.logo}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
