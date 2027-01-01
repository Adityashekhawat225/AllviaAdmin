import './globals.css';
import './admin-monochrome.css';
import './live-dashboard.css';
import './seo-manager.css';
import './booking-management.css';
import './responsive-overrides.css';
import './loading.css';
import './sidebar.css';
import './location-management.css';
import './settings.css';
import './login/login.css';
import './advanced-admin.css';
import './mobile-admin.css';

import type {Viewport} from 'next';

export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover'};

export default function Layout({children}:{children:React.ReactNode}){return <html><body>{children}</body></html>}
