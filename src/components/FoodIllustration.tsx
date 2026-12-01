import React, { useId } from 'react';

export type FoodVariant = 'whole' | 'left' | 'right' | 'sliced';

interface FoodIllustrationProps {
  foodId: string;
  size?: number;
  variant?: FoodVariant;
  className?: string;
}

function FoodArtwork({ foodId }: { foodId: string }) {
  switch (foodId) {
    case 'burger':
      return (
        <g>
          {/* Bottom bun */}
          <path
            d="M20 72 C20 84, 80 84, 80 72 L80 64 L20 64 Z"
            fill="#F4A261"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Patty */}
          <rect
            x="16"
            y="53"
            width="68"
            height="13"
            rx="6.5"
            fill="#78350F"
            stroke="#3B2820"
            strokeWidth="3"
          />
          {/* Melted cheese */}
          <path
            d="M19 52 L81 52 L73 61 L58 53 L47 62 L32 53 L23 59 Z"
            fill="#FACC15"
            stroke="#3B2820"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Lettuce */}
          <path
            d="M17 48 Q25 40 34 48 Q42 40 50 48 Q58 40 66 48 Q75 40 83 48"
            fill="none"
            stroke="#22C55E"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Tomato slice */}
          <rect x="24" y="42" width="52" height="6" rx="3" fill="#EF4444" stroke="#3B2820" strokeWidth="2" />
          {/* Top bun */}
          <path
            d="M19 42 C19 18, 81 18, 81 42 Z"
            fill="#F59E0B"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M30 28 C38 22, 54 22, 62 26"
            fill="none"
            stroke="#FEF3C7"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Sesame seeds */}
          <ellipse cx="38" cy="31" rx="2.5" ry="1.4" transform="rotate(-15 38 31)" fill="#FEF3C7" />
          <ellipse cx="52" cy="27" rx="2.5" ry="1.4" transform="rotate(10 52 27)" fill="#FEF3C7" />
          <ellipse cx="64" cy="33" rx="2.5" ry="1.4" transform="rotate(25 64 33)" fill="#FEF3C7" />
        </g>
      );

    case 'pizza':
      return (
        <g>
          {/* Crust */}
          <path
            d="M18 28 Q50 14 82 28 L86 38 Q50 25 14 38 Z"
            fill="#E09F3E"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Cheese slice */}
          <path
            d="M16 36 Q50 24 84 36 L50 88 Z"
            fill="#FACC15"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Sauce edge */}
          <path
            d="M23 39 Q50 29 77 39"
            fill="none"
            stroke="#EF4444"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Pepperoni */}
          <circle cx="42" cy="46" r="6.5" fill="#DC2626" stroke="#3B2820" strokeWidth="2.2" />
          <circle cx="60" cy="48" r="6" fill="#DC2626" stroke="#3B2820" strokeWidth="2.2" />
          <circle cx="50" cy="65" r="5.5" fill="#DC2626" stroke="#3B2820" strokeWidth="2.2" />
          {/* Basil leaves */}
          <ellipse cx="50" cy="41" rx="4" ry="2.2" transform="rotate(-25 50 41)" fill="#22C55E" stroke="#3B2820" strokeWidth="1.5" />
          <ellipse cx="44" cy="57" rx="3.5" ry="2" transform="rotate(25 44 57)" fill="#22C55E" stroke="#3B2820" strokeWidth="1.5" />
        </g>
      );

    case 'fries':
      return (
        <g>
          {/* Back fries */}
          <rect x="26" y="20" width="9" height="36" rx="3" transform="rotate(-10 30 38)" fill="#FDE047" stroke="#3B2820" strokeWidth="2.5" />
          <rect x="38" y="15" width="9" height="40" rx="3" transform="rotate(-3 42 35)" fill="#FACC15" stroke="#3B2820" strokeWidth="2.5" />
          <rect x="51" y="14" width="9" height="42" rx="3" transform="rotate(4 55 35)" fill="#FDE047" stroke="#3B2820" strokeWidth="2.5" />
          <rect x="63" y="21" width="9" height="36" rx="3" transform="rotate(12 67 39)" fill="#FACC15" stroke="#3B2820" strokeWidth="2.5" />
          {/* Front fries */}
          <rect x="32" y="24" width="9" height="32" rx="3" transform="rotate(-6 36 40)" fill="#FACC15" stroke="#3B2820" strokeWidth="2.5" />
          <rect x="45" y="22" width="9" height="34" rx="3" fill="#FDE047" stroke="#3B2820" strokeWidth="2.5" />
          <rect x="57" y="25" width="9" height="31" rx="3" transform="rotate(7 61 40)" fill="#F59E0B" stroke="#3B2820" strokeWidth="2.5" />
          {/* Red carton */}
          <path
            d="M22 44 Q50 53 78 44 L70 84 Q50 88 30 84 Z"
            fill="#EF4444"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="66" r="7" fill="#FACC15" stroke="#3B2820" strokeWidth="2" />
        </g>
      );

    case 'apple':
      return (
        <g>
          {/* Stem */}
          <path d="M50 28 Q52 16 58 13" fill="none" stroke="#6D4C41" strokeWidth="4" strokeLinecap="round" />
          {/* Leaf */}
          <path d="M52 21 Q66 13 70 23 Q60 29 52 21 Z" fill="#22C55E" stroke="#3B2820" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Apple body */}
          <path
            d="M50 31 C36 23, 18 32, 20 55 C22 76, 38 86, 50 81 C62 86, 78 76, 80 55 C82 32, 64 23, 50 31 Z"
            fill="#EF4444"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Gloss highlight */}
          <path d="M30 40 C27 46, 27 54, 30 59" fill="none" stroke="#FCA5A5" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <circle cx="32" cy="34" r="2.2" fill="#FECACA" />
        </g>
      );

    case 'banana':
      return (
        <g>
          {/* Main curved banana */}
          <path
            d="M24 68 C40 84, 76 74, 82 32 C83 25, 78 18, 73 20 C70 21, 71 27, 69 32 C61 54, 42 62, 24 58 C18 57, 17 63, 24 68 Z"
            fill="#FACC15"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Second banana behind */}
          <path
            d="M20 56 C34 68, 63 59, 68 25 C69 19, 65 15, 61 17 C58 39, 41 49, 23 48 C18 48, 17 53, 20 56 Z"
            fill="#FDE047"
            stroke="#3B2820"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Stem cap */}
          <rect x="65" y="14" width="11" height="7" rx="2.5" transform="rotate(15 70 17)" fill="#78350F" stroke="#3B2820" strokeWidth="2.2" />
          <path d="M40 66 Q58 63 68 46" fill="none" stroke="#FEF9C3" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    case 'watermelon':
      return (
        <g>
          {/* Outer green rind */}
          <path
            d="M14 44 C14 78, 86 78, 86 44 Z"
            fill="#16A34A"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Pale green pith */}
          <path
            d="M19 44 C19 71, 81 71, 81 44 Z"
            fill="#BBF7D0"
            stroke="#3B2820"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Juicy red flesh */}
          <path
            d="M23 44 C23 65, 77 65, 77 44 Z"
            fill="#FB7185"
            stroke="#E11D48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Seeds */}
          <ellipse cx="38" cy="51" rx="1.8" ry="3" transform="rotate(15 38 51)" fill="#3B2820" />
          <ellipse cx="50" cy="54" rx="1.8" ry="3" fill="#3B2820" />
          <ellipse cx="62" cy="51" rx="1.8" ry="3" transform="rotate(-15 62 51)" fill="#3B2820" />
          <ellipse cx="44" cy="47" rx="1.5" ry="2.5" fill="#3B2820" />
          <ellipse cx="56" cy="47" rx="1.5" ry="2.5" fill="#3B2820" />
        </g>
      );

    case 'carrot':
      return (
        <g>
          {/* Leafy greens */}
          <path d="M62 28 C64 14, 72 10, 74 18 C75 24, 67 29, 62 28 Z" fill="#22C55E" stroke="#3B2820" strokeWidth="2.5" />
          <path d="M66 32 C74 18, 86 18, 85 26 C84 33, 72 34, 66 32 Z" fill="#16A34A" stroke="#3B2820" strokeWidth="2.5" />
          <path d="M68 37 C80 31, 89 35, 85 42 C80 47, 71 42, 68 37 Z" fill="#4ADE80" stroke="#3B2820" strokeWidth="2.5" />
          {/* Carrot root */}
          <path
            d="M58 26 C69 27, 74 39, 66 49 L29 82 C23 87, 16 80, 21 74 L51 31 C54 27, 56 26, 58 26 Z"
            fill="#F97316"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Crease marks */}
          <path d="M51 42 L57 47" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M40 54 L46 59" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M31 66 L36 70" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M54 34 L34 60" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case 'broccoli':
      return (
        <g>
          {/* Stalk */}
          <path
            d="M42 52 L39 81 C39 85, 61 85, 61 81 L58 52 Z"
            fill="#86EFAC"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M46 60 L45 77" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
          {/* Florets */}
          <circle cx="31" cy="44" r="14" fill="#22C55E" stroke="#3B2820" strokeWidth="3" />
          <circle cx="69" cy="44" r="14" fill="#22C55E" stroke="#3B2820" strokeWidth="3" />
          <circle cx="50" cy="32" r="16" fill="#16A34A" stroke="#3B2820" strokeWidth="3" />
          <circle cx="43" cy="46" r="13" fill="#4ADE80" stroke="#3B2820" strokeWidth="2.6" />
          <circle cx="58" cy="46" r="13" fill="#22C55E" stroke="#3B2820" strokeWidth="2.6" />
          {/* Little highlights */}
          <circle cx="46" cy="25" r="3" fill="#BBF7D0" opacity="0.7" />
          <circle cx="27" cy="39" r="2.5" fill="#BBF7D0" opacity="0.7" />
        </g>
      );

    case 'eggplant':
      return (
        <g>
          {/* Stem */}
          <path d="M58 23 Q63 14 68 17" fill="none" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          {/* Eggplant body */}
          <path
            d="M52 24 C65 24, 72 34, 69 49 C66 66, 54 84, 35 84 C21 84, 17 72, 23 60 C31 45, 40 24, 52 24 Z"
            fill="#7E22CE"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Calyx cap */}
          <path
            d="M42 30 Q50 18 65 26 L68 35 L58 31 L53 38 L47 32 Z"
            fill="#22C55E"
            stroke="#3B2820"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Gloss */}
          <path d="M31 66 C34 56, 40 46, 46 39" fill="none" stroke="#E9D5FF" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
        </g>
      );

    case 'peanut':
      return (
        <g>
          {/* Shell */}
          <path
            d="M34 25 C44 17, 56 26, 54 37 C52 43, 57 47, 63 50 C74 55, 76 70, 66 78 C55 86, 42 78, 43 66 C44 59, 39 54, 32 51 C21 47, 22 32, 34 25 Z"
            fill="#E6B87D"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Texture lines */}
          <path d="M35 32 Q42 38 40 44" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M51 54 Q58 60 56 69" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M58 58 Q65 65 62 72" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <circle cx="37" cy="37" r="1.5" fill="#92400E" opacity="0.5" />
          <circle cx="58" cy="66" r="1.5" fill="#92400E" opacity="0.5" />
        </g>
      );

    case 'walnut':
      return (
        <g>
          {/* Walnut shell */}
          <path
            d="M50 20 C68 20, 80 35, 78 54 C77 72, 64 82, 50 82 C36 82, 23 72, 22 54 C20 35, 32 20, 50 20 Z"
            fill="#B45309"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Center seam */}
          <path d="M50 20 L50 82" stroke="#78350F" strokeWidth="3" />
          {/* Crinkly ridges */}
          <path d="M34 36 Q42 40 36 48 Q43 55 34 63" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M66 36 Q58 40 64 48 Q57 55 66 63" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M35 30 C41 25, 45 25, 47 26" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        </g>
      );

    case 'almond':
      return (
        <g>
          {/* Back almond */}
          <path
            d="M42 22 C54 32, 58 56, 46 68 C36 74, 24 64, 24 50 C24 36, 33 25, 42 22 Z"
            fill="#B45309"
            stroke="#3B2820"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Front almond */}
          <path
            d="M64 26 C77 36, 80 62, 66 76 C53 84, 38 72, 39 56 C40 41, 51 29, 64 26 Z"
            fill="#D97706"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Ridge lines */}
          <path d="M61 36 Q54 52 57 67" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <path d="M68 42 Q64 56 64 68" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <path d="M52 44 C49 48, 48 55, 49 60" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        </g>
      );

    case 'bread':
      return (
        <g>
          {/* Crust */}
          <path
            d="M22 44 C14 40, 16 20, 50 20 C84 20, 86 40, 78 44 L76 76 C76 80, 72 82, 68 82 L32 82 C28 82, 24 80, 24 76 Z"
            fill="#D97706"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Soft crumb */}
          <path
            d="M28 45 C22 42, 24 27, 50 27 C76 27, 78 42, 72 45 L70 74 C70 76, 68 77, 65 77 L35 77 C32 77, 30 76, 30 74 Z"
            fill="#FEF3C7"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Cute butter pat */}
          <rect x="42" y="47" width="16" height="13" rx="3" transform="rotate(-12 50 53)" fill="#FACC15" stroke="#3B2820" strokeWidth="2.2" />
        </g>
      );

    case 'rice':
      return (
        <g>
          {/* Steamed rice mound */}
          <path
            d="M22 48 C22 25, 78 25, 78 48 Z"
            fill="#FFFFFF"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Rice grain details */}
          <ellipse cx="40" cy="38" rx="3" ry="1.6" transform="rotate(-15 40 38)" fill="#CBD5E1" />
          <ellipse cx="54" cy="34" rx="3" ry="1.6" transform="rotate(10 54 34)" fill="#CBD5E1" />
          <ellipse cx="62" cy="42" rx="3" ry="1.6" transform="rotate(-10 62 42)" fill="#CBD5E1" />
          {/* Ceramic bowl */}
          <path
            d="M17 48 L83 48 C83 68, 70 78, 50 78 C30 78, 17 68, 17 48 Z"
            fill="#38BDF8"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Bowl foot & stripe */}
          <path d="M23 57 Q50 61 77 57" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
          <rect x="38" y="77" width="24" height="6" rx="2" fill="#0284C7" stroke="#3B2820" strokeWidth="2.5" />
        </g>
      );

    case 'oats':
    default:
      return (
        <g>
          {/* Golden wheat/oat stalks behind */}
          <path d="M28 48 L22 18" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="22" cy="24" rx="3.2" ry="5.5" transform="rotate(-25 22 24)" fill="#FACC15" stroke="#3B2820" strokeWidth="1.8" />
          <ellipse cx="29" cy="29" rx="3.2" ry="5.5" transform="rotate(15 29 29)" fill="#FACC15" stroke="#3B2820" strokeWidth="1.8" />
          <path d="M72 48 L78 18" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="78" cy="24" rx="3.2" ry="5.5" transform="rotate(25 78 24)" fill="#FACC15" stroke="#3B2820" strokeWidth="1.8" />
          <ellipse cx="71" cy="29" rx="3.2" ry="5.5" transform="rotate(-15 71 29)" fill="#FACC15" stroke="#3B2820" strokeWidth="1.8" />
          {/* Rolled oats mound */}
          <path
            d="M23 49 C26 31, 74 31, 77 49 Z"
            fill="#FDE68A"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ellipse cx="41" cy="42" rx="4.5" ry="2.5" transform="rotate(-12 41 42)" fill="#F59E0B" opacity="0.65" />
          <ellipse cx="56" cy="40" rx="4.5" ry="2.5" transform="rotate(15 56 40)" fill="#F59E0B" opacity="0.65" />
          {/* Warm wooden bowl */}
          <path
            d="M19 49 L81 49 C80 69, 67 79, 50 79 C33 79, 20 69, 19 49 Z"
            fill="#B45309"
            stroke="#3B2820"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M27 59 Q50 63 73 59" fill="none" stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
  }
}

