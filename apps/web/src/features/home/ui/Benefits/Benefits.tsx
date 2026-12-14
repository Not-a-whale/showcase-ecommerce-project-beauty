import Image from 'next/image';
import styles from './Benefits.module.scss';

interface Benefit {
  icon: string;
  title: string;
}

const BENEFITS: Benefit[] = [
  { icon: '/icons/benefits/cosmetics.svg', title: 'Responsibly sourced brands' },
  { icon: '/icons/benefits/heart.svg', title: 'Sustainable packaging' },
  { icon: '/icons/benefits/smile.svg', title: '24/7 customer service' },
];

export function Benefits() {
  return (
    <section className={styles.benefits}>
      {BENEFITS.map((benefit) => (
        <div key={benefit.icon} className={styles.block}>
          <Image src={benefit.icon} alt="" width={50} height={50} className={styles.icon} />
          <h3 className={styles.title}>{benefit.title}</h3>
        </div>
      ))}
    </section>
  );
}
