import type { BreathPhase, CharacterId, NongMekEmotion } from '../types';

interface CompanionMascotProps {
  characterId: CharacterId;
  emotion: NongMekEmotion;
  size?: 'sm' | 'md' | 'lg';
  breathPhase?: BreathPhase;
  interactive?: boolean;
  onPet?: () => void;
  petReply?: string | null;
  characterName?: string;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-28 h-28',
  md: 'w-44 h-44 sm:w-52 sm:h-52',
  lg: 'w-52 h-52 sm:w-60 sm:h-60',
};

function SharedHeartsAndSparkles({ showHearts, showSparkles }: { showHearts: boolean; showSparkles: boolean }) {
  return (
    <g className="pointer-events-none">
      {showHearts && (
        <>
          <path
            d="M46 76C46 71 39 68 36 73C33 68 26 71 26 76C26 82 36 88 36 88C36 88 46 82 46 76Z"
            fill="#F29F94"
            className="animate-heart-rise"
            style={{ animationDelay: '0s' }}
          />
          <path
            d="M210 66C210 62 204.5 59.5 202 63.5C199.5 59.5 194 62 194 66C194 71 202 76 202 76C202 76 210 71 210 66Z"
            fill="#B9A5E8"
            className="animate-heart-rise"
            style={{ animationDelay: '0.85s' }}
          />
          <path
            d="M180 42C180 38.5 175 36.5 173 40C171 36.5 166 38.5 166 42C166 46.5 173 50.5 173 50.5C173 50.5 180 46.5 180 42Z"
            fill="#F6BCA4"
            className="animate-heart-rise"
            style={{ animationDelay: '0.4s' }}
          />
        </>
      )}
      {showSparkles && (
        <>
          <path
            d="M44 52L47 59L54 62L47 65L44 72L41 65L34 62L41 59L44 52Z"
            fill="#F6C978"
            className="animate-twinkle"
          />
          <path
            d="M200 50L202.5 56L208.5 58.5L202.5 61L200 67L197.5 61L191.5 58.5L197.5 56L200 50Z"
            fill="#F2A98C"
            className="animate-twinkle"
            style={{ animationDelay: '0.55s' }}
          />
          <circle
            cx="76"
            cy="36"
            r="3.4"
            fill="#C5B4E8"
            className="animate-twinkle"
            style={{ animationDelay: '0.95s' }}
          />
        </>
      )}
    </g>
  );
}

/* Custom SVG Hand Gently Patting the Top of the Companion's Head */
function HeadPatHandOverlay({ yOffset = 0 }: { yOffset?: number }) {
  return (
    <g
      className="animate-pat-hand pointer-events-none"
      transform={`translate(0, ${yOffset})`}
    >
      {/* Soft curved wrist & palm patting gently from top-right */}
      <path
        d="M158 22C149 26 141 31 131 35C122 38 111 39 102 38C96 37.5 92 41 93 45.5C94 49.5 99 51.5 106 51.5C113 51.5 121 51.2 128 50.5C137 49.5 147 47 156 43L172 36C177 33.8 179 27.5 176 23C173 18.5 164 19 158 22Z"
        fill="#FDE3CF"
        stroke="#D8A78D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Delicate rounded fingers curving gently over head */}
      <path
        d="M106 39C102 42 101 47 104 50.5"
        stroke="#D8A78D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M116 39.5C113 43 113 47.5 115.5 50.5"
        stroke="#D8A78D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M126 38.5C124 42.5 124 46.8 126.5 49.5"
        stroke="#D8A78D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Gentle motion arcs showing soft patting */}
      <path
        d="M90 28C96 22 106 20 115 21"
        stroke="#E9A88E"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M138 14C144 12 150 12 156 14"
        stroke="#C5B4E8"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>
  );
}