export const FoodIllustration: React.FC<FoodIllustrationProps> = ({
  foodId,
  size = 88,
  variant = 'whole',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const leftClipId = `clip-left-${uid}`;
  const rightClipId = `clip-right-${uid}`;

  if (variant === 'whole') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
      >
        <FoodArtwork foodId={foodId} />
      </svg>
    );
  }

  if (variant === 'left') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={leftClipId}>
            <polygon points="0,0 57,0 43,100 0,100" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${leftClipId})`}>
          <FoodArtwork foodId={foodId} />
        </g>
        <line x1="57" y1="12" x2="43" y2="88" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }

  if (variant === 'right') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={rightClipId}>
            <polygon points="57,0 100,0 100,100 43,100" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${rightClipId})`}>
          <FoodArtwork foodId={foodId} />
        </g>
        <line x1="57" y1="12" x2="43" y2="88" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }

  // 'sliced': neatly separated halves for Phase 2 prep tray
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={leftClipId}>
          <polygon points="0,0 56,0 44,100 0,100" />
        </clipPath>
        <clipPath id={rightClipId}>
          <polygon points="56,0 100,0 100,100 44,100" />
        </clipPath>
      </defs>
      <g transform="translate(-5, -2) rotate(-5 50 50)" clipPath={`url(#${leftClipId})`}>
        <FoodArtwork foodId={foodId} />
      </g>
      <g transform="translate(5, 2) rotate(5 50 50)" clipPath={`url(#${rightClipId})`}>
        <FoodArtwork foodId={foodId} />
      </g>
    </svg>
  );
};
