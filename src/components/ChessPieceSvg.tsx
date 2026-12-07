import React from 'react';
import { PieceColor, PieceType } from '../utils/chessEngine';

interface ChessPieceSvgProps {
  color: PieceColor;
  type: PieceType;
  className?: string;
}

/**
 * Classic tournament Staunton vector chess pieces matching the Chess.com Neo/Classic style:
 * crisp ivory-white pieces with dark charcoal strokes and graphite-black pieces with subtle highlight lines.
 */
export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  color,
  type,
  className = 'w-[84%] h-[84%]',
}) => {
  const isWhite = color === 'w';
  const fill = isWhite ? '#FFFFFF' : '#363636';
  const baseShade = isWhite ? '#E6E6E6' : '#262626';
  const stroke = isWhite ? '#232323' : '#141414';
  const detailStroke = isWhite ? '#232323' : '#BDBDBD';

  return (
    <svg
      viewBox="0 0 45 45"
      className={`${className} select-none pointer-events-none drop-shadow-[0_1.5px_1px_rgba(0,0,0,0.22)]`}
      aria-hidden="true"
    >
      {type === 'p' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 22.5,9 C 19.8,9 17.6,11.2 17.6,13.9 C 17.6,15.5 18.4,16.9 19.6,17.8 C 17.1,19.1 15.6,21.7 15.6,24.7 C 15.6,26.8 16.5,28.7 17.9,30.1 C 14.3,31.6 11.8,34.9 11.4,39 L 33.6,39 C 33.2,34.9 30.7,31.6 27.1,30.1 C 28.5,28.7 29.4,26.8 29.4,24.7 C 29.4,21.7 27.9,19.1 25.4,17.8 C 26.6,16.9 27.4,15.5 27.4,13.9 C 27.4,11.2 25.2,9 22.5,9 z" />
          <path d="M 11.4,39 L 33.6,39 L 34.4,41.2 L 10.6,41.2 Z" fill={baseShade} />
          <path d="M 16.5,30.1 L 28.5,30.1" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 18.8,17.9 L 26.2,17.9" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'r' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Base */}
          <path d="M 9,39 L 36,39 L 36,41.5 L 9,41.5 Z" fill={baseShade} />
          <path d="M 12,36 L 12,32 L 33,32 L 33,36 Z" fill={baseShade} />
          <path d="M 11,39 L 11,36 L 34,36 L 34,39 Z" />
          {/* Tower body */}
          <path d="M 14,29.5 L 14,16.5 L 31,16.5 L 31,29.5 Z" />
          <path d="M 14,29.5 L 12,32 L 33,32 L 31,29.5 Z" />
          {/* Battlements */}
          <path d="M 11,14 L 11,9 L 15,9 L 15,11.5 L 20,11.5 L 20,9 L 25,9 L 25,11.5 L 30,11.5 L 30,9 L 34,9 L 34,14 Z" />
          <path d="M 11,14 L 14,16.5 L 31,16.5 L 34,14 Z" />
          {/* Detail lines */}
          <path d="M 14,16.5 L 31,16.5" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 14,29.5 L 31,29.5" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 12,32 L 33,32" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'n' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Pedestal */}
          <path d="M 10,39 L 35,39 L 35.8,41.5 L 9.2,41.5 Z" fill={baseShade} />
          {/* Horse head & neck */}
          <path d="M 22,10 C 32.5,11 38.5,18 37.5,39 L 15,39 C 15,30 25,32.5 23,18" />
          <path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10 Z" />
          {/* Eye, nostril, mane */}
          <circle cx="15.2" cy="15.5" r="0.9" fill={detailStroke} stroke="none" />
          <path d="M 9.2,26.2 C 9.6,25.4 10.4,25.2 10.9,25.8" fill="none" stroke={detailStroke} strokeWidth="1.3" />
          <path
            d="M 24.5,10.5 C 31.5,12.5 35.5,19 34.8,37.2"
            fill="none"
            stroke={detailStroke}
            strokeWidth="1.2"
          />
          <path d="M 14.2,36.2 L 36.6,36.2" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'b' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Base ribbons */}
          <path d="M 9,36 C 12.39,35.03 19.11,36.43 22.5,34 C 25.89,36.43 32.61,35.03 36,36 C 36,36 37.65,36.54 39,38 C 38.32,38.97 37.35,38.99 36,38.5 C 32.61,37.53 25.89,38.96 22.5,37.5 C 19.11,38.96 12.39,37.53 9,38.5 C 7.646,38.99 6.677,38.97 6,38 C 7.354,36.06 9,36 9,36 Z" fill={baseShade} />
          {/* Collar */}
          <path d="M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,30 30,30 C 30,27.5 27.5,26 27.5,26 C 33,24.5 33.5,14.5 22.5,10.5 C 11.5,14.5 12,24.5 17.5,26 C 17.5,26 15,27.5 15,30 C 15,30 14.5,30.5 15,32 Z" />
          {/* Finial ball */}
          <circle cx="22.5" cy="8" r="2.5" />
          {/* Mitre slash & collar stripes */}
          <path d="M 17.5,26 L 27.5,26" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 15,30 L 30,30" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 22.5,15.5 L 22.5,20.5" fill="none" stroke={detailStroke} strokeWidth="1.35" />
          <path d="M 20,18 L 25,18" fill="none" stroke={detailStroke} strokeWidth="1.35" />
          <path d="M 25.2,13.8 L 19.5,21.5" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'q' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Crown tips */}
          <circle cx="6.5" cy="12" r="2.2" />
          <circle cx="14" cy="9" r="2.2" />
          <circle cx="22.5" cy="8" r="2.2" />
          <circle cx="31" cy="9" r="2.2" />
          <circle cx="38.5" cy="12" r="2.2" />
          {/* Crown body */}
          <path d="M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.2,14.2 L 31,24.5 L 30.8,11.2 L 25.5,23.8 L 22.5,10.2 L 19.5,23.8 L 14.2,11.2 L 14,24.5 L 6.8,14.2 Z" />
          {/* Pedestal */}
          <path d="M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 10.5,36 10.5,36 C 9,37.5 11,38.5 11,38.5 C 17.5,39.5 27.5,39.5 34,38.5 C 34,38.5 35.5,37.5 34,36 C 34,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 Z" />
          <path d="M 11.5,30 C 15,29 30,29 33.5,30" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 12,33.5 C 18,32.5 27,32.5 33,33.5" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 10.5,36.2 C 17,35.2 28,35.2 34.5,36.2" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {type === 'k' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Cross */}
          <path d="M 22.5,11.63 L 22.5,6" fill="none" stroke={stroke} strokeWidth="2.1" />
          <path d="M 20,8 L 25,8" fill="none" stroke={stroke} strokeWidth="2.1" />
          {/* Crown lobes */}
          <path d="M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 25.5,14.5 24.5,12 22.5,12 C 20.5,12 19.5,14.5 19.5,14.5 C 18,17.5 22.5,25 22.5,25" />
          <path d="M 11.5,37 C 17,40.5 27,40.5 32.5,37 L 32.5,30 C 32.5,30 41.5,25.5 38.5,19.5 C 34.5,13 25,16 22.5,23.5 L 22.5,27 L 22.5,23.5 C 19,16 9.5,13 6.5,19.5 C 3.5,25.5 11.5,29.5 11.5,29.5 Z" />
          {/* Inner bands */}
          <path d="M 11.5,30 C 17,27 27,27 32.5,30" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 11.5,33.5 C 17,30.5 27,30.5 32.5,33.5" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          <path d="M 11.5,37 C 17,34 27,34 32.5,37" fill="none" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
};
