import { NavLink } from 'react-router-dom';
import { LuMail, LuPhone, LuCode } from 'react-icons/lu';
import { useI18n } from '../i18n';
import './Footer.css';

function Footer() {
  const { t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <NavLink to="/" className="footer-brand-link" aria-label="AderaLink">
            <img
              src="/aderalink_long.png"
              alt="AderaLink"
              className="footer-logo"
              loading="lazy"
              decoding="async"
            />
          </NavLink>
          <p>
            {t(
              'Verified listings, transparent pricing, and a team ready to help you move with confidence.'
            )}
          </p>
        </div>

        <div className="footer-links">
          <h3>{t('Explore')}</h3>
          <NavLink to="/">{t('Home')}</NavLink>
          <NavLink to="/listings">{t('All Listings')}</NavLink>
          <NavLink to="/listings?category=homes">{t('Homes & Apartments')}</NavLink>
          <NavLink to="/listings?category=cars">{t('Car Rentals')}</NavLink>
          <NavLink to="/listings?category=warehouses">{t('Warehouses')}</NavLink>
          <NavLink to="/listings?category=commercial">{t('Commercial Spaces')}</NavLink>
          <NavLink to="/contact">{t('Contact')}</NavLink>
        </div>

        <div className="footer-contact">
          <h3>{t('Contact')}</h3>
          <a
            href={`mailto:${process.env.REACT_APP_COMPANY_EMAIL || 'aderalink.app.service@gmail.com'}`}
            className="footer-contact-link"
          >
            <LuMail size={15} />
            <span>{process.env.REACT_APP_COMPANY_EMAIL || 'aderalink.app.service@gmail.com'}</span>
          </a>
          <a href="tel:+251969901111" className="footer-contact-link">
            <LuPhone size={15} />
            <span>+251969901111</span>
          </a>
          <a
            href={`mailto:${process.env.REACT_APP_DEV_EMAIL || 'ashenafinatnael985@gmail.com'}`}
            className="footer-contact-link"
            title={t('Developer')}
          >
            <LuCode size={15} />
            <span>{process.env.REACT_APP_DEV_EMAIL || 'ashenafinatnael985@gmail.com'}</span>
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>{t('© 2026 AderaLink. All rights reserved.')}</span>
        <span>{t('Mon - Sat, 8:00 AM - 6:00 PM')}</span>
      </div>
    </footer>
  );
}

export default Footer;
