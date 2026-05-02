import React from 'react';

const ServerWakingOverlay = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-md transition-all duration-500">
      <div className="flex flex-col items-center gap-6 p-8 rounded-2xl bg-surface border border-outline/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="relative flex items-center justify-center h-20 w-20">
          {/* Pulsing ring */}
          <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping"></div>
          {/* Spinning core */}
          <span className="material-symbols-outlined text-5xl text-primary animate-spin">
            refresh
          </span>
        </div>
        
        <div className="space-y-2 text-center">
          <h2 className="text-xl font-display font-medium text-on-surface">
            Waking server, please wait...
          </h2>
          <p className="text-sm text-outline max-w-[250px]">
            The backend is cold-starting. This usually takes about 30 seconds.
          </p>
        </div>

        {/* Minimal progress bar */}
        <div className="w-full h-1 bg-outline/10 rounded-full overflow-hidden">
          <div className="h-full bg-primary w-1/2 animate-shimmer"></div>
        </div>
      </div>
    </div>
  );
};

export default ServerWakingOverlay;
