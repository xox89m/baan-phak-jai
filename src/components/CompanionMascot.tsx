import type { BreathPhase, CharacterId, NongMekEmotion } from '../types';

interface CompanionMascotProps {
  characterId: CharacterId;
  emotion: NongMekEmotion;
  size?: 'sm' | 'md' | 'lg';
  breathPhase?: BreathPhase;
  isThinking?: boolean;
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

const INK = '#4F4035';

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
            d="M44 76C44 70.5 37.5 67.5 34.5 72.5C31.5 67.5 25 70.5 25 76C25 82 34.5 88 34.5 88C34.5 88 44 82 44 76Z"
            fill="#F4A596"
            stroke="#A85C4E"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0s' }}
          />
          <path
            d="M210 68C210 63.5 204.5 61 202 65C199.5 61 194 63.5 194 68C194 73 202 78 202 78C202 78 210 73 210 68Z"
            fill="#EBC4A9"
            stroke="#A36F52"
            strokeWidth="1.3"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0.85s' }}
          />
          <path
            d="M178 42C178 38.5 173.5 36.5 171.5 39.8C169.5 36.5 165 38.5 165 42C165 46.2 171.5 50 171.5 50C171.5 50 178 46.2 178 42Z"
            fill="#D8C9E8"
            stroke="#7F6E99"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="animate-heart-rise"
            style={{ animationDelay: '0.42s' }}
          />
        </>
      )}
      {showSparkles && (
        <>
          <path
            d="M42 50C43.2 55.2 44.8 56.8 50 58C44.8 59.2 43.2 60.8 42 66C40.8 60.8 39.2 59.2 34 58C39.2 56.8 40.8 55.2 42 50Z"
            fill="#F3C97A"
            stroke="#B68540"
            strokeWidth="1.1"
            strokeLinejoin="round"
            className="animate-twinkle"
          />
          <path
            d="M202 48C203 52.5 204.5 54 209 55C204.5 56 203 57.5 202 62C201 57.5 199.5 56 195 55C199.5 54 201 52.5 202 48Z"
            fill="#F2B397"
            stroke="#B06C50"
            strokeWidth="1.1"
            strokeLinejoin="round"
            className="animate-twinkle"
            style={{ animationDelay: '0.55s' }}
          />
          <circle
            cx="74"
            cy="34"
            r="3.2"
            fill="#D7C5E8"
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
    <g
      className="animate-pat-stroke pointer-events-none"
      transform={`translate(0, ${yOffset})`}
    >
      <path
        d="M162 20C152 24 142 30 131 34C121 37.5 109 38.5 99 37.5C93.5 37 89.5 40.5 91 45C92.5 49 98 51.5 105.5 51.5C114 51.5 123 51 131 50C141 48.5 151 45.5 160 41L176 34C181.5 31.5 183 25 179.5 20.5C176.2 16.5 168 17.5 162 20Z"
        fill="#FCE2CC"
        stroke={INK}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M105 38.5C101 41.8 100.5 46.8 103.5 50.5" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <path d="M116 39C113 42.5 112.8 47.2 115.2 50.4" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <path d="M127 38C124.8 41.8 124.8 46.2 127 49.4" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      {/* Delicate curved hand-drawn patting motion arcs */}
      <path d="M86 28C93 21 104 18 114 19.5" stroke="#D18868" strokeWidth="1.9" strokeLinecap="round" opacity="0.75" />
      <path d="M138 13C145 10.5 152 10.8 158 13.2" stroke="#B69DC9" strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
    </g>
  );
}

