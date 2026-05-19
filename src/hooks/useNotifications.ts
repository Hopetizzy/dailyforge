import React, { useEffect } from 'react';
import { InAppNotification, Task } from '../types';
import { messaging, VAPID_KEY } from '../firebase';
import { getToken, onMessage } from 'firebase/messaging';
import { MOTIVATION_QUOTES } from '../constants';

export function useNotifications(
  notifications: InAppNotification[],
  setNotifications: React.Dispatch<React.SetStateAction<InAppNotification[]>>,
  tasks: Task[] = []
) {
  useEffect(() => {
    const setupFirebaseMessaging = async () => {
      try {
        if ('Notification' in window) {
          const permission = await Notification.requestPermission();
          if (permission === 'granted' && messaging) {
            const registration = await navigator.serviceWorker.ready;
            const token = await getToken(messaging, { 
              vapidKey: VAPID_KEY,
              serviceWorkerRegistration: registration 
            });
            console.log('FCM Token ready for backend:', token);
          }
        }
      } catch (error) {
        console.error("FCM Token Error:", error);
      }
    };

    setupFirebaseMessaging();

    if (messaging) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Foreground Message received: ', payload);
        if (payload.notification) {
          const newNotif: InAppNotification = {
            id: Math.random().toString(36).substring(7),
            title: payload.notification.title || "Notification",
            message: payload.notification.body || "",
            time: new Date().toISOString(),
            read: false,
            type: 'system'
          };
          setNotifications(prev => [...prev, newNotif]);
          
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(registration => {
              registration.showNotification(payload.notification?.title || "DailyForge", {
                body: payload.notification?.body,
                icon: '/icon.png?v=2'
              });
            });
          }
        }
      });
      return () => unsubscribe();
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

    // 2. Send browser push notification via Service Worker to ensure content shows
    if ('Notification' in window && Notification.permission === 'granted') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
          registration.showNotification(title, {
            body: message,
            icon: '/icon.png?v=2'
          });
        });
      } else {
        new Notification(title, {
          body: message,
          icon: '/icon.png?v=2'
        });
      }
    }
  };

  // Scheduling logic for motivation and reminders
  useEffect(() => {
    const MOTIVATION_INTERVAL = 1000 * 60 * 60 * 4; // Every 4 hours
    
    const fireMotivation = () => {
      const todayStr = new Date().toLocaleDateString();
      const shownStr = localStorage.getItem('df_shown_quotes');
      let shown: { date: string, indices: number[] } = shownStr ? JSON.parse(shownStr) : { date: todayStr, indices: [] };
      
      if (shown.date !== todayStr) {
        shown = { date: todayStr, indices: [] };
      }
      
      const available = MOTIVATION_QUOTES.map((_, i) => i).filter(i => !shown.indices.includes(i));
      let idx = 0;
      
      if (available.length === 0) {
        // Fallback to random if all shown today
        idx = Math.floor(Math.random() * MOTIVATION_QUOTES.length);
      } else {
        idx = available[Math.floor(Math.random() * available.length)];
        shown.indices.push(idx);
        localStorage.setItem('df_shown_quotes', JSON.stringify(shown));
      }
      
      sendNotification("Forge Ahead!", MOTIVATION_QUOTES[idx], 'motivation');
      localStorage.setItem('df_last_motivation_time', Date.now().toString());
    };

    // Catch-up logic
    const lastTimeStr = localStorage.getItem('df_last_motivation_time');
    const now = Date.now();
    
    if (lastTimeStr) {
      const lastTime = parseInt(lastTimeStr, 10);
      const missedIntervals = Math.floor((now - lastTime) / MOTIVATION_INTERVAL);
      if (missedIntervals > 0) {
        fireMotivation(); // Just fire one catch-up to avoid spamming the same quotes instantly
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

  // Task reminders logic
  useEffect(() => {
    const checkTasks = () => {
      const now = new Date().getTime();
      const activeTasks = tasks.filter(t => !t.completed && t.dueDate);
      
      activeTasks.forEach(task => {
        const taskTime = new Date(task.dueDate!).getTime();
        const diffMins = (taskTime - now) / 1000 / 60;
        
        // 10-15 minute warning
        if (diffMins > 10 && diffMins <= 15) {
          const remindedKey = `df_reminded_15m_${task.id}`;
          if (!localStorage.getItem(remindedKey)) {
            sendNotification("Upcoming Task", `Your task "${task.title}" is due in ${Math.round(diffMins)} minutes.`, 'reminder');
            localStorage.setItem(remindedKey, 'true');
          }
        }
        
        // Overdue logic
        if (diffMins < 0 && diffMins > -60) { // Overdue within the last hour
          const overdueKey = `df_reminded_overdue_${task.id}`;
          if (!localStorage.getItem(overdueKey)) {
            const futureTasks = activeTasks.filter(t => new Date(t.dueDate!).getTime() > now && t.id !== task.id);
            futureTasks.sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
            
            let message = `Your task "${task.title}" is overdue.`;
            if (futureTasks.length > 0) {
              message += ` Next up: ${futureTasks[0].title}.`;
            }
            
            sendNotification("Task Overdue", message, 'reminder');
            localStorage.setItem(overdueKey, 'true');
          }
        }
      });
    };

    checkTasks();
    const interval = setInterval(checkTasks, 60000); // check every minute
    return () => clearInterval(interval);
  }, [tasks]);

  return { sendNotification };
}
