import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Countdown Timer component
 * @param {string} targetDate - Target date in ISO format (e.g., '2025-02-22T12:00:00')
 */
function Countdown({ targetDate, className = '' }) {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  
  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate) - new Date();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    
    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    
    return () => clearInterval(interval);
  }, [targetDate]);
  
  const timeUnits = [
    { label: t('countdown.days'), value: timeLeft.days },
    { label: t('countdown.hours'), value: timeLeft.hours },
    { label: t('countdown.minutes'), value: timeLeft.minutes },
    { label: t('countdown.seconds'), value: timeLeft.seconds },
  ];
  
  return (
    <div className={`flex gap-2 sm:gap-4 justify-center ${className}`}>
      {timeUnits.map((unit, index) => (
        <div key={index} className="text-center">
          <div className="bg-white rounded-xl shadow-apple px-3 sm:px-6 py-3 sm:py-4 min-w-[60px] sm:min-w-[80px]">
            <div className="text-2xl sm:text-3xl font-bold text-apple-gray-900">
              {String(unit.value).padStart(2, '0')}
            </div>
          </div>
          <div className="mt-2 text-xs sm:text-sm text-white font-medium">
            {unit.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Countdown;

