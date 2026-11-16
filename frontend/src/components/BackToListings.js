import { Link } from 'react-router-dom';
import { LuArrowLeft } from 'react-icons/lu';
import { useI18n } from '../i18n';

function BackToListings({ to = '/', label, className = '', style }) {
  const { t } = useI18n();

  return (
    <Link
      to={to}
      className={`back-link back-to-listings-link ${className}`.trim()}
      style={style}
    >
      <LuArrowLeft size={15} />
      <span>{label || t('Back to listings')}</span>
    </Link>
  );
}

export default BackToListings;
