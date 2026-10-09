import { useI18n } from '../i18n';
import './Contact.css';

function Contact() {
  const { t } = useI18n();

  return (
    <section className="contact-page">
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
          <p>+251 911 234 567</p>
          <span>{t('Mon - Sat, 8:00 AM - 6:00 PM')}</span>
        </div>
        <div className="contact-card">
          <h2>{t('Email')}</h2>
          <p>support@homerent.com</p>
          <span>{t('We reply within 24 hours')}</span>
        </div>
        <div className="contact-card">
          <h2>{t('Visit')}</h2>
          <p>Addis Ababa, Bole Road</p>
          <span>{t('Appointments available')}</span>
        </div>
        <div className="contact-card">
          <h2>{t('Developer')}</h2>
          <p>{process.env.REACT_APP_DEV_EMAIL || 'dev@homerent.com'}</p>
          <span>{t('For technical issues and feedback')}</span>
        </div>
      </div>

      <div className="contact-panel">
        <div>
          <h3>{t('Prefer a quick message?')}</h3>
          <p>{t('Share your request and our team will connect with you shortly.')}</p>
        </div>
        <a className="contact-action" href="mailto:support@homerent.com">
          {t('Email support')}
        </a>
      </div>
    </section>
  );
}

export default Contact;
