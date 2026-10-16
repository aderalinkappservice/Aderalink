import { useState } from 'react';
import Modal from './Modal';
import { useI18n } from '../i18n';
import './LegalModal.css';

export default function LegalModal({ isOpen, onClose, initialTab = 'terms' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const { t, language } = useI18n();
  const isAmharic = language === 'am';

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={activeTab === 'terms' ? t('Terms of Service') : t('Privacy Policy')}
      size="default"
    >
      <div className="legal-modal-container">
        <div className="legal-tabs">
          <button
            type="button"
            className={`legal-tab-btn ${activeTab === 'terms' ? 'active' : ''}`}
            onClick={() => setActiveTab('terms')}
          >
            {t('Terms of Service')}
          </button>
          <button
            type="button"
            className={`legal-tab-btn ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            {t('Privacy Policy')}
          </button>
        </div>

        <div className="legal-content-scrollable">
          {activeTab === 'terms' ? (
            <div className="legal-text-body">
              {isAmharic ? (
                <>
                  <h4>1. የአገልግሎት ውል ስምምነት</h4>
                  <p>
                    ወደ አደራ ሊንክ (AderaLink) እንኳን ደህና መጡ። መተግበሪያችንን በመጠቀም፣ መለያ በመፍጠር ወይም ቤቶችን በመፈለግ/በማከራየት እነዚህን የአገልግሎት ደንቦች ሙሉ በሙሉ እንደተቀበሉ ይቆጠራል።
                  </p>

                  <h4>2. የተጠቃሚ መለያ እና ደህንነት</h4>
                  <p>
                    ተጠቃሚዎች ትክክለኛ መረጃ (ስም፣ ትክክለኛ ስልክ ቁጥር እና ኢሜይል) የመስጠት ኃላፊነት አለባቸው። በመለያዎ የሚከናወኑ ማናቸውም ተግባራት በእርስዎ ኃላፊነት ስር ናቸው።
                  </p>

                  <h4>3. የንብረት ዝርዝሮች እና ትክክለኛነት</h4>
                  <p>
                    አከራዮች የሚያስገቧቸው ፎቶዎች፣ የኪራይ ዋጋ እና የቤት ሁኔታ ትክክለኛ እና እውነተኛ መሆን አለበት። ሀሰተኛ መረጃ ማስገባት፣ ያልተገባ የዋጋ ማጭበርበር ወይም ያልተፈቀደ ንብረት መለጠፍ በጥብቅ የተከለከለ ነው።
                  </p>

                  <h4>4. የተከለከሉ ተግባራት</h4>
                  <p>
                    ማጭበርበር፣ ሀሰተኛ መታወቂያ መጠቀም፣ ተከራዮችን ወይም አከራዮችን ማወክ፣ ወይም ሕገ-ወጥ ይዘቶችን ማሰራጨት መለያዎ ያለምንም ማስጠንቀቂያ እንዲታገድ ያደርጋል።
                  </p>

                  <h4>5. የተከራይ እና አከራይ ግንኙነት</h4>
                  <p>
                    አደራ ሊንክ አከራዮችን እና ተከራዮችን የሚያገናኝ የቴክኖሎጂ መድረክ ነው። ውል የመፈራረም፣ የቤት ሁኔታን በአካል የመመልከት እና ክፍያዎችን በህጋዊ መንገድ የመፈፀም ጥንቃቄ የተጠቃሚዎች ድርሻ ነው።
                  </p>

                  <h4>6. የአገልግሎት ማሻሻያ እና ማቋረጥ</h4>
                  <p>
                    አደራ ሊንክ ማንኛውንም አገልግሎት የማሻሻል ወይም የማዘመን መብቱ የተጠበቀ ነው። ማንኛውም ጥያቄ ካለዎት በ <a href="mailto:aderalink.app.service@gmail.com">aderalink.app.service@gmail.com</a> ያግኙን።
                  </p>
                </>
              ) : (
                <>
                  <h4>1. Acceptance of Terms</h4>
                  <p>
                    Welcome to AderaLink. By accessing our platform, registering an account, or listing/browsing properties, you agree to be legally bound by these Terms of Service.
                  </p>

                  <h4>2. User Accounts & Responsibilities</h4>
                  <p>
                    You agree to provide accurate, current, and complete information during registration. You are solely responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.
                  </p>

                  <h4>3. Listing Authenticity & Accuracy</h4>
                  <p>
                    Landlords and property owners must provide accurate descriptions, genuine photographs, exact GPS locations, and current rental prices. Fraudulent listings, duplicate spam, or bait-and-switch pricing are strictly prohibited and will result in immediate termination.
                  </p>

                  <h4>4. Prohibited Conduct</h4>
                  <p>
                    You agree not to engage in identity impersonation, unsolicited commercial solicitations, harassment, extortion, or any unlawful rental practices.
                  </p>

                  <h4>5. Relationship Between Parties</h4>
                  <p>
                    AderaLink operates as a trusted listing discovery platform connecting renters with property owners. Physical lease agreements, in-person property walkthroughs, and rent payments are between the tenant and landlord. Always inspect the property before transferring funds.
                  </p>

                  <h4>6. Limitation of Liability</h4>
                  <p>
                    AderaLink shall not be liable for any indirect, incidental, or contractual damages arising out of off-platform agreements. For assistance or questions, reach us at <a href="mailto:aderalink.app.service@gmail.com">aderalink.app.service@gmail.com</a>.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="legal-text-body">
              {isAmharic ? (
                <>
                  <h4>1. የምንሰበስባቸው መረጃዎች</h4>
                  <p>
                    አካውንት ሲፈጥሩ ስም፣ ኢሜይል፣ ስልክ ቁጥር እና የመገለጫ ፎቶ እንሰበስባለን። እንዲሁም የለጠፏቸውን የቤት መረጃዎች እና ያስቀመጧቸውን ቤቶች (Bookmarks) እናስቀምጣለን።
                  </p>

                  <h4>2. የመረጃ አጠቃቀም</h4>
                  <p>
                    መረጃዎትን የምንጠቀመው አገልግሎታችንን ለማቅረብ፣ የማረጋገጫ ኮድ (OTP) እና የደህና መጡ መልዕክት ለመላክ፣ እንዲሁም ተከራዮች ከአከራዮች ጋር በቀላሉ እንዲገናኙ ለማስቻል ብቻ ነው።
                  </p>

                  <h4>3. የመረጃ ጥበቃ እና ደህንነት</h4>
                  <p>
                    የይለፍ ቃሎች በከፍተኛ ጥበቃ (Bcrypt Encryption) የተመሰጠሩ ናቸው። የግል መረጃዎን ለማንም ሶስተኛ ወገን አንሸጥም ወይም አናጋራም።
                  </p>

                  <h4>4. መለያዎን የመሰረዝ መብት (Delete Account)</h4>
                  <p>
                    በማንኛውም ጊዜ በመገለጫ ቅንብሮች (Settings) ገጽ ውስጥ በመግባት መለያዎን እና የተለጠፉ ቤቶችን በሙሉ እስከመጨረሻው የመሰረዝ (Permanent Deletion) ሙሉ መብት አለዎት።
                  </p>

                  <h4>5. እውቂያ</h4>
                  <p>
                    ስለ ግላዊነት ፖሊሲያችን ጥያቄ ካለዎት በ <a href="mailto:aderalink.app.service@gmail.com">aderalink.app.service@gmail.com</a> ሊያገኙን ይችላሉ።
                  </p>
                </>
              ) : (
                <>
                  <h4>1. Information We Collect</h4>
                  <p>
                    When you register, we collect your full name, email address, optional contact phone number, and profile picture. When you use the platform, we store your property listings, saved bookmarks, and location preferences.
                  </p>

                  <h4>2. How We Use Your Information</h4>
                  <p>
                    We use your data to operate and improve AderaLink, verify account ownership via secure email OTPs, deliver transactional notifications, and connect verified tenants with landlords.
                  </p>

                  <h4>3. Information Sharing & Disclosure</h4>
                  <p>
                    We respect your privacy. We never sell, rent, or trade your personal information to third-party advertisers. Only contact information you choose to make public in your rental listings is visible to other users.
                  </p>

                  <h4>4. Data Security & Encryption</h4>
                  <p>
                    User passwords and authentication tokens are encrypted using industry-standard hashing algorithms (bcrypt & JWT) to safeguard against unauthorized access.
                  </p>

                  <h4>5. Right to Delete Your Account (Self-Service)</h4>
                  <p>
                    You retain complete ownership over your data. You may permanently delete your account, listings, and stored preferences at any time directly in Profile Settings.
                  </p>

                  <h4>6. Contact Us</h4>
                  <p>
                    If you have questions regarding our Privacy Policy or data handling practices, please contact us at <a href="mailto:aderalink.app.service@gmail.com">aderalink.app.service@gmail.com</a>.
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        <div className="legal-modal-footer">
          <button type="button" className="primary-btn" onClick={onClose}>
            {t('I Understand')}
          </button>
        </div>
      </div>
    </Modal>
  );
}

