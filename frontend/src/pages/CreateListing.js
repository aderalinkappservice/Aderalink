import { useNavigate } from 'react-router-dom';
import PropertyForm from './PropertyForm';
import { useI18n } from '../i18n';
import BackToListings from '../components/BackToListings';
import './CreateListing.css';

function CreateListing({ token, user }) {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <section className="create-listing-page">
      <BackToListings label={t('Back to my properties')} to="/dashboard" />
      <div className="create-listing-header">
        <h2>{t('Create Listing')}</h2>
        <button
          type="button"
          className="secondary-btn"
          onClick={() => navigate('/dashboard')}
        >
          {t('Back to My Properties')}
        </button>
      </div>

      <PropertyForm
        token={token}
        user={user}
        heading={t('Listing Details')}
        onPropertyCreated={() => navigate('/dashboard')}
      />
    </section>
  );
}

export default CreateListing;
