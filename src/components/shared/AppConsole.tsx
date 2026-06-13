import { useEffect, useRef, useState } from "react";

export function AppConsole() {
  const [isVisible, setIsVisible] = useState(true);
  const consoleRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    // Create console element if it doesn't exist
    if (!document.getElementById('app-console')) {
      const consoleEl = document.createElement('pre');
      consoleEl.id = 'app-console';
      consoleEl.style.cssText = `
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 200px;
        background: rgba(0, 0, 0, 0.9);
        color: #0f0;
        font-family: monospace;
        font-size: 12px;
        padding: 10px;
        overflow-y: auto;
        z-index: 9999;
        border-top: 1px solid #0f0;
        display: ${isVisible ? 'block' : 'none'};
      `;
      document.body.appendChild(consoleEl);
    }

    // Toggle console visibility with F12
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F12') {
        e.preventDefault();
        setIsVisible(prev => !prev);
        const consoleEl = document.getElementById('app-console');
        if (consoleEl) {
          consoleEl.style.display = consoleEl.style.display === 'none' ? 'block' : 'none';
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  return null;
}
