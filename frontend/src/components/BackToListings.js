import { Link, useNavigate } from 'react-router-dom';
import { LuArrowLeft } from 'react-icons/lu';
import { useI18n } from '../i18n';

function BackToListings({ to = '/', label, className = '', style, onClick }) {
  const { t } = useI18n();
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
      return;
    }
    if (to === -1 || to === 'back') {
      e.preventDefault();
      navigate(-1);
    }
  };

  const isHistoryBack = to === -1 || to === 'back';

  return (
    <Link
      to={isHistoryBack ? '#' : to}
      onClick={handleClick}
      className={`back-link is-desktop-only-back ${className}`.trim()}
      style={style}
    >
      <LuArrowLeft size={15} />
      <span>{label || t('Back to Explore')}</span>
    </Link>
  );
}

export default BackToListings;
