import Hero from '@/components/home/Hero';
import AboutPreview from '@/components/home/AboutPreview';
import MenuPreview from '@/components/home/MenuPreview';
import EventsPreview from '@/components/home/EventsPreview';
import ReviewsMarquee from '@/components/home/ReviewsMarquee';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.main}>
      <Hero />
      <AboutPreview />
      <MenuPreview />
      <EventsPreview />
      <ReviewsMarquee />
    </div>
  );
}
