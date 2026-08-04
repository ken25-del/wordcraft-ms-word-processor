import React from 'react';
import { MarginOption, OrientationOption, PaperSizeOption } from '../types';

interface RulerBarProps {
  margin: MarginOption;
  orientation: OrientationOption;
  paperSize: PaperSizeOption;
  zoom: number;
  className?: string;
}

export const RulerBar: React.FC<RulerBarProps> = ({
  margin,
  orientation,
  paperSize,
  zoom,
  className = ''
}) => {
  // Determine total width in inches based on paper size and orientation
  let totalInches = 8.5;
  if (paperSize === 'a4') totalInches = 8.27;
  if (paperSize === 'legal') totalInches = 8.5;

  if (orientation === 'landscape') {
    if (paperSize === 'a4') totalInches = 11.69;
    else if (paperSize === 'legal') totalInches = 14.0;
    else totalInches = 11.0;
  }

  // Determine margin sizes in inches
  let marginInches = 1.0;
  if (margin === 'narrow') marginInches = 0.5;
  if (margin === 'moderate') marginInches = 0.75;
  if (margin === 'wide') marginInches = 1.5;

  const leftMarginPercent = (marginInches / totalInches) * 100;
  const rightMarginPercent = ((totalInches - marginInches) / totalInches) * 100;

  // Generate tick marks (every 1/8 inch = 8 ticks per inch)
  const ticksCount = Math.floor(totalInches * 8);
  const ticks = [];

  for (let i = 0; i <= ticksCount; i++) {
    const positionPercent = (i / ticksCount) * 100;
    const isMajor = i % 8 === 0; // 1 inch
    const isHalf = i % 4 === 0 && !isMajor; // 1/2 inch
    const isQuarter = i % 2 === 0 && !isHalf && !isMajor; // 1/4 inch
    const inchValue = Math.floor(i / 8);

    ticks.push({
      id: i,
      positionPercent,
      isMajor,
      isHalf,
      isQuarter,
      inchValue
    });
  }

  return (
    <div
      className={`relative h-7 select-none border border-slate-300 dark:border-slate-700 rounded-t-md shadow-sm overflow-hidden bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-sans text-[10px] ${className}`}
    >
      {/* Background track showing Margins vs Printable Area */}
      <div className="absolute inset-0 flex h-full">
        {/* Left Margin Shaded Zone */}
        <div
          className="h-full bg-slate-400/60 dark:bg-slate-700/80 border-r border-indigo-500/70"
          style={{ width: `${leftMarginPercent}%` }}
          title={`Left Margin: ${marginInches}"`}
        />
        {/* Printable White Area */}
        <div
          className="h-full bg-white dark:bg-slate-900/90 shadow-inner"
          style={{ width: `${rightMarginPercent - leftMarginPercent}%` }}
        />
        {/* Right Margin Shaded Zone */}
        <div
          className="h-full bg-slate-400/60 dark:bg-slate-700/80 border-l border-indigo-500/70 flex-1"
          title={`Right Margin: ${marginInches}"`}
        />
      </div>

      {/* Ticks and Inch Numbers Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {ticks.map((tick) => {
          if (tick.positionPercent < 0 || tick.positionPercent > 100) return null;

          return (
            <div
              key={tick.id}
              className="absolute bottom-0 flex flex-col items-center"
              style={{ left: `${tick.positionPercent}%` }}
            >
              {/* Inch Number Label on Major Ticks */}
              {tick.isMajor && tick.inchValue > 0 && tick.positionPercent < 98 && (
                <span className="absolute -top-1.5 transform -translate-x-1/2 text-[9px] font-bold text-slate-700 dark:text-slate-200">
                  {tick.inchValue}
                </span>
              )}

              {/* Tick Mark Lines */}
              <div
                className={`w-[1px] ${
                  tick.isMajor
                    ? 'h-3 bg-slate-700 dark:bg-slate-300'
                    : tick.isHalf
                    ? 'h-2 bg-slate-500 dark:bg-slate-400'
                    : tick.isQuarter
                    ? 'h-1.5 bg-slate-400 dark:bg-slate-500'
                    : 'h-1 bg-slate-300 dark:bg-slate-600'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Left Margin Indent Controls (First Line Indent & Left Indent Handles) */}
      <div
        className="absolute top-0 bottom-0 pointer-events-auto cursor-col-resize group z-10"
        style={{ left: `${leftMarginPercent}%` }}
        title={`Left Margin (${marginInches}") & Indent`}
      >
        {/* First Line Indent (Top Downward Triangle) */}
        <div className="absolute top-0 transform -translate-x-1/2 text-indigo-600 dark:text-indigo-400">
          <svg width="10" height="7" viewBox="0 0 10 7" fill="currentColor">
            <polygon points="0,0 10,0 5,7" />
          </svg>
        </div>
        {/* Hanging Indent (Bottom Upward Triangle + Box) */}
        <div className="absolute bottom-0 transform -translate-x-1/2 text-indigo-600 dark:text-indigo-400">
          <svg width="10" height="9" viewBox="0 0 10 9" fill="currentColor">
            <polygon points="5,0 10,6 0,6" />
            <rect x="1" y="6" width="8" height="3" />
          </svg>
        </div>
      </div>

      {/* Right Margin Control (Right Indent Handle) */}
      <div
        className="absolute top-0 bottom-0 pointer-events-auto cursor-col-resize group z-10"
        style={{ left: `${rightMarginPercent}%` }}
        title={`Right Margin (${marginInches}")`}
      >
        <div className="absolute bottom-0 transform -translate-x-1/2 text-indigo-600 dark:text-indigo-400">
          <svg width="10" height="7" viewBox="0 0 10 7" fill="currentColor">
            <polygon points="5,0 10,7 0,7" />
          </svg>
        </div>
      </div>
    </div>
  );
};
