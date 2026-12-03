import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import Card from './ui/Card';
import TimelineComponent from './ui/Timeline';

function OurStory() {
  const { siteConfig, t } = useLanguage();
  const images = siteConfig.ourStory?.memories?.images || [];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { howWeMet, proposal, milestones = [] } = siteConfig.ourStory || {};

  // Automatically change image every 5 seconds
  useEffect(() => {
    if (images.length > 0) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [images.length]);

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPreviousImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="section-container">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="page-header-title">
            {t('story.title')}
          </h1>
          <p className="text-lg text-apple-gray-600 max-w-2xl mx-auto">
            {t('story.subtitle')}
          </p>
        </div>

        {/* Partner Stories */}
        <div className="space-y-12 mb-20">
          {/* Partner 1's Story */}
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="w-full lg:w-80 flex-shrink-0">
              <div className="rounded-2xl overflow-hidden shadow-apple-lg">
                <img
                  src={siteConfig.ourStory?.partner1Story?.image}
                  alt={siteConfig.couple.name1}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
            <Card className="flex-1 p-8">
              <h2 className="text-3xl font-semibold text-apple-gray-900 mb-4">
                {siteConfig.ourStory?.partner1Story?.name}
              </h2>
              <p className="text-lg text-apple-gray-700 leading-relaxed">
                {siteConfig.ourStory?.partner1Story?.story}
              </p>
            </Card>
          </div>

          {/* Partner 2's Story */}
          <div className="flex flex-col lg:flex-row-reverse items-center gap-8">
            <div className="w-full lg:w-80 flex-shrink-0">
              <div className="rounded-2xl overflow-hidden shadow-apple-lg">
                <img
                  src={siteConfig.ourStory?.partner2Story?.image}
                  alt={siteConfig.couple.name2}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
            <Card className="flex-1 p-8">
              <h2 className="text-3xl font-semibold text-apple-gray-900 mb-4">
                {siteConfig.ourStory?.partner2Story?.name}
              </h2>
              <p className="text-lg text-apple-gray-700 leading-relaxed">
                {siteConfig.ourStory?.partner2Story?.story}
              </p>
            </Card>
          </div>
        </div>

        {/* How We Met */}
        {howWeMet?.enabled && (
          <div className="mb-20">
            <Card className="p-8 lg:p-12">
              <h2 className="text-3xl font-semibold text-apple-gray-900 mb-6 text-center">
                {howWeMet.title}
              </h2>
              <p className="text-lg text-apple-gray-700 leading-relaxed max-w-3xl mx-auto text-center">
                {howWeMet.story}
              </p>
            </Card>
          </div>
        )}

        {/* Proposal */}
        {proposal?.enabled && (
          <div className="mb-20">
            <Card className="p-8 lg:p-12">
              <h2 className="text-3xl font-semibold text-apple-gray-900 mb-6 text-center">
                {proposal.title}
              </h2>
              {proposal.image && (
                <div className="mb-6 max-w-2xl mx-auto">
                  <img
                    src={proposal.image}
                    alt={t('story.proposalAlt')}
                    className="w-full rounded-xl shadow-apple"
                  />
                </div>
              )}
              <p className="text-lg text-apple-gray-700 leading-relaxed max-w-3xl mx-auto text-center">
                {proposal.story}
              </p>
            </Card>
          </div>
        )}

        {/* Timeline */}
        {milestones.length > 0 && (
          <div className="mb-20">
            <h2 className="text-3xl font-semibold text-apple-gray-900 mb-8 text-center">
              {t('story.journey')}
            </h2>
            <div className="max-w-4xl mx-auto">
              <TimelineComponent
                items={milestones.map((m) => ({
                  date: m.date,
                  title: m.title,
                  description: m.description,
                }))}
              />
            </div>
          </div>
        )}

        {/* Memories Gallery */}
        {images.length > 0 && (
          <div>
            <div className="text-center mb-8">
              <p className="text-xl text-apple-gray-600 italic">
                "{siteConfig.ourStory?.memories?.intro}"
              </p>
            </div>

            <div className="relative max-w-xl mx-auto">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-apple-lg bg-apple-gray-100">
                {images.map((src, index) => {
                  const isActive = index === currentImageIndex;
                  return (
                    <div
                      key={src}
                      className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                        isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      }`}
                      aria-hidden={!isActive}
                    >
                      {/* Blurred backdrop so non-portrait photos fill the frame */}
                      <img
                        src={src}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60"
                      />
                      <img
                        src={src}
                        alt={t('story.memory', { n: index + 1 })}
                        className={`relative w-full h-full object-contain transition-transform duration-[4000ms] ease-out ${
                          isActive ? 'scale-100' : 'scale-105'
                        }`}
                      />
                    </div>
                  );
                })}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={goToPreviousImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-3 hover:bg-white transition-colors shadow-apple"
                      aria-label={t('story.prevImage')}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={goToNextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm rounded-full p-3 hover:bg-white transition-colors shadow-apple"
                      aria-label={t('story.nextImage')}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`h-2 rounded-full transition-all ${
                            currentImageIndex === index
                              ? 'w-8 bg-white'
                              : 'w-2 bg-white/50 hover:bg-white/75'
                          }`}
                          aria-label={t('story.goToImage', { n: index + 1 })}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OurStory;
