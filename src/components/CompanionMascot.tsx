import type { BreathPhase, CharacterId, CompanionAction, NongMekEmotion } from '../types';

interface CompanionMascotProps {
  characterId: CharacterId;
  emotion: NongMekEmotion;
  action?: CompanionAction;
  facing?: 'left' | 'right';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  breathPhase?: BreathPhase;
  isThinking?: boolean;
  interactive?: boolean;
  hideGroundShadow?: boolean;
  onPet?: () => void;
  petReply?: string | null;
  characterName?: string;
  compactPetBubble?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-14 h-14',
  sm: 'w-24 h-24',
  md: 'w-40 h-40 sm:w-44 sm:h-44',
  lg: 'w-52 h-52 sm:w-56 sm:h-56',
};

const INK = '#5A4A3E';
const EYE_DARK = '#3E3128';

/* Hand-drawn storybook hearts & twinkling 4-point stars */
function StorybookFloatingAccents({
  showHearts,
  showSparkles,
}: {
  showHearts: boolean;
  showSparkles: boolean;
}) {
  return (
    <g className="pointer-events-none">
      {showHearts && (
        <>
          <path
            d="M44 74C44 68.5 37.5 65.5 34.5 70.5C31.5 65.5 25 68.5 25 74C25 80 34.5 86 34.5 86C34.5 86 44 80 44 74Z"
            fill="#F4B2A2"
            stroke={INK}
            strokeWidth="1.6"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0s' }}
          />
          <path
            d="M210 66C210 61.5 204.5 59 202 63C199.5 59 194 61.5 194 66C194 71 202 76 202 76C202 76 210 71 210 66Z"
            fill="#F7E9C4"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0.75s' }}
          />
          <path
            d="M178 40C178 36.5 173.5 34.5 171.5 37.8C169.5 34.5 165 36.5 165 40C165 44.2 171.5 48 171.5 48C171.5 48 178 44.2 178 40Z"
            fill="#F6DFD5"
            stroke={INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0.35s' }}
          />
        </>
      )}
      {showSparkles && (
        <>
          <path
            d="M42 48C43.2 53.2 44.8 54.8 50 56C44.8 57.2 43.2 58.8 42 64C40.8 58.8 39.2 57.2 34 56C39.2 54.8 40.8 53.2 42 48Z"
            fill="#F7E9C4"
            stroke={INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="animate-twinkle"
          />
          <path
            d="M202 46C203 50.5 204.5 52 209 53C204.5 54 203 55.5 202 60C201 55.5 199.5 54 195 53C199.5 52 201 50.5 202 46Z"
            fill="#F6DFD5"
            stroke={INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="animate-twinkle"
            style={{ animationDelay: '0.55s' }}
          />
          <circle
            cx="74"
            cy="32"
            r="3.2"
            fill="#DFE9DA"
            stroke={INK}
            strokeWidth="1.2"
            className="animate-twinkle"
            style={{ animationDelay: '0.95s' }}
          />
        </>
      )}
    </g>
  );
}

/* Curved hand-drawn SVG hand stroking gently over the companion's head */
function HeadPatHandOverlay({ yOffset = 0 }: { yOffset?: number }) {
  return (
    <g className="animate-pat-stroke pointer-events-none" transform={`translate(0, ${yOffset})`}>
      <path
        d="M162 20C152 24 142 30 131 34C121 37.5 109 38.5 99 37.5C93.5 37 89.5 40.5 91 45C92.5 49 98 51.5 105.5 51.5C114 51.5 123 51 131 50C141 48.5 151 45.5 160 41L176 34C181.5 31.5 183 25 179.5 20.5C176.2 16.5 168 17.5 162 20Z"
        fill="#F8DFCA"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M105 38.5C101 41.8 100.5 46.8 103.5 50.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M116 39C113 42.5 112.8 47.2 115.2 50.4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M127 38C124.8 41.8 124.8 46.2 127 49.4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M86 28C93 21 104 18 114 19.5" stroke="#C67352" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
      <path d="M138 13C145 10.5 152 10.8 158 13.2" stroke="#6B8870" strokeWidth="2" strokeLinecap="round" opacity="0.82" />
    </g>
  );
}

/* Expressive storybook glossy eyes with 2 crisp white catchlights + natural blinking every 3–4s */
function LivingEyes({
  emotion,
  happySquint = false,
  leftX,
  rightX,
  y,
  radius = 6.2,
  isThinking = false,
}: {
  emotion: NongMekEmotion;
  happySquint?: boolean;
  leftX: number;
  rightX: number;
  y: number;
  radius?: number;
  isThinking?: boolean;
}) {
  if (emotion === 'hugging' || emotion === 'petting' || happySquint) {
    return (
      <g>
        <path
          d={`M${leftX - 8} ${y + 2}C${leftX - 4.5} ${y - 6.5} ${leftX + 4.5} ${y - 6.5} ${leftX + 8} ${y + 2}`}
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${rightX - 8} ${y + 2}C${rightX - 4.5} ${y - 6.5} ${rightX + 4.5} ${y - 6.5} ${rightX + 8} ${y + 2}`}
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {emotion === 'petting' && (
          <>
            <path d={`M${leftX - 10} ${y - 4}L${leftX - 13} ${y - 7}`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d={`M${rightX + 10} ${y - 4}L${rightX + 13} ${y - 7}`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </>
        )}
      </g>
    );
  }

  if (emotion === 'cheering') {
    return (
      <g>
        <path
          d={`M${leftX - 7.5} ${y + 1}C${leftX - 3.5} ${y - 7.5} ${leftX + 3.5} ${y - 7.5} ${leftX + 7.5} ${y + 1}`}
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${rightX - 7.5} ${y + 1}C${rightX - 3.5} ${y - 7.5} ${rightX + 3.5} ${y - 7.5} ${rightX + 7.5} ${y + 1}`}
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    );
  }

  const leftOrigin = `${leftX}px ${y}px`;
  const rightOrigin = `${rightX}px ${y}px`;

  return (
    <g className={isThinking ? '' : 'animate-eye-glance'}>
      <g className="animate-eye-blink" style={{ transformOrigin: leftOrigin }}>
        <circle cx={leftX} cy={y} r={radius} fill={EYE_DARK} />
        <circle cx={leftX - 2.1} cy={y - 2.2} r={radius * 0.36} fill="#FFFFFF" />
        <circle cx={leftX + 2} cy={y + 2} r={radius * 0.19} fill="#FFFFFF" opacity="0.92" />
      </g>

      <g className="animate-eye-blink" style={{ transformOrigin: rightOrigin }}>
        <circle cx={rightX} cy={y} r={radius} fill={EYE_DARK} />
        <circle cx={rightX - 2.1} cy={y - 2.2} r={radius * 0.36} fill="#FFFFFF" />
        <circle cx={rightX + 2} cy={y + 2} r={radius * 0.19} fill="#FFFFFF" opacity="0.92" />
      </g>

      {emotion === 'empathy' && (
        <>
          <path
            d={`M${leftX - 8} ${y - 10}C${leftX - 4} ${y - 13} ${leftX + 2} ${y - 12.5} ${leftX + 5} ${y - 10.5}`}
            stroke={INK}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d={`M${rightX - 5} ${y - 10.5}C${rightX - 2} ${y - 12.5} ${rightX + 4} ${y - 13} ${rightX + 8} ${y - 10}`}
            stroke={INK}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.72"
          />
        </>
      )}

      {emotion === 'listening' && (
        <>
          <path
            d={`M${leftX - 6} ${y - 11.5}C${leftX - 2} ${y - 13.5} ${leftX + 3} ${y - 13} ${leftX + 6} ${y - 11}`}
            stroke={INK}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path
            d={`M${rightX - 6} ${y - 11}C${rightX - 3} ${y - 13} ${rightX + 2} ${y - 13.5} ${rightX + 6} ${y - 11.5}`}
            stroke={INK}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.58"
          />
        </>
      )}
    </g>
  );
}

/* ============================================================================
   1. น้องเมฆ (NONG MEK — Drifting Cloud with Terracotta Scarf & Warm Cocoa)
   ============================================================================ */
function CloudSvg({
  emotion,
  action,
  isThinking,
  hideGroundShadow,
}: {
  emotion: NongMekEmotion;
  action: CompanionAction;
  isThinking: boolean;
  hideGroundShadow: boolean;
}) {
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isPetting = emotion === 'petting';
  const isSipping = action === 'sipping';
  const isDrifting = action === 'walking' || action === 'flying';

  return (
    <g>
      <defs>
        <radialGradient id="cloudCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2A396" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#F2A396" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Signature floating soft peach heart */}
      <path
        d="M196 76C196 71.2 190.2 68.5 187.5 72.8C184.8 68.5 179 71.2 179 76C179 81.6 187.5 87 187.5 87C187.5 87 196 81.6 196 76Z"
        fill="#F6C8B8"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
        className="animate-float-slow"
      />

      {/* Trailing breeze light motes when drifting */}
      {isDrifting && (
        <g className="pointer-events-none">
          <circle cx="24" cy="146" r="3.4" fill="#F7E9C4" opacity="0.85" className="animate-twinkle" />
          <circle cx="16" cy="128" r="2.4" fill="#DDE9F0" opacity="0.78" className="animate-twinkle" style={{ animationDelay: '0.4s' }} />
          <path d="M14 158C24 156 32 157 40 154" stroke="#DCCBB4" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {!hideGroundShadow && (
        <ellipse cx="120" cy="212" rx="60" ry="10" fill="#BFA890" opacity="0.22" />
      )}

      <g
        className={
          isPetting
            ? 'animate-pet-juicy'
            : isSipping
              ? 'animate-cloud-sip'
              : isThinking
                ? 'animate-thinking-tilt'
                : 'animate-living-breathe'
        }
        style={{ transformOrigin: '120px 150px' }}
      >
        <g
          className={!isPetting && !isThinking ? 'animate-living-sway' : ''}
          style={{ transformOrigin: '120px 180px' }}
        >
          {/* Main Fluffy Cream Cloud Body */}
          <path
            d="M64 166C44 164 33 148 35 130C37 113 49 101 65 98C69 72 92 55 120 55C148 55 171 72 175 98C191 101 203 113 205 130C207 148 196 164 176 166C165 176 144 180 120 180C96 180 75 176 64 166Z"
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          <path
            d="M44 148C51 161 68 171 92 175C110 178 132 178 152 175C174 171 190 160 197 146C188 154 172 161 152 163C132 165 106 165 86 162C66 160 52 155 44 148Z"
            fill="#F2E7D5"
          />

          <path
            d="M84 82C93 70 107 65 120 66"
            stroke="#F2E7D5"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Terracotta Scarf with fluttering tail (flutters livelier while drifting) */}
          <g
            className="animate-scarf-flutter"
            style={{
              transformOrigin: '148px 168px',
              animationDuration: isDrifting ? '1.3s' : '3.1s',
            }}
          >
            <path
              d="M144 164C152 175 159 189 156 202C154 206 145 206 141 201C137 192 135 178 134 166Z"
              fill="#D88A6B"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M138 179L153 177" stroke="#FFFDF8" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M140 190L155 188" stroke="#FFFDF8" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M143 203L142 208M148 204L148 209M153 203L154 208" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          </g>

          <path
            d="M66 156C85 168 155 168 174 156C178 164 176 173 167 177C145 185 95 185 73 177C64 173 62 164 66 156Z"
            fill="#D88A6B"
            stroke={INK}
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
          <path d="M84 165L80 177" stroke="#FFFDF8" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M104 168L101 180" stroke="#FFFDF8" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M126 168L124 180" stroke="#FFFDF8" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M148 166L146 178" stroke="#FFFDF8" strokeWidth="3.4" strokeLinecap="round" />

          {/* Face */}
          <LivingEyes
            emotion={emotion}
            happySquint={isSipping}
            leftX={95}
            rightX={145}
            y={116}
            radius={6.2}
            isThinking={isThinking}
          />

          <ellipse cx="78" cy="129" rx="14" ry="8.5" fill="url(#cloudCheekBlush)" />
          <ellipse cx="162" cy="129" rx="14" ry="8.5" fill="url(#cloudCheekBlush)" />

          {emotion === 'empathy' ? (
            <path d="M114 134C117.5 131.5 122.5 131.5 126 134" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          ) : emotion === 'listening' ? (
            <circle cx="120" cy="133" r="3" fill={INK} opacity="0.82" />
          ) : isCheering || isPetting || isSipping ? (
            <path d="M112 130C115 138 125 138 128 130" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="#F4B2A2" fillOpacity="0.45" />
          ) : (
            <path d="M113 130C116.5 135.5 123.5 135.5 127 130" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}

          {/* Arms & Warm Cocoa Mug */}
          {isHugging ? (
            <g>
              <path d="M52 136C36 144 36 164 56 168C68 170 76 163 78 156" fill="#FFFDF8" stroke={INK} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M188 136C204 144 204 164 184 168C172 170 164 163 162 156" fill="#FFFDF8" stroke={INK} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : isCheering ? (
            <g>
              <path d="M54 126C39 112 40 94 54 91C64 89 70 98 69 110" fill="#FFFDF8" stroke={INK} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M186 126C201 112 200 94 186 91C176 89 170 98 171 110" fill="#FFFDF8" stroke={INK} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : (
            <g>
              <path d="M62 146C51 154 53 168 68 170" fill="#FFFDF8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
              <g
                transform={isSipping ? 'translate(132, 126) rotate(-12)' : 'translate(152, 134)'}
                style={{ transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              >
                <path d="M11 -4C8 -12 15 -18 11 -26" stroke="#D8B99C" strokeWidth="2.4" strokeLinecap="round" className="animate-steam-1" />
                <path d="M23 -6C20 -14 27 -20 23 -28" stroke="#D8B99C" strokeWidth="2.4" strokeLinecap="round" className="animate-steam-2" />
                {isSipping && (
                  <path d="M17 -10C14 -19 21 -25 17 -34" stroke="#E5C8AB" strokeWidth="2.2" strokeLinecap="round" className="animate-steam-1" style={{ animationDelay: '0.45s' }} />
                )}
                <path d="M32 10C40 10 41 24 32 24" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
                <rect x="2" y="3" width="30" height="28" rx="8" fill="#EBDAC2" stroke={INK} strokeWidth="2.6" />
                <ellipse cx="17" cy="6.5" rx="11.5" ry="3.4" fill="#8C5E47" stroke={INK} strokeWidth="1.6" />
                <circle cx="14" cy="6" r="2.1" fill="#FFFDF8" />
                <path d="M17 21.5C17 21.5 13 18.8 13 16.4C13 15.1 14 14.3 15.1 14.3C15.9 14.3 16.6 14.8 17 15.5C17.4 14.8 18.1 14.3 18.9 14.3C20 14.3 21 15.1 21 16.4C21 18.8 17 21.5 17 21.5Z" fill="#D88A6B" />
              </g>
              <path d="M174 148C178 158 172 168 159 165" fill="#FFFDF8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>

      {isPetting && <HeadPatHandOverlay yOffset={12} />}
    </g>
  );
}

/* ============================================================================
   2. น้องนก (NONG NOK — Hopping, Flying & Chirping Sage-Cap Songbird)
   ============================================================================ */
function BirdSvg({
  emotion,
  action,
  isThinking,
  hideGroundShadow,
}: {
  emotion: NongMekEmotion;
  action: CompanionAction;
  isThinking: boolean;
  hideGroundShadow: boolean;
}) {
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isPetting = emotion === 'petting';
  const isFlying = action === 'flying';
  const isHopping = action === 'walking';
  const isChirping = action === 'chirping';

  return (
    <g>
      <defs>
        <radialGradient id="birdCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F29E91" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#F29E91" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Floating musical notes when chirping */}
      {isChirping && (
        <g className="pointer-events-none">
          <g className="animate-note-float" transform="translate(178, 72)">
            <path d="M0 16V4L10 1V13" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="-2.5" cy="16" r="3" fill="#E9A85B" stroke={INK} strokeWidth="1.5" />
            <circle cx="7.5" cy="13" r="3" fill="#B7CCB2" stroke={INK} strokeWidth="1.5" />
          </g>
          <g className="animate-note-float" style={{ animationDelay: '0.5s' }} transform="translate(198, 96)">
            <path d="M0 12V2L7 0" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="-2" cy="12" r="2.5" fill="#F29E91" stroke={INK} strokeWidth="1.4" />
          </g>
        </g>
      )}

      {!hideGroundShadow && (
        <ellipse cx="120" cy="212" rx="54" ry="9" fill="#BFA890" opacity="0.22" />
      )}

      <g
        className={
          isPetting
            ? 'animate-pet-juicy'
            : isHopping || isCheering
              ? 'animate-bird-hop'
              : isThinking
                ? 'animate-thinking-tilt'
                : 'animate-living-breathe'
        }
        style={{ transformOrigin: '120px 168px' }}
      >
        {/* Tiny light-brown feet (tucked cleanly when flying!) */}
        <g
          stroke="#A67E5E"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={isFlying ? 'translate(0, -10)' : undefined}
        >
          <path d="M102 184V201M102 201L94 205M102 201L102 206M102 201L109 205" />
          <path d="M138 184V201M138 201L131 205M138 201L138 206M138 201L146 205" />
        </g>

        {/* Wagging Sage Tail */}
        <g
          className={isPetting || isCheering || isFlying || isChirping ? 'animate-tail-wag-fast' : 'animate-tail-wag-soft'}
          style={{ transformOrigin: '165px 158px' }}
        >
          <path
            d="M168 152C186 144 202 150 202 160C202 169 186 173 166 168Z"
            fill="#B7CCB2"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M175 159L194 157" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </g>

        {/* Wings: Full soaring flap when flying or cheering! */}
        {isHugging ? (
          <g>
            <path d="M62 128C40 138 42 164 64 168C78 170 84 158 82 145" fill="#CAD9C5" stroke={INK} strokeWidth="2.7" strokeLinejoin="round" />
            <path d="M178 128C200 138 198 164 176 168C162 170 156 158 158 145" fill="#CAD9C5" stroke={INK} strokeWidth="2.7" strokeLinejoin="round" />
          </g>
        ) : isFlying || isCheering ? (
          <g>
            <path
              d="M68 126C36 102 28 76 48 72C64 70 78 92 78 118Z"
              fill="#CAD9C5"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinejoin="round"
              className="animate-wing-left"
              style={{ transformOrigin: '72px 124px' }}
            />
            <path
              d="M172 126C204 102 212 76 192 72C176 70 162 92 162 118Z"
              fill="#CAD9C5"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinejoin="round"
              className="animate-wing-right"
              style={{ transformOrigin: '168px 124px' }}
            />
          </g>
        ) : (
          <g>
            <path
              d="M66 122C45 128 42 154 57 166C68 173 79 162 78 144Z"
              fill="#CAD9C5"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinejoin="round"
              className={isChirping ? 'animate-wing-left' : 'animate-wing-idle-left'}
              style={{ transformOrigin: '72px 132px' }}
            />
            <path
              d="M174 122C195 128 198 154 183 166C172 173 161 162 162 144Z"
              fill="#CAD9C5"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinejoin="round"
              className={isChirping ? 'animate-wing-right' : 'animate-wing-idle-right'}
              style={{ transformOrigin: '168px 132px' }}
            />
          </g>
        )}

        {/* Plump Round Cream Body */}
        <g className={!isPetting && !isThinking && !isFlying ? 'animate-bird-bob' : ''} style={{ transformOrigin: '120px 140px' }}>
          <g className="animate-tuft-bounce" style={{ transformOrigin: '120px 70px' }}>
            <path d="M114 70C106 52 119 42 123 58C128 44 142 52 130 70Z" fill="#B7CCB2" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          </g>

          <ellipse cx="120" cy="132" rx="59" ry="58" fill="#FBF4E4" stroke={INK} strokeWidth="2.8" />
          <ellipse cx="120" cy="154" rx="40" ry="27" fill="#FFFDF8" opacity="0.72" />

          <path
            d="M68 106C76 82 96 74 120 74C144 74 164 82 172 106C160 98 148 96 138 101C128 93 112 93 102 101C92 96 80 98 68 106Z"
            fill="#B7CCB2"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          <LivingEyes
            emotion={emotion}
            happySquint={isChirping}
            leftX={96}
            rightX={144}
            y={121}
            radius={6.2}
            isThinking={isThinking}
          />

          <ellipse cx="79" cy="133" rx="13" ry="8" fill="url(#birdCheekBlush)" />
          <ellipse cx="161" cy="133" rx="13" ry="8" fill="url(#birdCheekBlush)" />

          {/* Golden Beak (opens joyfully when chirping!) */}
          <path
            d="M110 130C115 125 125 125 130 130L120 144Z"
            fill="#E9A85B"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {isCheering || isPetting || isChirping ? (
            <path d="M114 134L120 144L126 134Z" fill="#D98359" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          ) : (
            <path d="M113 132.5C117 134.5 123 134.5 127 132.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          )}

          <path d="M110 160C113 163 117 163 120 160" stroke="#D7C8B3" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M123 165C126 168 130 168 133 165" stroke="#D7C8B3" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      {isPetting && <HeadPatHandOverlay yOffset={18} />}
    </g>
  );
}

/* ============================================================================
   3. น้องแฮม (NONG HAM — Scurrying & Rapid-Munching Sunflower Seed Hamster)
   ============================================================================ */
function HamsterSvg({
  emotion,
  action,
  isThinking,
  hideGroundShadow,
}: {
  emotion: NongMekEmotion;
  action: CompanionAction;
  isThinking: boolean;
  hideGroundShadow: boolean;
}) {
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isPetting = emotion === 'petting';
  const isScurrying = action === 'walking';
  const isMunching = action === 'munching';

  return (
    <g>
      <defs>
        <radialGradient id="hamCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2A499" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#F2A499" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Playful crumb / munching motion marks when rapidly eating sunflower seed */}
      {isMunching && (
        <g className="pointer-events-none">
          <circle cx="88" cy="144" r="2.3" fill="#F7E9C4" stroke={INK} strokeWidth="1.1" className="animate-heart-rise" />
          <circle cx="152" cy="146" r="2" fill="#EBC9A2" stroke={INK} strokeWidth="1.1" className="animate-heart-rise" style={{ animationDelay: '0.35s' }} />
          <path d="M40 130L32 128M41 138L33 141" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" className="animate-twinkle" />
          <path d="M200 130L208 128M199 138L207 141" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" className="animate-twinkle" />
        </g>
      )}

      {!hideGroundShadow && (
        <ellipse cx="120" cy="212" rx="60" ry="9.5" fill="#BFA890" opacity="0.22" />
      )}

      <g
        className={
          isPetting
            ? 'animate-pet-juicy'
            : isScurrying
              ? 'animate-hamster-scurry'
              : isThinking
                ? 'animate-thinking-tilt'
                : 'animate-living-breathe'
        }
        style={{ transformOrigin: '120px 168px' }}
      >
        <g
          className={!isPetting && !isThinking && !isScurrying ? 'animate-living-sway' : ''}
          style={{ transformOrigin: '120px 185px' }}
        >
          {/* Round Ears with rapid wiggle when munching or petted */}
          <g
            className={isPetting || isMunching ? 'animate-ear-wiggle-happy' : 'animate-ear-twitch-left'}
            style={{ transformOrigin: '76px 86px' }}
          >
            <circle cx="72" cy="78" r="18" fill="#EBC9A2" stroke={INK} strokeWidth="2.8" />
            <circle cx="72" cy="79" r="9.5" fill="#F1C1B3" />
          </g>

          <g
            className={isPetting || isMunching ? 'animate-ear-wiggle-happy' : 'animate-ear-twitch-right'}
            style={{ transformOrigin: '164px 86px' }}
          >
            <circle cx="168" cy="78" r="18" fill="#EBC9A2" stroke={INK} strokeWidth="2.8" />
            <circle cx="168" cy="79" r="9.5" fill="#F1C1B3" />
          </g>

          {/* Plump Round Warm-Tan Body */}
          <path
            d="M52 142C52 96 80 68 120 68C160 68 188 96 188 142C188 182 162 204 120 204C78 204 52 182 52 142Z"
            fill="#EBC9A2"
            stroke={INK}
            strokeWidth="2.8"
          />

          <path d="M112 72C116 80 124 80 128 72" stroke="#FFF9EE" strokeWidth="6" strokeLinecap="round" opacity="0.7" />

          {/* Cream Belly & Puffed Cheeks (rapid puffing when munching!) */}
          <g
            className={isMunching ? 'animate-rapid-munch' : 'animate-cheek-munch'}
            style={{ transformOrigin: '120px 150px' }}
          >
            <ellipse cx="120" cy="164" rx="46" ry="36" fill="#FFF9EE" />
            <ellipse cx="80" cy="138" rx={isMunching ? 24.5 : 22} ry={isMunching ? 19.5 : 18} fill="#FFF9EE" />
            <ellipse cx="160" cy="138" rx={isMunching ? 24.5 : 22} ry={isMunching ? 19.5 : 18} fill="#FFF9EE" />
          </g>

          <LivingEyes
            emotion={emotion}
            happySquint={isMunching}
            leftX={94}
            rightX={146}
            y={114}
            radius={6.4}
            isThinking={isThinking}
          />

          <ellipse cx="75" cy="134" rx="14" ry="9" fill="url(#hamCheekBlush)" />
          <ellipse cx="165" cy="134" rx="14" ry="9" fill="url(#hamCheekBlush)" />

          {/* Animated Nose & Whiskers */}
          <g
            className={isMunching ? 'animate-rapid-munch' : 'animate-nose-sniff'}
            style={{ transformOrigin: '120px 128px' }}
          >
            <path d="M58 128L44 125M59 136L45 139" stroke={INK} strokeWidth="2.1" strokeLinecap="round" opacity="0.75" />
            <path d="M182 128L196 125M181 136L195 139" stroke={INK} strokeWidth="2.1" strokeLinecap="round" opacity="0.75" />
            <ellipse cx="120" cy="126" rx="5.2" ry="3.8" fill="#E3978F" stroke={INK} strokeWidth="1.8" />
            {emotion === 'empathy' ? (
              <path d="M114 137C117.5 134.5 122.5 134.5 126 137" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            ) : (
              <path d="M111 134C113.5 138.5 118 138.5 120 134.5C122 138.5 126.5 138.5 129 134" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>

          {/* Tiny Feet (scurry step alternately while walking) */}
          <ellipse
            cx="94"
            cy="201"
            rx="11"
            ry="6.5"
            fill="#F1C1B3"
            stroke={INK}
            strokeWidth="2.3"
            className={isScurrying ? 'animate-paw-step-a' : ''}
          />
          <ellipse
            cx="146"
            cy="201"
            rx="11"
            ry="6.5"
            fill="#F1C1B3"
            stroke={INK}
            strokeWidth="2.3"
            className={isScurrying ? 'animate-paw-step-b' : ''}
          />

          {/* Paws + Striped Sunflower Seed (raised right to mouth when munching!) */}
          {isHugging ? (
            <g>
              <path d="M58 148C42 154 44 172 62 174C74 176 82 166 80 156" fill="#EBC9A2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M182 148C198 154 196 172 178 174C166 176 158 166 160 156" fill="#EBC9A2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          ) : isCheering ? (
            <g>
              <path d="M62 144C45 128 46 108 60 105C70 103 76 116 74 130" fill="#EBC9A2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M178 144C195 128 194 108 180 105C170 103 164 116 166 130" fill="#EBC9A2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            </g>
          ) : (
            <g
              transform={isMunching ? 'translate(0, -14)' : undefined}
              className={isMunching ? 'animate-rapid-munch' : ''}
              style={{ transformOrigin: '120px 160px', transition: 'transform 260ms ease-out' }}
            >
              <g transform="translate(120, 169) rotate(-8)">
                <path d="M0 -18C9 -12 12 4 8 13C4 18 -4 18 -8 13C-12 4 -9 -12 0 -18Z" fill="#66574C" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M-4 -10C-6 -2 -5 6 -3 12" stroke="#FAF5EA" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M0 -12V13" stroke="#FAF5EA" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M4 -10C6 -2 5 6 3 12" stroke="#FAF5EA" strokeWidth="2.3" strokeLinecap="round" />
              </g>
              <ellipse cx="101" cy="168" rx="11" ry="8.5" transform="rotate(-18 101 168)" fill="#F3D6B6" stroke={INK} strokeWidth="2.5" />
              <ellipse cx="139" cy="168" rx="11" ry="8.5" transform="rotate(18 139 168)" fill="#F3D6B6" stroke={INK} strokeWidth="2.5" />
            </g>
          )}
        </g>
      </g>

      {isPetting && <HeadPatHandOverlay yOffset={10} />}
    </g>
  );
}

/* ============================================================================
   4. น้องหมา (NONG MA — Walking, Head-Tilting & Barking Puppy with Sound Waves)
   ============================================================================ */
function DogSvg({
  emotion,
  action,
  isThinking,
  hideGroundShadow,
}: {
  emotion: NongMekEmotion;
  action: CompanionAction;
  isThinking: boolean;
  hideGroundShadow: boolean;
}) {
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isPetting = emotion === 'petting';
  const isWalking = action === 'walking';
  const isBarking = action === 'barking';
  const showHappyTongue = isPetting || isCheering || isHugging || emotion === 'greeting' || isWalking;

  return (
    <g>
      <defs>
        <radialGradient id="dogCheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F2A396" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#F2A396" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* SVG Sound Wave Arcs bursting outward when barking! */}
      {isBarking && (
        <g className="animate-sound-wave pointer-events-none" transform="translate(184, 96)">
          <path d="M2 10C9 14 9 24 2 28" stroke="#D88A6B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12 4C22 11 22 27 12 34" stroke="#D88A6B" strokeWidth="2.5" strokeLinecap="round" opacity="0.82" />
          <path d="M22 -1C34 9 34 29 22 39" stroke="#7E9C82" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {!hideGroundShadow && (
        <ellipse cx="120" cy="214" rx="62" ry="9.5" fill="#BFA890" opacity="0.22" />
      )}

      <g
        className={
          isPetting
            ? 'animate-pet-juicy'
            : isBarking
              ? 'animate-bark-pulse'
              : isWalking
                ? 'animate-walk-bob'
                : isThinking
                  ? 'animate-thinking-tilt'
                  : 'animate-living-breathe'
        }
        style={{ transformOrigin: '120px 175px' }}
      >
        {/* Continuous Wagging Tail */}
        <g
          className={isPetting || isCheering || isHugging || isWalking || isBarking ? 'animate-tail-wag-fast' : 'animate-tail-wag-soft'}
          style={{ transformOrigin: '164px 174px' }}
        >
          <path
            d="M162 174C184 166 198 148 193 136C188 126 174 134 168 150C165 158 160 166 156 170Z"
            fill="#C99B72"
            stroke={INK}
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
          <circle cx="190" cy="138" r="4.5" fill="#F9ECDA" />
        </g>

        {/* Seated / Stepping Cream Puppy Lower Body */}
        <path
          d="M78 156C74 176 76 202 92 204H148C164 202 166 176 162 156Z"
          fill="#F9ECDA"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Hind paws step alternately while walking */}
        <ellipse cx="83" cy="199" rx="14" ry="8.5" fill="#F9ECDA" stroke={INK} strokeWidth="2.6" className={isWalking ? 'animate-paw-step-b' : ''} />
        <ellipse cx="157" cy="199" rx="14" ry="8.5" fill="#F9ECDA" stroke={INK} strokeWidth="2.6" className={isWalking ? 'animate-paw-step-a' : ''} />

        {/* Front Paws */}
        {isHugging ? (
          <g>
            <path d="M74 164C52 162 46 178 60 186C70 191 82 184 84 176" fill="#F9ECDA" stroke={INK} strokeWidth="2.7" strokeLinecap="round" />
            <path d="M166 164C188 162 194 178 180 186C170 191 158 184 156 176" fill="#F9ECDA" stroke={INK} strokeWidth="2.7" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <g className={isWalking ? 'animate-paw-step-a' : ''}>
              <ellipse cx="104" cy="201" rx="12" ry="8" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
              <path d="M101 200V205M107 200V205" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
            </g>
            <g className={isWalking ? 'animate-paw-step-b' : ''}>
              <ellipse cx="136" cy="201" rx="12" ry="8" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
              <path d="M133 200V205M139 200V205" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
            </g>
          </g>
        )}

        {/* Sage-Green Scarf */}
        <g className="animate-scarf-flutter" style={{ transformOrigin: '142px 158px' }}>
          <path d="M136 154C144 164 148 176 144 186C141 190 132 189 130 184C128 176 127 164 127 155Z" fill="#7E9C82" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M131 174L144 172" stroke="#DFE9DA" strokeWidth="2.8" strokeLinecap="round" />
        </g>
        <path d="M82 146C96 158 144 158 158 146C161 154 158 162 150 165C134 171 106 171 90 165C82 162 79 154 82 146Z" fill="#7E9C82" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M98 156L96 165M118 158L117 168M138 156L137 166" stroke="#DFE9DA" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />

        {/* Head Assembly */}
        <g
          className={!isPetting && !isThinking && !isBarking ? 'animate-living-sway' : ''}
          style={{ transformOrigin: '120px 144px' }}
        >
          <g
            className={isPetting || isBarking ? 'animate-ear-wiggle-happy' : 'animate-floppy-ear-left'}
            style={{ transformOrigin: '72px 86px' }}
          >
            <path d="M74 74C52 78 44 106 50 132C54 146 70 144 76 130C80 116 80 94 78 78Z" fill="#C99B72" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
          <g
            className={isPetting || isBarking ? 'animate-ear-wiggle-happy' : 'animate-floppy-ear-right'}
            style={{ transformOrigin: '168px 86px' }}
          >
            <path d="M166 74C188 78 196 106 190 132C186 146 170 144 164 130C160 116 160 94 162 78Z" fill="#C99B72" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          </g>

          <ellipse cx="120" cy="104" rx="53" ry="46" fill="#F9ECDA" stroke={INK} strokeWidth="2.8" />
          <ellipse cx="96" cy="99" rx="19" ry="17" transform="rotate(-12 96 99)" fill="#E6C5A1" />
          <ellipse cx="120" cy="118" rx="22" ry="15" fill="#FFFDF8" opacity="0.88" />

          <LivingEyes emotion={emotion} leftX={97} rightX={143} y={99} radius={6} isThinking={isThinking} />

          <ellipse cx="81" cy="114" rx="12" ry="7.5" fill="url(#dogCheekBlush)" />
          <ellipse cx="159" cy="114" rx="12" ry="7.5" fill="url(#dogCheekBlush)" />

          <ellipse cx="120" cy="111" rx="7.5" ry="5.5" fill="#4E3B31" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="117.5" cy="109.5" rx="2.2" ry="1.2" fill="#FFFFFF" opacity="0.55" />

          {/* Open barking mouth OR happy tongue / gentle puppy smile */}
          {isBarking ? (
            <g>
              <ellipse cx="120" cy="126" rx="9" ry="8.5" fill="#8C4842" stroke={INK} strokeWidth="2.4" />
              <ellipse cx="120" cy="130" rx="5.5" ry="3.8" fill="#F19B97" />
            </g>
          ) : (
            <>
              {showHappyTongue && (
                <path
                  d="M114.5 123C114.5 133.5 125.5 133.5 125.5 123Z"
                  fill="#F19B97"
                  stroke={INK}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  className="animate-tongue-pant"
                  style={{ transformOrigin: '120px 123px' }}
                />
              )}
              {emotion === 'empathy' ? (
                <path d="M112 124C116 121.5 124 121.5 128 124" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <path d="M120 116.5V121.5M109 121.5C112 126.5 117.5 126.5 120 121.5C122.5 126.5 128 126.5 131 121.5" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </>
          )}
        </g>
      </g>

      {isPetting && <HeadPatHandOverlay yOffset={8} />}
    </g>
  );
}

/* ============================================================================
   MAIN COMPANION SVG RENDERER
   ============================================================================ */
export function CompanionMascot({
  characterId,
  emotion,
  action = 'idle',
  facing = 'right',
  size = 'md',
  breathPhase = 'idle',
  isThinking = false,
  interactive = false,
  hideGroundShadow = false,
  onPet,
  petReply,
  characterName = 'เพื่อนรับฟัง',
  compactPetBubble = false,
  className = '',
}: CompanionMascotProps) {
  const breathScale =
    breathPhase === 'inhale'
      ? 'scale-108'
      : breathPhase === 'hold'
        ? 'scale-108'
        : breathPhase === 'exhale'
          ? 'scale-94'
          : 'scale-100';

  const showFloatingHearts =
    emotion === 'hugging' ||
    emotion === 'petting' ||
    (characterId === 'cloud' && action === 'sipping');
  const showFloatingSparkles =
    emotion === 'cheering' ||
    emotion === 'greeting' ||
    (characterId === 'cloud' && (action === 'walking' || action === 'flying'));

  const svgContent = (
    <div className="relative h-full w-full">
      {/* Dedicated facing flip layer — only flips the character body, never hearts/sparkles or text */}
      <div
        className="h-full w-full"
        style={{
          transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <svg
          viewBox="0 0 240 230"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full drop-shadow-[0_6px_12px_rgba(30,26,22,0.14)]"
          aria-hidden="true"
        >
          {characterId === 'bird' ? (
            <BirdSvg emotion={emotion} action={action} isThinking={isThinking} hideGroundShadow={hideGroundShadow} />
          ) : characterId === 'hamster' ? (
            <HamsterSvg emotion={emotion} action={action} isThinking={isThinking} hideGroundShadow={hideGroundShadow} />
          ) : characterId === 'dog' ? (
            <DogSvg emotion={emotion} action={action} isThinking={isThinking} hideGroundShadow={hideGroundShadow} />
          ) : (
            <CloudSvg emotion={emotion} action={action} isThinking={isThinking} hideGroundShadow={hideGroundShadow} />
          )}
        </svg>
      </div>

      {/* Upright floating hearts & sparkles overlay — strictly outside the scaleX facing layer */}
      {(showFloatingHearts || showFloatingSparkles) && (
        <svg
          viewBox="0 0 240 230"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <StorybookFloatingAccents
            showHearts={showFloatingHearts}
            showSparkles={showFloatingSparkles}
          />
        </svg>
      )}
    </div>
  );

  if (interactive && onPet) {
    return (
      <div className={`relative inline-flex flex-col items-center ${className}`}>
        {petReply && !compactPetBubble && (
          <div
            role="status"
            aria-live="polite"
            className="sanctuary-elevated animate-fade-up pointer-events-none absolute -top-6 z-20 max-w-[230px] rounded-2xl px-3.5 py-2 text-center text-xs font-medium text-[var(--ink-primary)] shadow-md"
          >
            {petReply}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPet();
          }}
          aria-label={`แตะเพื่อลูบหัว${characterName}`}
          className={`group relative flex cursor-pointer items-center justify-center rounded-full transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${SIZE_CLASSES[size]} ${breathScale}`}
        >
          {svgContent}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center transition-transform duration-[4000ms] ease-in-out ${SIZE_CLASSES[size]} ${breathScale} ${className}`}
      role="img"
      aria-label={`${characterName}ในท่าทาง${emotion}`}
    >
      {svgContent}
    </div>
  );
}
