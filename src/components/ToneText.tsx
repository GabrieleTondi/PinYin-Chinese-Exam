import React from 'react';
import { alignHanziToTones, tokenizePinyin } from '../utils/pinyin';

interface TonePinyinProps {
  pinyin: string;
  colorTones: boolean;
  className?: string;
}

export const TonePinyin: React.FC<TonePinyinProps> = ({ pinyin, colorTones, className = '' }) => {
  if (!colorTones) return <span className={className}>{pinyin}</span>;
  const tokens = tokenizePinyin(pinyin);
  return (
    <span className={className}>
      {tokens.map((tok, i) =>
        tok.isSyllable ? (
          <span key={i} className={`tone-${tok.tone}`}>
            {tok.text}
          </span>
        ) : (
          <React.Fragment key={i}>{tok.text}</React.Fragment>
        ),
      )}
    </span>
  );
};

interface ToneHanziProps {
  hanzi: string;
  pinyin: string;
  colorTones: boolean;
  className?: string;
}

export const ToneHanzi: React.FC<ToneHanziProps> = ({ hanzi, pinyin, colorTones, className = '' }) => {
  if (!colorTones) return <span className={`font-hanzi ${className}`}>{hanzi}</span>;
  const aligned = alignHanziToTones(hanzi, pinyin);
  return (
    <span className={`font-hanzi ${className}`}>
      {aligned.map((item, i) =>
        item.isHanzi ? (
          <span key={i} className={`tone-${item.tone}`}>
            {item.char}
          </span>
        ) : (
          <React.Fragment key={i}>{item.char}</React.Fragment>
        ),
      )}
    </span>
  );
};
