import { Footer } from './components/Footer';
import { GalaxyBackground } from './components/GalaxyBackground';
import { Header } from './components/Header';
import { SeasonalCanvas } from './components/SeasonalCanvas';
import { Toast } from './components/Toast';
import { VelzaProvider, useVelza } from './context/VelzaContext';
import { AdminPage } from './pages/AdminPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProfilePage } from './pages/ProfilePage';
import { StorefrontPage } from './pages/StorefrontPage';
import { TrackingPage } from './pages/TrackingPage';

function VelzaAppShell() {
  const { route, store } = useVelza();

  if (route === 'admin') {
    return (
      <>
        <AdminPage />
        <Toast />
      </>
    );
  }

  return (
    <>
      {route === 'storefront' && <GalaxyBackground />}
      <SeasonalCanvas
        season={store.seasonTheme}
        intensity={store.seasonIntensity}
        speed={store.seasonSpeed}
      />
      <div className="relative z-10 min-h-screen flex flex-col">
        <Header />
        {route === 'storefront' && <StorefrontPage />}
        {route === 'checkout' && <CheckoutPage />}
        {route === 'tracking' && <TrackingPage />}
        {route === 'profile' && <ProfilePage />}
        <Footer />
      </div>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <VelzaProvider>
      <VelzaAppShell />
    </VelzaProvider>
  );
}
