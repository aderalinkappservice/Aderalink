import { NavLink } from 'react-router-dom';
import { useI18n } from '../i18n';
import './Footer.css';

function Footer() {
  const { t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h2>{t('Home Renting App')}</h2>
          <p>
            {t(
              'Verified listings, transparent pricing, and a team ready to help you move with confidence.'
            )}
          </p>
        </div>

        <div className="footer-links">
          <h3>{t('Explore')}</h3>
          <NavLink to="/">{t('Home')}</NavLink>
          <a href="/#listings">{t('Listings')}</a>
          <NavLink to="/contact">{t('Contact')}</NavLink>
        </div>

        <div className="footer-contact">
          <h3>{t('Contact')}</h3>
          <p>support@homerent.com</p>
          <p>+251 911 234 567</p>
          <p>Addis Ababa, Bole Road</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>{t('© 2026 Home Renting App. All rights reserved.')}</span>
        <span>{t('Mon - Sat, 8:00 AM - 6:00 PM')}</span>
      </div>
    </footer>
  );
}

export default Footer;
