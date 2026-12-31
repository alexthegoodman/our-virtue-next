'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import PovertyDataForm from '@/components/poverty-data/PovertyDataForm';
import PovertyDataList, {
  type PovertyDataSourceItem,
} from '@/components/poverty-data/PovertyDataList';
import AuthModal from '@/components/auth/AuthModal';
import styles from './page.module.css';

interface PovertyDataPageClientProps {
  initialDataSources: PovertyDataSourceItem[];
  initialPagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  countryCount: number;
  observationCount: number;
}

export default function PovertyDataPageClient({
  initialDataSources,
  initialPagination,
  countryCount,
  observationCount,
}: PovertyDataPageClientProps) {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [refreshList, setRefreshList] = useState(0);

  const handleSubmitClick = () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      setShowForm(true);
    }
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    setRefreshList((prev) => prev + 1);
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    setShowForm(true);
  };

  return (
    <>
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>Poverty Data Repository</h1>
        <p className={styles.heroDescription}>
          A curated and crowdsourced collection of verified poverty, health,
          clean water, agriculture, and enterprise datasets powering our
          interactive map. Open to global contributions, with a growing emphasis
          on Africa.
        </p>

        <div className={styles.heroActions}>
          <div className={styles.actionButtons}>
            <Link href="/poverty-data/map" className={styles.mapButton}>
              Explore Interactive Map
            </Link>
            <button
              onClick={handleSubmitClick}
              className={styles.submitButton}
            >
              Contribute Data Source
            </button>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {initialPagination.total} Datasets
              </span>
              <span className={styles.statLabel}>
                Verified institutional benchmarks &amp; community submissions
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {countryCount} Countries
              </span>
              <span className={styles.statLabel}>
                Structured country profiles mapped across Africa&apos;s five
                subregions
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {observationCount.toLocaleString('en-US')} Data Points
              </span>
              <span className={styles.statLabel}>
                World Bank PIP (2021 PPP), WDI, WHO/UNICEF JMP, and FAO metrics
              </span>
            </div>
          </div>
        </div>
      </div>

      {showForm && user && (
        <PovertyDataForm
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <PovertyDataList
        key={refreshList}
        initialDataSources={refreshList === 0 ? initialDataSources : undefined}
        initialPagination={refreshList === 0 ? initialPagination : undefined}
      />

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onLogin={handleAuthSuccess}
        />
      )}
    </>
  );
}