/* Shared Eyes Renderer for consistent expressive charm across all 4 companions */
function CompanionEyes({
  emotion,
  isBreathingMode,
  leftX,
  rightX,
  y,
}: {
  emotion: NongMekEmotion;
  isBreathingMode: boolean;
  leftX: number;
  rightX: number;
  y: number;
}) {
  if (isBreathingMode || emotion === 'hugging' || emotion === 'petting') {
    return (
      <g stroke="#4A393A" strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d={`M${leftX - 7} ${y + 1}C${leftX - 3.5} ${y - 6} ${leftX + 3.5} ${y - 6} ${leftX + 7} ${y + 1}`} />
        <path d={`M${rightX - 7} ${y + 1}C${rightX - 3.5} ${y - 6} ${rightX + 3.5} ${y - 6} ${rightX + 7} ${y + 1}`} />
      </g>
    );
  }

  if (emotion === 'cheering') {
    return (
      <g stroke="#4A393A" strokeWidth="3.6" strokeLinecap="round" fill="none">
        <path d={`M${leftX - 8} ${y + 2}C${leftX - 4} ${y - 6.5} ${leftX + 4} ${y - 6.5} ${leftX + 8} ${y + 2}`} />
        <path d={`M${rightX - 8} ${y + 2}C${rightX - 4} ${y - 6.5} ${rightX + 4} ${y - 6.5} ${rightX + 8} ${y + 2}`} />
      </g>
    );
  }

  if (emotion === 'empathy') {
    return (
      <g>
        <path
          d={`M${leftX - 9} ${y - 12}C${leftX - 5} ${y - 10} ${leftX} ${y - 11} ${leftX + 4} ${y - 15}`}
          stroke="#7B6163"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${rightX + 9} ${y - 12}C${rightX + 5} ${y - 10} ${rightX} ${y - 11} ${rightX - 4} ${y - 15}`}
          stroke="#7B6163"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={leftX} cy={y} r="6" fill="#4A393A" />
        <circle cx={rightX} cy={y} r="6" fill="#4A393A" />
        <circle cx={leftX - 2} cy={y - 2.3} r="2.1" fill="#FFFFFF" />
        <circle cx={rightX - 2} cy={y - 2.3} r="2.1" fill="#FFFFFF" />
        <circle cx={leftX + 2} cy={y + 2.2} r="1.1" fill="#FFFFFF" opacity="0.85" />
        <circle cx={rightX + 2} cy={y + 2.2} r="1.1" fill="#FFFFFF" opacity="0.85" />
      </g>
    );
  }

  if (emotion === 'listening') {
    return (
      <g>
        <path
          d={`M${leftX - 8} ${y - 13}C${leftX - 3} ${y - 16} ${leftX + 3} ${y - 16} ${leftX + 7} ${y - 13}`}
          stroke="#7B6163"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${rightX - 7} ${y - 13}C${rightX - 3} ${y - 16} ${rightX + 3} ${y - 16} ${rightX + 8} ${y - 13}`}
          stroke="#7B6163"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={leftX} cy={y} r="6.6" fill="#4A393A" />
        <circle cx={rightX} cy={y} r="6.6" fill="#4A393A" />
        <circle cx={leftX - 2.2} cy={y - 2.5} r="2.4" fill="#FFFFFF" />
        <circle cx={rightX - 2.2} cy={y - 2.5} r="2.4" fill="#FFFFFF" />
        <circle cx={leftX + 2} cy={y + 2} r="1.1" fill="#FFFFFF" opacity="0.85" />
        <circle cx={rightX + 2} cy={y + 2} r="1.1" fill="#FFFFFF" opacity="0.85" />
      </g>
    );
  }

  // Greeting
  return (
    <g>
      <circle cx={leftX} cy={y} r="6" fill="#4A393A" />
      <circle cx={rightX} cy={y} r="6" fill="#4A393A" />
      <circle cx={leftX - 2.1} cy={y - 2.2} r="2.2" fill="#FFFFFF" />
      <circle cx={rightX - 2.1} cy={y - 2.2} r="2.2" fill="#FFFFFF" />
    </g>
  );
}

/* ============================================================================
   1. น้องเมฆ (Cloud Companion)
   ============================================================================ */
