// Any address that isn't a screen goes to the start page, which decides where to go (login, admin, Beranda).
// The web preview needs this: a host may open the app at /index.html, or at an address it made up itself.

import { GoTo } from '@/views/navigation/GoTo';

export default function NotFound() {
  return <GoTo href="/" />;
}