/* Expressive Storybook Eyes with natural blinking, subtle glance & glossy catchlights */
function StorybookEyes({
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
      <g stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d={`M${leftX - 7.5} ${y + 1.5}C${leftX - 3.5} ${y - 6} ${leftX + 3.5} ${y - 6} ${leftX + 7.5} ${y + 1.5}`} />
        <path d={`M${rightX - 7.5} ${y + 1.5}C${rightX - 3.5} ${y - 6} ${rightX + 3.5} ${y - 6} ${rightX + 7.5} ${y + 1.5}`} />
      </g>
    );
  }

  if (emotion === 'cheering') {
    return (
      <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d={`M${leftX - 8.5} ${y + 2}C${leftX - 4} ${y - 7} ${leftX + 4} ${y - 7} ${leftX + 8.5} ${y + 2}`} />
        <path d={`M${rightX - 8.5} ${y + 2}C${rightX - 4} ${y - 7} ${rightX + 4} ${y - 7} ${rightX + 8.5} ${y + 2}`} />
      </g>
    );
  }

  const isEmpathy = emotion === 'empathy';
  const isListening = emotion === 'listening';
  const eyeRadius = isListening ? 7.2 : 6.7;

  return (
    <g>
      {/* Expressive hand-drawn eyebrows */}
      {isEmpathy && (
        <g stroke="#7A6254" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d={`M${leftX - 9.5} ${y - 12.5}C${leftX - 5} ${y - 10.5} ${leftX} ${y - 11.5} ${leftX + 4.5} ${y - 15.5}`} />
          <path d={`M${rightX + 9.5} ${y - 12.5}C${rightX + 5} ${y - 10.5} ${rightX} ${y - 11.5} ${rightX - 4.5} ${y - 15.5}`} />
        </g>
      )}
      {isListening && (
        <g stroke="#7A6254" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d={`M${leftX - 8.5} ${y - 14}C${leftX - 3} ${y - 17} ${leftX + 3} ${y - 17} ${leftX + 7.5} ${y - 14}`} />
          <path d={`M${rightX - 7.5} ${y - 14}C${rightX - 3} ${y - 17} ${rightX + 3} ${y - 17} ${rightX + 8.5} ${y - 14}`} />
        </g>
      )}

      {/* Left Eye with Natural Blink + Subtle Living Glance */}
      <g className="animate-eye-blink">
        <circle cx={leftX} cy={y} r={eyeRadius} fill={INK} />
        <g className={isListening ? '' : 'animate-eye-glance'}>
          <circle cx={leftX - 2.3} cy={y - 2.6} r="2.5" fill="#FFFDF8" />
          <circle cx={leftX + 2.3} cy={y + 2.1} r="1.2" fill="#FFFDF8" opacity="0.88" />
        </g>
      </g>

      {/* Right Eye with Natural Blink + Subtle Living Glance */}
      <g className="animate-eye-blink">
        <circle cx={rightX} cy={y} r={eyeRadius} fill={INK} />
        <g className={isListening ? '' : 'animate-eye-glance'}>
          <circle cx={rightX - 2.3} cy={y - 2.6} r="2.5" fill="#FFFDF8" />
          <circle cx={rightX + 2.3} cy={y + 2.1} r="1.2" fill="#FFFDF8" opacity="0.88" />
        </g>
      </g>
    </g>
  );
}

/* ============================================================================
   1. น้องเมฆ — Watercolor Fluffy Cloud with fluttering scarf & steaming cocoa
   ============================================================================ */