function CloudCharacterSvg({
  emotion,
  breathPhase,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening';
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';
  const showCocoa = isGreeting || isListening;

  return (
    <>
      <g
        className={isPetting ? 'animate-cloud-puff' : 'transition-transform duration-500 ease-out'}
        style={
          !isPetting
            ? {
                transformOrigin: '120px 135px',
                transform: isListening ? 'rotate(-5deg)' : isCheering ? 'translateY(-4px)' : 'none',
              }
            : undefined
        }
      >
        {isGreeting && (
          <g className="animate-wave-hand">
            <ellipse
              cx="50"
              cy="128"
              rx="19"
              ry="13"
              transform="rotate(-32 50 128)"
              fill="url(#cloudGrad)"
              stroke="#EAD8E6"
              strokeWidth="1.5"
            />
          </g>
        )}

        {isCheering && (
          <g>
            <ellipse cx="52" cy="112" rx="18" ry="12" transform="rotate(-48 52 112)" fill="url(#cloudGrad)" stroke="#EAD8E6" strokeWidth="1.5" />
            <ellipse cx="188" cy="112" rx="18" ry="12" transform="rotate(48 188 112)" fill="url(#cloudGrad)" stroke="#EAD8E6" strokeWidth="1.5" />
          </g>
        )}

        {/* Fluffy Cloud Body */}
        <g filter="url(#companionShadow)">
          <circle cx="80" cy="108" r="36" fill="url(#cloudGrad)" />
          <circle cx="160" cy="108" r="36" fill="url(#cloudGrad)" />
          <circle cx="120" cy="84" r="44" fill="url(#cloudGrad)" />
          <circle cx="68" cy="144" r="34" fill="url(#cloudGrad)" />
          <circle cx="172" cy="144" r="34" fill="url(#cloudGrad)" />
          <ellipse cx="120" cy="146" rx="58" ry="44" fill="url(#cloudGrad)" />
          <ellipse cx="108" cy="64" rx="20" ry="10" fill="#FFFFFF" opacity="0.85" />
        </g>

        {/* Knitted Warm Scarf */}
        <g>
          <path d="M144 166C149 178 153 192 150 202C146 205 137 204 134 199C135 188 134 176 131 167Z" fill="url(#scarfGrad)" />
          <path d="M135 189L150 187" stroke="#FDE8DC" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          <path d="M135 196L149 194" stroke="#FDE8DC" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          <path d="M72 158C96 172 144 172 168 158C171 164 170 173 163 177C139 188 101 188 77 177C70 173 69 164 72 158Z" fill="url(#scarfGrad)" />
          <path d="M92 167L91 178" stroke="#C96F55" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          <path d="M110 171L110 182" stroke="#C96F55" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          <path d="M130 171L130 182" stroke="#C96F55" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
          <path d="M148 167L149 178" stroke="#C96F55" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
        </g>

        {/* Face */}
        <g>
          <ellipse
            cx="84"
            cy="132"
            rx={isHugging || isPetting ? '12.5' : '10'}
            ry="6.5"
            fill="#F59B95"
            opacity={isHugging || isCheering || isPetting ? '0.72' : '0.48'}
          />
          <ellipse
            cx="156"
            cy="132"
            rx={isHugging || isPetting ? '12.5' : '10'}
            ry="6.5"
            fill="#F59B95"
            opacity={isHugging || isCheering || isPetting ? '0.72' : '0.48'}
          />

          <CompanionEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={95} rightX={145} y={118} />

          {/* Mouth */}
          {isBreathingMode ? (
            breathPhase === 'exhale' ? (
              <circle cx="120" cy="133" r="4" fill="#6B5152" opacity="0.75" />
            ) : (
              <path d="M113 132C116 135 124 135 127 132" stroke="#4A393A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            )
          ) : isCheering ? (
            <path d="M108 128C110 140 130 140 132 128Z" fill="#E2877E" stroke="#4A393A" strokeWidth="2.6" strokeLinejoin="round" />
          ) : isEmpathy ? (
            <path d="M112 134C116 131 124 131 128 134" stroke="#4A393A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          ) : isListening ? (
            <path d="M114 132C117 135.5 123 135.5 126 132" stroke="#4A393A" strokeWidth="2.7" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M109 129C113 136 127 136 131 129" stroke="#4A393A" strokeWidth="3" strokeLinecap="round" fill="none" />
          )}
        </g>

        {/* Hugging Arms */}
        {isHugging && (
          <g>
            <path d="M54 132C38 144 46 168 74 166C84 165 89 156 83 149C75 141 64 137 54 132Z" fill="url(#cloudGrad)" stroke="#E8D6E3" strokeWidth="1.5" />
            <path d="M186 132C202 144 194 168 166 166C156 165 151 156 157 149C165 141 176 137 186 132Z" fill="url(#cloudGrad)" stroke="#E8D6E3" strokeWidth="1.5" />
          </g>
        )}

        {/* Empathy folded hands */}
        {isEmpathy && (
          <g>
            <ellipse cx="105" cy="156" rx="13" ry="9" transform="rotate(14 105 156)" fill="url(#cloudGrad)" stroke="#E8D6E3" strokeWidth="1.4" />
            <ellipse cx="135" cy="156" rx="13" ry="9" transform="rotate(-14 135 156)" fill="url(#cloudGrad)" stroke="#E8D6E3" strokeWidth="1.4" />
          </g>
        )}

        {/* Cocoa Mug */}
        {showCocoa && (
          <g transform="translate(152, 138)">
            <path d="M12 -4C10 -10 15 -14 13 -20" stroke="#E9B59E" strokeWidth="2.2" strokeLinecap="round" fill="none" className="animate-steam-rise" />
            <path d="M21 -2C19 -8 24 -12 22 -18" stroke="#CBBBE8" strokeWidth="2" strokeLinecap="round" fill="none" className="animate-steam-rise" style={{ animationDelay: '0.9s' }} />
            <path d="M29 10C36 10 36 22 29 22" stroke="#9C89C9" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <rect x="4" y="4" width="26" height="26" rx="7" fill="url(#mugGrad)" />
            <ellipse cx="17" cy="6" rx="11" ry="3.2" fill="#7C5646" />
            <path d="M20.5 16.5C20.5 14.8 18 14 17 15.6C16 14 13.5 14.8 13.5 16.5C13.5 18.6 17 20.6 17 20.6C17 20.6 20.5 18.6 20.5 16.5Z" fill="#FCE7D8" />
            <ellipse cx="7" cy="18" rx="8" ry="6" fill="#FFFAF5" stroke="#EAD8E6" strokeWidth="1.2" />
          </g>
        )}
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={4} />}
    </>
  );
}

/* ============================================================================
   2. น้องนก (Plump Cozy Little Bird Companion)
   ============================================================================ */
function BirdCharacterSvg({
  emotion,
  breathPhase,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening';
  const isGreeting = emotion === 'greeting';

  return (
    <>
      <g
        className={isPetting ? 'animate-pet-squish' : 'transition-transform duration-500 ease-out'}
        style={
          !isPetting
            ? {
                transformOrigin: '120px 145px',
                transform: isListening ? 'rotate(-6deg)' : isCheering ? 'translateY(-6px)' : 'none',
              }
            : undefined
        }
      >
        {/* Little Bird Feet */}
        <g stroke="#DF9660" strokeWidth="3.4" strokeLinecap="round">
          <path d="M102 192V204M102 204L95 208M102 204L109 208" />
          <path d="M138 192V204M138 204L131 208M138 204L145 208" />
        </g>

        {/* Left Wing */}
        <g className={isPetting || isCheering ? 'animate-wing-left' : isGreeting ? 'animate-wave-hand' : ''}>
          <path
            d={
              isHugging
                ? 'M56 124C34 138 40 172 78 168C86 167 88 154 78 144C69 135 63 128 56 124Z'
                : 'M62 122C42 134 40 162 56 172C68 179 80 168 82 152C83 137 74 124 62 122Z'
            }
            fill="url(#birdWingGrad)"
            stroke="#E4B89B"
            strokeWidth="1.5"
          />
        </g>

        {/* Right Wing */}
        <g className={isPetting || isCheering ? 'animate-wing-right' : ''}>
          <path
            d={
              isHugging
                ? 'M184 124C206 138 200 172 162 168C154 167 152 154 162 144C171 135 177 128 184 124Z'
                : 'M178 122C198 134 200 162 184 172C172 179 160 168 158 152C157 137 166 124 178 122Z'
            }
            fill="url(#birdWingGrad)"
            stroke="#E4B89B"
            strokeWidth="1.5"
          />
        </g>

        {/* Plump Fluffy Bird Body */}
        <g filter="url(#companionShadow)">
          {/* Cute tuft feathers on head */}
          <path d="M114 70C109 53 122 50 122 68" fill="#F8D2BC" stroke="#E4B89B" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M123 69C126 55 136 58 130 71" fill="#FBE5D4" stroke="#E4B89B" strokeWidth="1.5" strokeLinejoin="round" />

          {/* Round chubby oval body */}
          <ellipse cx="120" cy="134" rx="60" ry="62" fill="url(#birdBodyGrad)" />
          {/* Soft cream belly patch */}
          <ellipse cx="120" cy="154" rx="43" ry="38" fill="#FFFDF9" opacity="0.9" />
        </g>

        {/* Cozy Mini Lavender Ribbon Scarf */}
        <path
          d="M78 164C102 177 138 177 162 164C164 170 162 176 156 179C135 189 105 189 84 179C78 176 76 170 78 164Z"
          fill="#C2B1E8"
        />
        <circle cx="144" cy="175" r="5" fill="#A995D9" />

        {/* Face */}
        <g>
          {/* Rosy Cheeks */}
          <ellipse
            cx="82"
            cy="128"
            rx={isPetting || isHugging ? '12.5' : '10'}
            ry="6.8"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.75' : '0.52'}
          />
          <ellipse
            cx="158"
            cy="128"
            rx={isPetting || isHugging ? '12.5' : '10'}
            ry="6.8"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.75' : '0.52'}
          />

          <CompanionEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={95} rightX={145} y={115} />

          {/* Cute Warm Beak */}
          {isCheering || isPetting ? (
            <g>
              <path d="M111 124L120 135L129 124C124 120 116 120 111 124Z" fill="#F0A565" stroke="#C97C42" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M114 126L120 132L126 126Z" fill="#E28479" />
            </g>
          ) : (
            <path d="M112 124L120 134L128 124C124 120.5 116 120.5 112 124Z" fill="#F0A565" stroke="#C97C42" strokeWidth="1.6" strokeLinejoin="round" />
          )}
        </g>
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={12} />}
    </>
  );
}

/* ============================================================================
   3. น้องแฮม (Chubby Cheek Hamster Companion)
   ============================================================================ */
function HamsterCharacterSvg({
  emotion,
  breathPhase,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening';
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';

  return (
    <>
      <g
        className={isPetting ? 'animate-pet-squish' : 'transition-transform duration-500 ease-out'}
        style={
          !isPetting
            ? {
                transformOrigin: '120px 145px',
                transform: isListening ? 'rotate(-5deg)' : isCheering ? 'translateY(-4px)' : 'none',
              }
            : undefined
        }
      >
        {/* Tiny Round Ears (Wiggle happily on petting!) */}
        <g className={isPetting ? 'animate-ear-wiggle' : ''}>
          <circle cx="76" cy="82" r="19" fill="#EFC69C" stroke="#D4A377" strokeWidth="1.6" />
          <circle cx="76" cy="82" r="10.5" fill="#F8D2CC" />
        </g>
        <g className={isPetting ? 'animate-ear-wiggle' : ''} style={isPetting ? { animationDelay: '0.12s' } : undefined}>
          <circle cx="164" cy="82" r="19" fill="#EFC69C" stroke="#D4A377" strokeWidth="1.6" />
          <circle cx="164" cy="82" r="10.5" fill="#F8D2CC" />
        </g>

        {/* Chubby Hamster Body + Puffy Cheeks */}
        <g filter="url(#companionShadow)">
          <ellipse cx="120" cy="142" rx="64" ry="58" fill="url(#hamsterBodyGrad)" />
          {/* Extra-puffy hamster cheeks */}
          <ellipse
            cx="72"
            cy="134"
            rx="22"
            ry="19"
            fill="#FBE8CE"
            className={isPetting ? 'animate-cheek-pulse' : ''}
          />
          <ellipse
            cx="168"
            cy="134"
            rx="22"
            ry="19"
            fill="#FBE8CE"
            className={isPetting ? 'animate-cheek-pulse' : ''}
          />
          {/* Soft cream belly & face muzzle */}
          <ellipse cx="120" cy="156" rx="46" ry="40" fill="#FFFBF4" />
          {/* Subtle cute forehead stripe */}
          <path d="M116 84C118 92 122 92 124 84" stroke="#DDA97E" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        </g>

        {/* Little Hamster Feet */}
        <ellipse cx="94" cy="197" rx="13" ry="7.5" fill="#F6D5C8" />
        <ellipse cx="146" cy="197" rx="13" ry="7.5" fill="#F6D5C8" />

        {/* Face */}
        <g>
          {/* Rosy Puffy Cheek Blush */}
          <ellipse
            cx="76"
            cy="133"
            rx={isPetting || isHugging ? '13.5' : '11'}
            ry="7.5"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.72' : '0.48'}
          />
          <ellipse
            cx="164"
            cy="133"
            rx={isPetting || isHugging ? '13.5' : '11'}
            ry="7.5"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.72' : '0.48'}
          />

          <CompanionEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={94} rightX={146} y={118} />

          {/* Tiny Pink Nose & W-shaped Hamster Mouth */}
          <ellipse cx="120" cy="127" rx="4" ry="2.8" fill="#E3908A" />
          {isBreathingMode && breathPhase === 'exhale' ? (
            <circle cx="120" cy="136" r="3.6" fill="#6B5152" opacity="0.7" />
          ) : isEmpathy ? (
            <path d="M113 135C116.5 132.5 123.5 132.5 127 135" stroke="#5A4444" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          ) : (
            <path
              d="M111 132C113.5 136.5 118 136.5 120 133C122 136.5 126.5 136.5 129 132"
              stroke="#5A4444"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
        </g>

        {/* Paws / Sunflower Seed / Hugging / Cheering */}
        {isHugging ? (
          <g>
            <ellipse cx="64" cy="154" rx="18" ry="11" transform="rotate(-22 64 154)" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.5" />
            <ellipse cx="176" cy="154" rx="18" ry="11" transform="rotate(22 176 154)" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.5" />
          </g>
        ) : isCheering ? (
          <g>
            <ellipse cx="58" cy="118" rx="14" ry="10" transform="rotate(-40 58 118)" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.5" />
            <ellipse cx="182" cy="118" rx="14" ry="10" transform="rotate(40 182 118)" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            {/* Cute Sunflower Seed held gently in tiny paws */}
            <g transform="translate(120, 162)">
              <path d="M0 -13C7 -8 8 4 0 11C-8 4 -7 -8 0 -13Z" fill="#6D5A58" stroke="#4D3D3C" strokeWidth="1.3" />
              <path d="M0 -10V8" stroke="#ECE2D9" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
              <path d="M-3.5 -6C-4.5 0 -3 4 -1.5 7" stroke="#ECE2D9" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              <path d="M3.5 -6C4.5 0 3 4 1.5 7" stroke="#ECE2D9" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            </g>
            <ellipse cx="104" cy="162" rx="11" ry="8" transform="rotate(14 104 162)" fill="#F9DACB" stroke="#DDA88E" strokeWidth="1.2" />
            <ellipse cx="136" cy="162" rx="11" ry="8" transform="rotate(-14 136 162)" fill="#F9DACB" stroke="#DDA88E" strokeWidth="1.2" />
            {isGreeting && (
              <g className="animate-wave-hand">
                <ellipse cx="56" cy="134" rx="13" ry="9" transform="rotate(-35 56 134)" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.4" />
              </g>
            )}
          </g>
        )}
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={16} />}
    </>
  );
}

/* ============================================================================
   4. น้องหมา (Floppy-Eared Warm Puppy Companion)
   ============================================================================ */
function DogCharacterSvg({
  emotion,
  breathPhase,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening';
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';

  return (
    <>
      {/* Wagging Tail behind body */}
      <g className={isPetting || isCheering ? 'animate-tail-wag-fast' : 'animate-tail-wag-soft'}>
        <path
          d="M170 166C190 158 202 142 198 130C194 122 184 124 180 134C176 144 172 152 166 156Z"
          fill="#D7A77E"
          stroke="#BC8C64"
          strokeWidth="1.4"
        />
      </g>

      <g
        className={isPetting ? 'animate-pet-squish' : 'transition-transform duration-500 ease-out'}
        style={
          !isPetting
            ? {
                transformOrigin: '120px 140px',
                transform: isListening ? 'rotate(-7deg)' : isCheering ? 'translateY(-4px)' : 'none',
              }
            : undefined
        }
      >
        {/* Puppy Sitting Torso */}
        <g filter="url(#companionShadow)">
          <ellipse cx="120" cy="166" rx="48" ry="38" fill="url(#dogBodyGrad)" />
          <ellipse cx="120" cy="174" rx="30" ry="24" fill="#FFF9F0" opacity="0.9" />
        </g>

        {/* Cozy Knitted Scarf */}
        <path
          d="M84 148C104 160 136 160 156 148C159 154 158 162 152 165C133 174 107 174 88 165C82 162 81 154 84 148Z"
          fill="url(#scarfGrad)"
        />
        <path d="M138 158C142 169 144 180 141 188C136 190 130 189 128 184C129 175 129 167 127 160Z" fill="url(#scarfGrad)" />

        {/* Soft Floppy Ears */}
        <ellipse
          cx="62"
          cy="118"
          rx="18"
          ry="34"
          transform={isListening ? 'rotate(24 62 118)' : isPetting ? 'rotate(20 62 118)' : 'rotate(14 62 118)'}
          fill="#D6A57D"
          stroke="#BE8D66"
          strokeWidth="1.5"
        />
        <ellipse
          cx="178"
          cy="118"
          rx="18"
          ry="34"
          transform={isListening ? 'rotate(-10 178 118)' : isPetting ? 'rotate(-20 178 118)' : 'rotate(-14 178 118)'}
          fill="#D6A57D"
          stroke="#BE8D66"
          strokeWidth="1.5"
        />

        {/* Puppy Round Head */}
        <g filter="url(#companionShadow)">
          <ellipse cx="120" cy="112" rx="54" ry="47" fill="url(#dogHeadGrad)" />
          {/* Cute warm patch over left eye */}
          <ellipse cx="94" cy="108" rx="18" ry="15" fill="#E8C19B" opacity="0.55" />
          {/* Cream muzzle */}
          <ellipse cx="120" cy="126" rx="24" ry="17" fill="#FFFBF5" />
        </g>

        {/* Face */}
        <g>
          {/* Rosy Cheeks */}
          <ellipse
            cx="84"
            cy="122"
            rx={isPetting || isHugging ? '11.5' : '9.5'}
            ry="6"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.7' : '0.45'}
          />
          <ellipse
            cx="156"
            cy="122"
            rx={isPetting || isHugging ? '11.5' : '9.5'}
            ry="6"
            fill="#F49A93"
            opacity={isPetting || isHugging || isCheering ? '0.7' : '0.45'}
          />

          <CompanionEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={96} rightX={144} y={108} />

          {/* Puppy Nose & Happy Mouth */}
          <ellipse cx="120" cy="120" rx="7" ry="4.8" fill="#5A423C" />
          <ellipse cx="118" cy="118.5" rx="2" ry="1" fill="#FFFFFF" opacity="0.5" />

          {isBreathingMode && breathPhase === 'exhale' ? (
            <circle cx="120" cy="133" r="3.6" fill="#6B5152" opacity="0.7" />
          ) : isEmpathy ? (
            <path d="M113 132C116.5 129.5 123.5 129.5 127 132" stroke="#5A423C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          ) : (
            <g>
              <path
                d="M111 128C114 133.5 118.5 133.5 120 129.5C121.5 133.5 126 133.5 129 128"
                stroke="#5A423C"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {(isPetting || isCheering || isGreeting) && (
                <path d="M116.5 132.5C116.5 138 123.5 138 123.5 132.5Z" fill="#EE918A" />
              )}
            </g>
          )}
        </g>

        {/* Paws */}
        {isHugging ? (
          <g>
            <ellipse cx="68" cy="164" rx="18" ry="11" transform="rotate(-18 68 164)" fill="#F6E2CA" stroke="#D4AD8A" strokeWidth="1.5" />
            <ellipse cx="172" cy="164" rx="18" ry="11" transform="rotate(18 172 164)" fill="#F6E2CA" stroke="#D4AD8A" strokeWidth="1.5" />
          </g>
        ) : isCheering ? (
          <g>
            <ellipse cx="64" cy="146" rx="14" ry="10" transform="rotate(-38 64 146)" fill="#F6E2CA" stroke="#D4AD8A" strokeWidth="1.5" />
            <ellipse cx="176" cy="146" rx="14" ry="10" transform="rotate(38 176 146)" fill="#F6E2CA" stroke="#D4AD8A" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            <ellipse cx="98" cy="196" rx="14" ry="9" fill="#FFF9F0" stroke="#D9B696" strokeWidth="1.4" />
            <ellipse cx="142" cy="196" rx="14" ry="9" fill="#FFF9F0" stroke="#D9B696" strokeWidth="1.4" />
            {isGreeting && (
              <g className="animate-wave-hand">
                <ellipse cx="64" cy="154" rx="14" ry="9.5" transform="rotate(-32 64 154)" fill="#F6E2CA" stroke="#D4AD8A" strokeWidth="1.4" />
              </g>
            )}
          </g>
        )}
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={8} />}
    </>
  );
}

export function CompanionMascot({
  characterId,
  emotion,
  size = 'md',
  breathPhase = 'idle',
  interactive = false,
  onPet,
  petReply,
  characterName = 'น้องเมฆ',
  className = '',
}: CompanionMascotProps) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isEmpathy = emotion === 'empathy';

  const getBreathTransform = () => {
    if (breathPhase === 'inhale' || breathPhase === 'hold') return 'scale(1.1) translateY(-8px)';
    if (breathPhase === 'exhale') return 'scale(0.94) translateY(5px)';
    return undefined;
  };

  const showHearts = isEmpathy || isHugging || isPetting;
  const showSparkles = isCheering || isPetting;

  const content = (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Cute floating reply speech bubble when petted */}
      {petReply && (
        <div
          aria-live="polite"
          className="animate-fade-up pointer-events-none absolute -top-4 left-1/2 z-30 w-max max-w-[230px] -translate-x-1/2 rounded-2xl border border-[#eed3c2] bg-[#fffdf9]/95 px-3.5 py-2 text-center text-xs leading-snug font-medium text-[#7e4735] shadow-md dark:border-[#4b3e5e] dark:bg-[#2a233d]/95 dark:text-[#fbd2be]"
        >
          {petReply}
        </div>
      )}

      {/* Warm ambient aura behind companion */}
      <div
        className={`absolute inset-3 rounded-full blur-2xl transition-all duration-500 ${
          isPetting
            ? 'scale-120 bg-[#f8cca5]/75 dark:bg-[#f6be92]/38'
            : isHugging
              ? 'scale-110 bg-[#f4b199]/55 dark:bg-[#f2b89a]/30'
              : isCheering
                ? 'scale-105 bg-[#f8d7a6]/55 dark:bg-[#f5cf93]/25'
                : isEmpathy
                  ? 'bg-[#d9ccf4]/55 dark:bg-[#a994e3]/28'
                  : 'bg-[#f9d9c6]/45 dark:bg-[#b5a3e0]/22'
        }`}
      />

      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 h-full w-full overflow-visible ${
          isBreathingMode
            ? 'transition-transform duration-[4000ms] ease-in-out'
            : isPetting
              ? ''
              : 'animate-breathe-idle'
        }`}
        style={isBreathingMode ? { transform: getBreathTransform() } : undefined}
      >
        <defs>
          <radialGradient id="cloudGrad" cx="45%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#FFFAF5" />
            <stop offset="100%" stopColor="#F2E6F5" />
          </radialGradient>

          <radialGradient id="birdBodyGrad" cx="44%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFFBF5" />
            <stop offset="65%" stopColor="#FCE7D5" />
            <stop offset="100%" stopColor="#F5CEB8" />
          </radialGradient>

          <linearGradient id="birdWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAE1CF" />
            <stop offset="100%" stopColor="#EDBBA0" />
          </linearGradient>

          <radialGradient id="hamsterBodyGrad" cx="45%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FCEAD2" />
            <stop offset="70%" stopColor="#F4D3AD" />
            <stop offset="100%" stopColor="#E4B789" />
          </radialGradient>

          <radialGradient id="dogHeadGrad" cx="46%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FBF0E2" />
            <stop offset="72%" stopColor="#F2D9BD" />
            <stop offset="100%" stopColor="#E2BE9A" />
          </radialGradient>

          <radialGradient id="dogBodyGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#F8E7D3" />
            <stop offset="100%" stopColor="#E5C4A2" />
          </radialGradient>

          <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2A98C" />
            <stop offset="100%" stopColor="#D98066" />
          </linearGradient>

          <linearGradient id="mugGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C5B4E8" />
            <stop offset="100%" stopColor="#9C89C9" />
          </linearGradient>

          <filter id="companionShadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#B9938C" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse
          cx="120"
          cy="214"
          rx={isHugging || isPetting ? '58' : '48'}
          ry="8"
          className="fill-[#d7bfb5]/45 transition-all duration-500 dark:fill-[#0c0914]/55"
        />

        <SharedHeartsAndSparkles showHearts={showHearts} showSparkles={showSparkles} />

        {characterId === 'cloud' && <CloudCharacterSvg emotion={emotion} breathPhase={breathPhase} />}
        {characterId === 'bird' && <BirdCharacterSvg emotion={emotion} breathPhase={breathPhase} />}
        {characterId === 'hamster' && <HamsterCharacterSvg emotion={emotion} breathPhase={breathPhase} />}
        {characterId === 'dog' && <DogCharacterSvg emotion={emotion} breathPhase={breathPhase} />}
      </svg>
    </div>
  );

  if (interactive && onPet) {
    return (
      <button
        type="button"
        onClick={onPet}
        aria-label={`แตะเพื่อลูบหัว${characterName}`}
        className="group relative inline-flex cursor-pointer flex-col items-center rounded-3xl p-1 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c97a5d]"
      >
        {content}
      </button>
    );
  }

  return (
    <div role="img" aria-label={`${characterName} ในอารมณ์ ${emotion}`} className="inline-flex">
      {content}
    </div>
  );
}
