import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { useI18n } from '../i18n';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './SeeAllCard.css';

function SeeAllCard({ region, category = 'all', previewImages = [], totalCount = 0 }) {
  const { t, language } = useI18n();

  const regionName =
    language === 'am' ? region?.nameAm || region?.nameEn : region?.nameEn || region?.nameAm;

  const searchParams = new URLSearchParams();
  if (region?.nameEn) {
    searchParams.set('location', region.nameEn);
  }
  if (category && category !== 'all') {
    searchParams.set('category', category);
  }
  const destinationUrl = `/listings?${searchParams.toString()}`;

  const thumbs = previewImages.slice(0, 3).map((img) => normalizeImageUrl(img));

  return (
    <article className="see-all-card">
      <Link to={destinationUrl} className="see-all-card-link">
        <div className="see-all-media-wrap">
          {thumbs.length > 0 ? (
            <div className={`see-all-thumbnails count-${thumbs.length}`}>
              {thumbs.map((src, i) => (
                <div
                  key={i}
                  className={`see-all-thumb thumb-${i + 1}`}
                  style={{ backgroundImage: `url(${src})` }}
                />
              ))}
            </div>
          ) : (
            <div className="see-all-icon-circle">
              <LuArrowRight size={26} />
            </div>
          )}
        </div>

        <div className="see-all-info">
          <span className="see-all-label">
            {t('See all')} <LuArrowRight size={15} />
          </span>
          <span className="see-all-sub">
            {regionName}
            {totalCount > 0 && ` (${totalCount})`}
          </span>
        </div>
      </Link>
    </article>
  );
}

export default SeeAllCard;
