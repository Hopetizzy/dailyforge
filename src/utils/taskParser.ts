import { Task, Priority } from '../types';

export const parseBulkTasks = (input: string): Task[] => {
  const lines = input.split('\n').filter(line => line.trim().length > 0);
  const tasks: Task[] = [];

  for (const line of lines) {
    let rawStr = line;
    
    // Default values
    let description = '';
    let priority: Priority = 'medium';
    let category = 'general';
    
    // For dates, default to current day/time
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    let dateStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
    let timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    // Find the first marker to separate title
    const markers = ['::', '##', '@@', '&&', '^^'];
    let firstMarkerIndex = rawStr.length;
    for (const m of markers) {
      const idx = rawStr.indexOf(m);
      if (idx !== -1 && idx < firstMarkerIndex) {
        firstMarkerIndex = idx;
      }
    }

    const title = rawStr.substring(0, firstMarkerIndex).trim();
    if (!title) continue; // Skip if no title

    const restOfStr = rawStr.substring(firstMarkerIndex);
    
    const extractPart = (marker: string) => {
       const idx = restOfStr.indexOf(marker);
       if (idx === -1) return null;
       
       let nextIdx = restOfStr.length;
       for (const m of markers) {
         if (m === marker) continue;
         const nIdx = restOfStr.indexOf(m, idx + marker.length);
         if (nIdx !== -1 && nIdx < nextIdx) {
           nextIdx = nIdx;
         }
       }
       return restOfStr.substring(idx + marker.length, nextIdx).trim();
    };

    const parsedDesc = extractPart('::');
    if (parsedDesc) description = parsedDesc;

    const parsedPrio = extractPart('##');
    if (parsedPrio) {
      const p = parsedPrio.toLowerCase();
      if (['low', 'medium', 'high'].includes(p)) priority = p as Priority;
    }

    const parsedCat = extractPart('@@');
    if (parsedCat) category = parsedCat;

    const parsedDate = extractPart('&&');
    if (parsedDate && /^\d{4}-\d{2}-\d{2}$/.test(parsedDate)) dateStr = parsedDate;

    const parsedTime = extractPart('^^');
    if (parsedTime && /^\d{2}:\d{2}$/.test(parsedTime)) timeStr = parsedTime;

    let finalDateStr = `${dateStr}T${timeStr}:00`;
    let dueDateObj = new Date(finalDateStr);
    
    if (isNaN(dueDateObj.getTime())) {
       dueDateObj = new Date();
    }

    tasks.push({
      id: Math.random().toString(36).substring(2, 9),
      title,
      description,
      category,
      priority,
      dueDate: dueDateObj.toISOString(),
      completed: false,
      createdAt: new Date().toISOString()
    });
  }

  return tasks;
};
