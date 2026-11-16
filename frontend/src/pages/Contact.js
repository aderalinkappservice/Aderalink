import { useI18n } from '../i18n';
import BackToListings from '../components/BackToListings';
import SEO from '../components/SEO';
import './Contact.css';

function Contact() {
  const { t } = useI18n();

  return (
    <section className="contact-page">
      <SEO
        title={t('Contact AderaLink Support | Customer Help Desk')}
        description="Need assistance with property or vehicle rentals on AderaLink? Contact our dedicated support team in Addis Ababa for quick guidance and help."
        keywords="aderalink contact, aderalink support, adera link phone, ethiopian rental support, አደራ ሊንክ አድራሻ"
      />
      <BackToListings fallbackTo="/" />
      <header className="contact-hero">
        <p className="contact-kicker">{t('Contact')}</p>
        <h1>{t('We are here to help')}</h1>
        <p>
          {t(
            'Reach out for listing support, viewing schedules, or tenant questions. We respond within one business day.'
          )}
        </p>
      </header>

      <div className="contact-grid">
        <div className="contact-card">
          <h2>{t('Call us')}</h2>
          <p>
            <a href="tel:+251969901111" className="contact-link">
              +251969901111
            </a>
          </p>
          <span>{t('Mon - Sat, 8:00 AM - 6:00 PM')}</span>
        </div>
        <div className="contact-card">
          <h2>{t('Email')}</h2>
          <p>
            <a
              href={`mailto:${process.env.REACT_APP_COMPANY_EMAIL || 'aderalink.app.service@gmail.com'}`}
              className="contact-link"
            >
              {process.env.REACT_APP_COMPANY_EMAIL || 'aderalink.app.service@gmail.com'}
            </a>
          </p>
          <span>{t('We reply within 24 hours')}</span>
        </div>
        <div className="contact-card">
          <h2>{t('Developer')}</h2>
          <p>
            <a
              href={`mailto:${process.env.REACT_APP_DEV_EMAIL || 'ashenafinatnael985@gmail.com'}`}
              className="contact-link"
            >
              {process.env.REACT_APP_DEV_EMAIL || 'ashenafinatnael985@gmail.com'}
            </a>
          </p>
          <span>{t('For technical issues and feedback')}</span>
        </div>
      </div>

      <div className="contact-panel">
        <div>
          <h3>{t('Prefer a quick message?')}</h3>
          <p>{t('Share your request and our team will connect with you shortly.')}</p>
        </div>
        <a
          className="contact-action"
          href={`mailto:${process.env.REACT_APP_COMPANY_EMAIL || 'aderalink.app.service@gmail.com'}`}
        >
          {t('Email support')}
        </a>
      </div>
    </section>
  );
}

export default Contact;
