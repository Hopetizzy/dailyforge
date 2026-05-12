import React, { useEffect } from 'react';
import { InAppNotification } from '../types';

export function useNotifications(
  notifications: InAppNotification[],
  setNotifications: React.Dispatch<React.SetStateAction<InAppNotification[]>>
) {
  useEffect(() => {
    // Request permission on load
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const sendNotification = (title: string, message: string, type: InAppNotification['type'] = 'system') => {
    // 1. Add to in-app notifications
    const newNotif: InAppNotification = {
      id: Math.random().toString(36).substring(7),
      title,
      message,
      time: new Date().toISOString(),
      read: false,
      type
    };
    
    setNotifications(prev => [...prev, newNotif]);

    // 2. Send browser push notification if granted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/vite.svg' // Placeholder icon
      });
    }
  };

  // Scheduling logic for motivation and reminders
  useEffect(() => {
    const MOTIVATION_INTERVAL = 1000 * 60 * 60 * 4; // Every 4 hours
    
    const quotes = [
      "The secret of getting ahead is getting started.",
      "Don't stop when you're tired. Stop when you're done.",
      "Focus on being productive instead of busy.",
      "Great things never come from comfort zones.",
      "Success is the sum of small efforts repeated day in and day out."
    ];

    const fireMotivation = () => {
      const quote = quotes[Math.floor(Math.random() * quotes.length)];
      sendNotification("Forge Ahead!", quote, 'motivation');
      localStorage.setItem('df_last_motivation_time', Date.now().toString());
    };

    // Catch-up logic
    const lastTimeStr = localStorage.getItem('df_last_motivation_time');
    const now = Date.now();
    
    if (lastTimeStr) {
      const lastTime = parseInt(lastTimeStr, 10);
      const missedIntervals = Math.floor((now - lastTime) / MOTIVATION_INTERVAL);
      
      if (missedIntervals > 0) {
        const catchUpCount = Math.min(missedIntervals, 5); // Cap at 5
        for (let i = 0; i < catchUpCount; i++) {
          setTimeout(() => {
            const quote = quotes[Math.floor(Math.random() * quotes.length)];
            sendNotification("Forge Ahead!", quote, 'motivation');
          }, i * 1500); // Stagger by 1.5s
        }
        localStorage.setItem('df_last_motivation_time', now.toString());
      }
    } else {
      localStorage.setItem('df_last_motivation_time', now.toString());
    }

    const motivationTimer = setInterval(fireMotivation, MOTIVATION_INTERVAL);

    // Initial delayed greeting for testing purposes (fires 15 seconds after opening app)
    const testTimer = setTimeout(() => {
      const hasSeenGreeting = notifications.some(n => n.title === 'Welcome to DailyForge');
      if (!hasSeenGreeting) {
         sendNotification("Welcome to DailyForge", "Your personal command center is ready. Start forging your future!", 'system');
      }
    }, 15000);

    return () => {
      clearInterval(motivationTimer);
      clearTimeout(testTimer);
    };
  }, [notifications]);

  return { sendNotification };
}
