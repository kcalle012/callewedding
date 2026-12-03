import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import TimelineComponent from './ui/Timeline';
import Button from './ui/Button';

function Timeline() {
  const { siteConfig, t } = useLanguage();
  const relationshipItems = siteConfig.timeline?.items || [];
  const planningItems = siteConfig.timeline?.planningItems || [];
  const showPlanning = siteConfig.timeline?.showPlanningTimeline && planningItems.length > 0;
  
  const [activeTab, setActiveTab] = useState('all');

  // Combine items if showing both
  const allItems = showPlanning && activeTab === 'all'
    ? [...relationshipItems, ...planningItems].sort((a, b) => 
        new Date(a.date) - new Date(b.date)
      )
    : activeTab === 'planning'
    ? planningItems
    : relationshipItems;

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="section-container">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="page-header-title">
            {siteConfig.timeline?.title || 'Our Journey'}
          </h1>
          <p className="text-lg text-apple-gray-600 max-w-2xl mx-auto">
            {siteConfig.timeline?.subtitle || 'Milestones in our relationship'}
          </p>
        </div>

        {/* Tabs */}
        {showPlanning && (
          <div className="flex justify-center gap-3 mb-12">
            <Button
              variant={activeTab === 'relationship' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('relationship')}
              size="sm"
            >
              {t('timeline.relationship')}
            </Button>
            <Button
              variant={activeTab === 'planning' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('planning')}
              size="sm"
            >
              {t('timeline.planning')}
            </Button>
            <Button
              variant={activeTab === 'all' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('all')}
              size="sm"
            >
              {t('timeline.all')}
            </Button>
          </div>
        )}

        {/* Timeline */}
        {allItems.length > 0 ? (
          <div className="max-w-4xl mx-auto">
            <TimelineComponent items={allItems} />
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-apple-gray-500 text-lg">{t('timeline.soon')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Timeline;