function CloudCharacterSvg({
  emotion,
  breathPhase,
  isThinking,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
  isThinking: boolean;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening' || isThinking;
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';
  const showCocoa = isGreeting || isListening;

  const bodyAnimClass = isPetting
    ? 'animate-pet-juicy'
    : isListening
      ? 'animate-thinking-tilt'
      : 'animate-living-sway';

  return (
    <>
      <g className={bodyAnimClass}>
        {isGreeting && (
          <g className="animate-wave-hand">
            <path
              d="M44 114C34 118 32 132 42 138C50 142 62 138 66 130C69 122 54 110 44 114Z"
              fill="url(#cloudGrad)"
              stroke={INK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </g>
        )}

        {isCheering && (
          <g>
            <ellipse cx="48" cy="110" rx="17" ry="11.5" transform="rotate(-46 48 110)" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.9" />
            <ellipse cx="192" cy="110" rx="17" ry="11.5" transform="rotate(46 192 110)" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.9" />
          </g>
        )}

        {/* Hand-drawn Organic Billowing Cloud Silhouette */}
        <g filter="url(#storybookShadow)">
          <path
            d="M68 178C46 177 32 162 34 143C36 128 46 117 60 114C58 92 75 74 96 76C106 58 134 56 146 74C167 72 184 89 182 112C196 115 207 128 206 144C205 163 190 177 169 178C149 188 91 188 68 178Z"
            fill="url(#cloudGrad)"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Watercolor soft sunlit crown highlight */}
          <path
            d="M95 79C106 67 128 66 138 76"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Soft warm belly shading */}
          <ellipse cx="120" cy="166" rx="52" ry="14" fill="#ECDCCB" opacity="0.35" />
        </g>

        {/* Knitted Warm Scarf with gently fluttering tail */}
        <g>
          <g className="animate-scarf-flutter">
            <path
              d="M142 164C148 177 152 192 148 202C143 205 134 203 132 198C134 187 133 175 129 165Z"
              fill="url(#scarfGrad)"
              stroke={INK}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M133.5 188L148 186" stroke="#FDF3E7" strokeWidth="2.3" strokeLinecap="round" opacity="0.88" />
            <path d="M133.5 195L147 193" stroke="#FDF3E7" strokeWidth="2.3" strokeLinecap="round" opacity="0.88" />
          </g>
          <path
            d="M71 157C96 171 144 171 169 157C172 163 171 172 164 176C139 187 101 187 76 176C69 172 68 163 71 157Z"
            fill="url(#scarfGrad)"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M92 166L91 177M111 170L111 181M131 170L131 181M149 166L150 177" stroke="#A6553E" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
        </g>

        {/* Face */}
        <g>
          {/* Soft watercolor rosy cheeks */}
          <ellipse
            cx="81"
            cy="132"
            rx={isHugging || isPetting ? '13.5' : '10.5'}
            ry="6.8"
            fill="url(#blushGrad)"
            opacity={isHugging || isCheering || isPetting ? '0.88' : '0.62'}
          />
          <ellipse
            cx="159"
            cy="132"
            rx={isHugging || isPetting ? '13.5' : '10.5'}
            ry="6.8"
            fill="url(#blushGrad)"
            opacity={isHugging || isCheering || isPetting ? '0.88' : '0.62'}
          />

          <StorybookEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={94} rightX={146} y={118} />

          {/* Mouth */}
          {isBreathingMode ? (
            breathPhase === 'exhale' ? (
              <circle cx="120" cy="133" r="4" fill={INK} opacity="0.7" />
            ) : (
              <path d="M113 132C116 135 124 135 127 132" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            )
          ) : isCheering ? (
            <path d="M108 128C110 140 130 140 132 128Z" fill="#E38B7F" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          ) : isEmpathy ? (
            <path d="M112 134C116 130.8 124 130.8 128 134" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          ) : isListening ? (
            <path d="M114 132.5C117 135.5 123 135.5 126 132.5" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M109 129C113 136.5 127 136.5 131 129" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          )}
        </g>

        {/* Hugging Arms */}
        {isHugging && (
          <g>
            <path d="M52 131C36 143 44 167 73 165C83 164 88 155 82 148C74 140 62 136 52 131Z" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M188 131C204 143 196 167 167 165C157 164 152 155 158 148C166 140 178 136 188 131Z" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          </g>
        )}

        {isEmpathy && (
          <g>
            <ellipse cx="105" cy="156" rx="13" ry="8.5" transform="rotate(14 105 156)" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.7" />
            <ellipse cx="135" cy="156" rx="13" ry="8.5" transform="rotate(-14 135 156)" fill="url(#cloudGrad)" stroke={INK} strokeWidth="1.7" />
          </g>
        )}

        {/* Warm Cocoa Mug with lazily curling steam */}
        {showCocoa && (
          <g transform="translate(152, 138)">
            <path d="M11 -4C9 -10 15 -14 12 -21" stroke="#D9A082" strokeWidth="2.1" strokeLinecap="round" fill="none" className="animate-steam-rise" />
            <path d="M21 -2C19 -8 24 -12 22 -19" stroke="#C2B1D4" strokeWidth="1.9" strokeLinecap="round" fill="none" className="animate-steam-rise" style={{ animationDelay: '0.95s' }} />
            <path d="M29 10C36 10 36 22 29 22" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <rect x="4" y="4" width="26" height="26" rx="7" fill="url(#mugGrad)" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="17" cy="6" rx="10.5" ry="3" fill="#6F4C3D" />
            <path d="M20.5 16.5C20.5 14.8 18 14 17 15.6C16 14 13.5 14.8 13.5 16.5C13.5 18.6 17 20.6 17 20.6C17 20.6 20.5 18.6 20.5 16.5Z" fill="#FDF3E7" />
            <ellipse cx="6.5" cy="18" rx="8.5" ry="6" fill="#FFFDF8" stroke={INK} strokeWidth="1.6" />
          </g>
        )}
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={8} />}
    </>
  );
}

/* ============================================================================
   2. น้องนก — Plump Watercolor Bird with bobbing head, bouncing tuft & lively wings
   ============================================================================ */
function BirdCharacterSvg({
  emotion,
  breathPhase,
  isThinking,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
  isThinking: boolean;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening' || isThinking;
  const isGreeting = emotion === 'greeting';

  const bodyAnimClass = isPetting
    ? 'animate-pet-juicy'
    : isCheering
      ? 'animate-bird-hop'
      : isListening
        ? 'animate-thinking-tilt'
        : 'animate-bird-bob';

  const leftWingAnim =
    isPetting || isCheering
      ? 'animate-wing-left'
      : isGreeting
        ? 'animate-wave-hand'
        : 'animate-wing-idle-left';

  const rightWingAnim =
    isPetting || isCheering ? 'animate-wing-right' : 'animate-wing-idle-right';

  return (
    <>
      <g className={bodyAnimClass}>
        {/* Cute Tail Feathers peeking out back */}
        <g className="animate-tuft-bounce">
          <path d="M168 176C184 174 196 164 198 156C188 154 176 160 164 166Z" fill="#E8BBA0" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </g>

        {/* Little Bird Feet */}
        <g stroke="#C77B46" strokeWidth="3.2" strokeLinecap="round">
          <path d="M102 192V204M102 204L95 208M102 204L109 208" />
          <path d="M138 192V204M138 204L131 208M138 204L145 208" />
        </g>

        {/* Left Wing */}
        <g className={leftWingAnim}>
          <path
            d={
              isHugging
                ? 'M56 124C34 138 40 172 78 168C86 167 88 154 78 144C69 135 63 128 56 124Z'
                : 'M62 122C40 134 39 162 56 172C68 179 80 168 82 152C83 137 74 124 62 122Z'
            }
            fill="url(#birdWingGrad)"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M52 146C56 150 61 152 67 151" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
        </g>

        {/* Right Wing */}
        <g className={rightWingAnim}>
          <path
            d={
              isHugging
                ? 'M184 124C206 138 200 172 162 168C154 167 152 154 162 144C171 135 177 128 184 124Z'
                : 'M178 122C200 134 201 162 184 172C172 179 160 168 158 152C157 137 166 124 178 122Z'
            }
            fill="url(#birdWingGrad)"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M188 146C184 150 179 152 173 151" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.35" />
        </g>

        {/* Bouncing Head Feather Tuft */}
        <g className="animate-tuft-bounce">
          <path d="M113 72C107 52 121 48 122 69" fill="#F5CBB2" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M123 70C127 54 139 58 131 73" fill="#FBE2CE" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </g>

        {/* Plump Watercolor Bird Body */}
        <g filter="url(#storybookShadow)">
          <path
            d="M120 71C154 71 180 99 180 136C180 172 154 196 120 196C86 196 60 172 60 136C60 99 86 71 120 71Z"
            fill="url(#birdBodyGrad)"
            stroke={INK}
            strokeWidth="2.1"
          />
          <ellipse cx="120" cy="155" rx="43" ry="36" fill="#FFFDF8" opacity="0.92" />
        </g>

        {/* Cozy Sage-Lavender Ribbon Scarf */}
        <path
          d="M78 164C102 177 138 177 162 164C164 170 162 176 156 179C135 189 105 189 84 179C78 176 76 170 78 164Z"
          fill="#C2B5D9"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="144" cy="175" r="5" fill="#A595C4" stroke={INK} strokeWidth="1.5" />

        {/* Face */}
        <g>
          <ellipse
            cx="81"
            cy="128"
            rx={isPetting || isHugging ? '13' : '10.5'}
            ry="6.8"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.9' : '0.65'}
          />
          <ellipse
            cx="159"
            cy="128"
            rx={isPetting || isHugging ? '13' : '10.5'}
            ry="6.8"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.9' : '0.65'}
          />

          <StorybookEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={94} rightX={146} y={115} />

          {/* Warm Hand-Drawn Beak */}
          {isCheering || isPetting ? (
            <g>
              <path d="M110 124L120 136L130 124C124.5 119.5 115.5 119.5 110 124Z" fill="#EFA562" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M114 126.5L120 132.5L126 126.5Z" fill="#DF8378" />
            </g>
          ) : (
            <path d="M111.5 124L120 134.5L128.5 124C124 120 116 120 111.5 124Z" fill="#EFA562" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          )}
        </g>
      </g>
      {isPetting && <HeadPatHandOverlay yOffset={12} />}
    </>
  );
}

/* ============================================================================
   3. น้องแฮม — Chubby Hamster with sniffing nose, twitching ears & munching cheeks
   ============================================================================ */
function HamsterCharacterSvg({
  emotion,
  breathPhase,
  isThinking,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
  isThinking: boolean;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening' || isThinking;
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';

  const bodyAnimClass = isPetting
    ? 'animate-pet-juicy'
    : isListening
      ? 'animate-thinking-tilt'
      : 'animate-living-sway';

  return (
    <>
      <g className={bodyAnimClass}>
        {/* Tiny Round Ears — Alternating living twitches or happy wiggle on pat */}
        <g className={isPetting ? 'animate-ear-wiggle-happy' : 'animate-ear-twitch-left'}>
          <circle cx="75" cy="82" r="19" fill="#E9BE92" stroke={INK} strokeWidth="2" />
          <circle cx="75" cy="82" r="10.5" fill="#F5CCC4" />
        </g>
        <g className={isPetting ? 'animate-ear-wiggle-happy' : 'animate-ear-twitch-right'} style={isPetting ? { animationDelay: '0.12s' } : undefined}>
          <circle cx="165" cy="82" r="19" fill="#E9BE92" stroke={INK} strokeWidth="2" />
          <circle cx="165" cy="82" r="10.5" fill="#F5CCC4" />
        </g>

        {/* Chubby Hamster Silhouette with softly munching puffy cheeks */}
        <g filter="url(#storybookShadow)">
          <path
            d="M120 82C155 82 183 102 185 130C194 139 194 156 180 166C174 186 151 200 120 200C89 200 66 186 60 166C46 156 46 139 55 130C57 102 85 82 120 82Z"
            fill="url(#hamsterBodyGrad)"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Puffy munching cheeks */}
          <ellipse cx="72" cy="138" rx="19" ry="15" fill="#FAE7CC" className="animate-cheek-munch" />
          <ellipse cx="168" cy="138" rx="19" ry="15" fill="#FAE7CC" className="animate-cheek-munch" />
          {/* Soft cream belly */}
          <ellipse cx="120" cy="158" rx="45" ry="38" fill="#FFFDF7" />
          {/* Delicate warm forehead stripe */}
          <path d="M116 86C118 95 122 95 124 86" stroke="#CFA074" strokeWidth="4.2" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* Little Feet */}
        <ellipse cx="94" cy="198" rx="13" ry="7.2" fill="#F3CEBE" stroke={INK} strokeWidth="1.7" />
        <ellipse cx="146" cy="198" rx="13" ry="7.2" fill="#F3CEBE" stroke={INK} strokeWidth="1.7" />

        {/* Face */}
        <g>
          <ellipse
            cx="75"
            cy="135"
            rx={isPetting || isHugging ? '14' : '11'}
            ry="7.5"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.88' : '0.6'}
          />
          <ellipse
            cx="165"
            cy="135"
            rx={isPetting || isHugging ? '14' : '11'}
            ry="7.5"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.88' : '0.6'}
          />

          <StorybookEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={94} rightX={146} y={118} />

          {/* Sniffing Pink Nose + Delicate Whiskers */}
          <g className="animate-nose-sniff">
            <ellipse cx="120" cy="127" rx="4.2" ry="3" fill="#DF8982" stroke={INK} strokeWidth="1.2" />
            <g stroke="#8E7565" strokeWidth="1.3" strokeLinecap="round" opacity="0.65">
              <path d="M70 128L58 125M70 134L57 135" />
              <path d="M170 128L182 125M170 134L183 135" />
            </g>
          </g>

          {isBreathingMode && breathPhase === 'exhale' ? (
            <circle cx="120" cy="136" r="3.6" fill={INK} opacity="0.7" />
          ) : isEmpathy ? (
            <path d="M113 135C116.5 132.5 123.5 132.5 127 135" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          ) : (
            <path
              d="M111 132.5C113.5 137 118 137 120 133.2C122 137 126.5 137 129 132.5"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
        </g>

        {/* Paws & Striped Sunflower Seed */}
        {isHugging ? (
          <g>
            <ellipse cx="64" cy="154" rx="18" ry="11" transform="rotate(-22 64 154)" fill="#F7DEC1" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="176" cy="154" rx="18" ry="11" transform="rotate(22 176 154)" fill="#F7DEC1" stroke={INK} strokeWidth="1.8" />
          </g>
        ) : isCheering ? (
          <g>
            <ellipse cx="56" cy="118" rx="14" ry="10" transform="rotate(-40 56 118)" fill="#F7DEC1" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="184" cy="118" rx="14" ry="10" transform="rotate(40 184 118)" fill="#F7DEC1" stroke={INK} strokeWidth="1.8" />
          </g>
        ) : (
          <g className="animate-cheek-munch">
            <g transform="translate(120, 162)">
              <path d="M0 -13C7 -8 8 4 0 11C-8 4 -7 -8 0 -13Z" fill="#6D5A54" stroke={INK} strokeWidth="1.5" />
              <path d="M0 -10V8" stroke="#EFE6DA" strokeWidth="2" strokeLinecap="round" opacity="0.88" />
              <path d="M-3.5 -6C-4.5 0 -3 4 -1.5 7M3.5 -6C4.5 0 3 4 1.5 7" stroke="#EFE6DA" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
            </g>
            <ellipse cx="104" cy="162" rx="11" ry="8" transform="rotate(14 104 162)" fill="#F6D5C4" stroke={INK} strokeWidth="1.5" />
            <ellipse cx="136" cy="162" rx="11" ry="8" transform="rotate(-14 136 162)" fill="#F6D5C4" stroke={INK} strokeWidth="1.5" />
            {isGreeting && (
              <g className="animate-wave-hand">
                <ellipse cx="55" cy="134" rx="13" ry="9" transform="rotate(-35 55 134)" fill="#F7DEC1" stroke={INK} strokeWidth="1.7" />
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
   4. น้องหมา — Floppy-Eared Puppy with continuous wagging tail, bobbing ears & happy tongue
   ============================================================================ */
function DogCharacterSvg({
  emotion,
  breathPhase,
  isThinking,
}: {
  emotion: NongMekEmotion;
  breathPhase: BreathPhase;
  isThinking: boolean;
}) {
  const isBreathingMode = breathPhase !== 'idle';
  const isPetting = emotion === 'petting';
  const isHugging = emotion === 'hugging';
  const isCheering = emotion === 'cheering';
  const isListening = emotion === 'listening' || isThinking;
  const isGreeting = emotion === 'greeting';
  const isEmpathy = emotion === 'empathy';

  const bodyAnimClass = isPetting
    ? 'animate-pet-juicy'
    : isListening
      ? 'animate-thinking-tilt'
      : 'animate-living-sway';

  return (
    <>
      {/* Continuous Wagging Tail — gentle normally, super happy fast wag on cheer/pet */}
      <g className={isPetting || isCheering ? 'animate-tail-wag-fast' : 'animate-tail-wag-soft'}>
        <path
          d="M168 166C190 158 204 140 199 128C194 120 183 123 179 134C175 144 170 152 164 156Z"
          fill="#D3A076"
          stroke={INK}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </g>

      <g className={bodyAnimClass}>
        {/* Puppy Sitting Torso */}
        <g filter="url(#storybookShadow)">
          <ellipse cx="120" cy="166" rx="48" ry="38" fill="url(#dogBodyGrad)" stroke={INK} strokeWidth="2.1" />
          <ellipse cx="120" cy="175" rx="30" ry="23" fill="#FFFDF8" opacity="0.92" />
        </g>

        {/* Warm Knitted Scarf */}
        <g className="animate-scarf-flutter">
          <path d="M138 158C142 169 144 180 141 188C136 190 130 189 128 184C129 175 129 167 127 160Z" fill="url(#scarfGrad)" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        </g>
        <path
          d="M84 148C104 160 136 160 156 148C159 154 158 162 152 165C133 174 107 174 88 165C82 162 81 154 84 148Z"
          fill="url(#scarfGrad)"
          stroke={INK}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />

        {/* Soft Floppy Ears that gently bob with breath & tilt */}
        <g className="animate-floppy-ear-left">
          <ellipse
            cx="62"
            cy="120"
            rx="18"
            ry="34"
            transform={isListening ? 'rotate(24 62 120)' : isPetting ? 'rotate(20 62 120)' : 'rotate(14 62 120)'}
            fill="#D4A076"
            stroke={INK}
            strokeWidth="2"
          />
        </g>
        <g className="animate-floppy-ear-right">
          <ellipse
            cx="178"
            cy="120"
            rx="18"
            ry="34"
            transform={isListening ? 'rotate(-10 178 120)' : isPetting ? 'rotate(-20 178 120)' : 'rotate(-14 178 120)'}
            fill="#D4A076"
            stroke={INK}
            strokeWidth="2"
          />
        </g>

        {/* Puppy Round Head */}
        <g filter="url(#storybookShadow)">
          <ellipse cx="120" cy="112" rx="54" ry="47" fill="url(#dogHeadGrad)" stroke={INK} strokeWidth="2.1" />
          {/* Warm storybook ear/eye patch */}
          <ellipse cx="94" cy="108" rx="18.5" ry="15.5" fill="#E4BA92" opacity="0.6" />
          {/* Soft cream muzzle */}
          <ellipse cx="120" cy="127" rx="24" ry="16.5" fill="#FFFDF8" />
        </g>

        {/* Face */}
        <g>
          <ellipse
            cx="83"
            cy="122"
            rx={isPetting || isHugging ? '12' : '9.5'}
            ry="6.2"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.85' : '0.58'}
          />
          <ellipse
            cx="157"
            cy="122"
            rx={isPetting || isHugging ? '12' : '9.5'}
            ry="6.2"
            fill="url(#blushGrad)"
            opacity={isPetting || isHugging || isCheering ? '0.85' : '0.58'}
          />

          <StorybookEyes emotion={emotion} isBreathingMode={isBreathingMode} leftX={96} rightX={144} y={108} />

          {/* Puppy Nose & Happy Panting Tongue */}
          <ellipse cx="120" cy="120" rx="7.2" ry="5" fill={INK} />
          <ellipse cx="118" cy="118.4" rx="2.1" ry="1.1" fill="#FFFDF8" opacity="0.6" />

          {isBreathingMode && breathPhase === 'exhale' ? (
            <circle cx="120" cy="133" r="3.6" fill={INK} opacity="0.7" />
          ) : isEmpathy ? (
            <path d="M113 132C116.5 129.5 123.5 129.5 127 132" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          ) : (
            <g>
              {(isPetting || isCheering || isGreeting) && (
                <path
                  d="M115.5 131.5C115.5 139.5 124.5 139.5 124.5 131.5Z"
                  fill="#EB938A"
                  stroke={INK}
                  strokeWidth="1.5"
                  className="animate-tongue-pant"
                />
              )}
              <path
                d="M111 128C114 133.5 118.5 133.5 120 129.5C121.5 133.5 126 133.5 129 128"
                stroke={INK}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          )}
        </g>

        {/* Paws */}
        {isHugging ? (
          <g>
            <ellipse cx="68" cy="164" rx="18" ry="11" transform="rotate(-18 68 164)" fill="#F5DFC6" stroke={INK} strokeWidth="1.9" />
            <ellipse cx="172" cy="164" rx="18" ry="11" transform="rotate(18 172 164)" fill="#F5DFC6" stroke={INK} strokeWidth="1.9" />
          </g>
        ) : isCheering ? (
          <g>
            <ellipse cx="63" cy="146" rx="14" ry="10" transform="rotate(-38 63 146)" fill="#F5DFC6" stroke={INK} strokeWidth="1.9" />
            <ellipse cx="177" cy="146" rx="14" ry="10" transform="rotate(38 177 146)" fill="#F5DFC6" stroke={INK} strokeWidth="1.9" />
          </g>
        ) : (
          <g>
            <ellipse cx="98" cy="196" rx="14" ry="9" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" />
            <ellipse cx="142" cy="196" rx="14" ry="9" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" />
            {isGreeting && (
              <g className="animate-wave-hand">
                <ellipse cx="63" cy="154" rx="14" ry="9.5" transform="rotate(-32 63 154)" fill="#F5DFC6" stroke={INK} strokeWidth="1.8" />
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
  isThinking = false,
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
      {/* Paper speech note bubble when petted */}
      {petReply && (
        <div
          aria-live="polite"
          className="animate-fade-up pointer-events-none absolute -top-5 left-1/2 z-30 w-max max-w-[238px] -translate-x-1/2 rounded-2xl border border-[#dfd0bc] bg-[#fffdf8] px-3.5 py-2 text-center text-xs leading-relaxed font-medium text-[#6e4230] shadow-md dark:border-[#4b4037] dark:bg-[#312a24] dark:text-[#f5c8a8]"
        >
          {petReply}
        </div>
      )}

      {/* Soft watercolor paper wash halo behind companion */}
      <div
        className={`absolute inset-3 rounded-full blur-2xl transition-all duration-500 ${
          isPetting
            ? 'scale-120 bg-[#f4c69e]/70 dark:bg-[#d99d6e]/30'
            : isHugging
              ? 'scale-110 bg-[#efc2a8]/55 dark:bg-[#d18f6c]/24'
              : isCheering
                ? 'scale-105 bg-[#f2d6a6]/55 dark:bg-[#d9b273]/22'
                : 'bg-[#ead8c3]/50 dark:bg-[#9c826b]/16'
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
              : 'animate-living-breathe'
        }`}
        style={isBreathingMode ? { transform: getBreathTransform() } : undefined}
      >
        <defs>
          <radialGradient id="cloudGrad" cx="44%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#FFFBF4" />
            <stop offset="100%" stopColor="#EFE4D6" />
          </radialGradient>

          <radialGradient id="birdBodyGrad" cx="44%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="62%" stopColor="#FAE5D1" />
            <stop offset="100%" stopColor="#EDC6AE" />
          </radialGradient>

          <linearGradient id="birdWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F7DBC7" />
            <stop offset="100%" stopColor="#E4B093" />
          </linearGradient>

          <radialGradient id="hamsterBodyGrad" cx="45%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FBE7CC" />
            <stop offset="68%" stopColor="#F0CBA3" />
            <stop offset="100%" stopColor="#DDA97B" />
          </radialGradient>

          <radialGradient id="dogHeadGrad" cx="46%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FAF0E1" />
            <stop offset="70%" stopColor="#EED3B6" />
            <stop offset="100%" stopColor="#DAB48E" />
          </radialGradient>

          <radialGradient id="dogBodyGrad" cx="50%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#F6E5D0" />
            <stop offset="100%" stopColor="#DFBC99" />
          </radialGradient>

          <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9A183" />
            <stop offset="100%" stopColor="#CC755A" />
          </linearGradient>

          <linearGradient id="mugGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C4B6D9" />
            <stop offset="100%" stopColor="#9B8AB8" />
          </linearGradient>

          <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EE8E86" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#EE8E86" stopOpacity="0" />
          </radialGradient>

          <filter id="storybookShadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#8B6F56" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Soft watercolor ground shadow */}
        <ellipse
          cx="120"
          cy="214"
          rx={isHugging || isPetting ? '58' : '48'}
          ry="7.5"
          className="fill-[#cbb8a4]/45 transition-all duration-500 dark:fill-[#0c0a08]/55"
        />

        <StorybookFloatingAccents showHearts={showHearts} showSparkles={showSparkles} />

        {characterId === 'cloud' && (
          <CloudCharacterSvg emotion={emotion} breathPhase={breathPhase} isThinking={isThinking} />
        )}
        {characterId === 'bird' && (
          <BirdCharacterSvg emotion={emotion} breathPhase={breathPhase} isThinking={isThinking} />
        )}
        {characterId === 'hamster' && (
          <HamsterCharacterSvg emotion={emotion} breathPhase={breathPhase} isThinking={isThinking} />
        )}
        {characterId === 'dog' && (
          <DogCharacterSvg emotion={emotion} breathPhase={breathPhase} isThinking={isThinking} />
        )}
      </svg>
    </div>
  );

  if (interactive && onPet) {
    return (
      <button
        type="button"
        onClick={onPet}
        aria-label={`แตะเพื่อลูบหัว${characterName}`}
        className="group relative inline-flex cursor-pointer flex-col items-center rounded-3xl p-1 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b56549]"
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
