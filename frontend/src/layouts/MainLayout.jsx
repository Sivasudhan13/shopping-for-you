import AnnouncementBar from '../components/common/AnnouncementBar';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import WhatsAppButton from '../components/common/WhatsAppButton';
import CartAddedToast from '../components/common/CartAddedToast';
import DecorativeBackdrop from '../components/common/DecorativeBackdrop';
import CelebrationBackdrop from '../components/common/CelebrationBackdrop';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-text-main relative">
      <DecorativeBackdrop />
      <CelebrationBackdrop />
      <div className="relative z-10 flex flex-col min-h-screen">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <WhatsAppButton />
      <CartAddedToast />
    </div>
  );
}
