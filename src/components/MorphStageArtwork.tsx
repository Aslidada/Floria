import type { ResolvedStageVisual } from '../utils/stageCatalog';
import { SpeciesPortrait } from './SpeciesPortrait';

interface MorphStageArtworkProps {
  stage: ResolvedStageVisual;
  compact?: boolean;
}

/**
 * Renders an organic, botanical-storybook animated SVG silhouette representing each
 * evolutionary stage—morphing from an enigmatic glowing cell through phylum body plans
 * and class anatomy all the way into the final animal portrait.
 */
export function MorphStageArtwork({ stage, compact = false }: MorphStageArtworkProps) {
  const accent = stage.accentColor;
  const softBg = stage.softBgColor;
  const motionClass = `morph-motion-${stage.motionStyle}`;
  const sizeClass = compact ? 'h-[82px]' : 'h-[112px]';

  if (stage.visualForm === 'species_portrait' && stage.speciesRecord) {
    return (
      <div
        className={`relative w-full ${sizeClass} rounded-2xl overflow-hidden flex items-center justify-center animate-morph-in`}
        style={{ backgroundColor: softBg }}
      >
        <SpeciesPortrait
          species={stage.speciesRecord}
          size="md"
          className="w-full h-full border-0 rounded-2xl"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${sizeClass} rounded-2xl overflow-hidden flex items-center justify-center border border-slate-200/70 animate-morph-in`}
      style={{
        background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${softBg} 82%)`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 110"
        className={`w-full h-full max-w-[170px] ${motionClass}`}
        fill="none"
      >
        {/* Soft luminous aura shared across every morph stage for continuity */}
        <circle cx="90" cy="55" r="40" fill={accent} opacity="0.09" />

        {stage.visualForm === 'enigmatic_cell' && (
          <g>
            {/* Outer translucent cellular membrane */}
            <circle cx="90" cy="55" r="32" fill={accent} opacity="0.16" stroke={accent} strokeWidth="2.5" strokeDasharray="6 4" />
            <ellipse cx="90" cy="55" rx="25" ry="23" fill="#FFFFFF" opacity="0.72" stroke={accent} strokeWidth="1.8" />
            {/* Glowing nucleus & tiny drifting organelles */}
            <circle cx="90" cy="55" r="10.5" fill={accent} opacity="0.88" />
            <circle cx="87" cy="52" r="3.2" fill="#FFFFFF" opacity="0.7" />
            <circle cx="72" cy="48" r="3" fill={accent} opacity="0.45" />
            <circle cx="108" cy="61" r="3.4" fill={accent} opacity="0.4" />
            <circle cx="101" cy="42" r="2.2" fill={accent} opacity="0.55" />
            <circle cx="78" cy="67" r="2.4" fill={accent} opacity="0.38" />
          </g>
        )}

        {stage.visualForm === 'cell_cluster' && (
          <g>
            {/* Multicellular dividing rosette */}
            <circle cx="74" cy="48" r="16" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2" />
            <circle cx="104" cy="46" r="15" fill={accent} opacity="0.26" stroke={accent} strokeWidth="2" />
            <circle cx="88" cy="68" r="16" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2" />
            <circle cx="90" cy="54" r="13" fill="#FFFFFF" opacity="0.88" stroke={accent} strokeWidth="2.2" />
            <circle cx="74" cy="48" r="4.5" fill={accent} />
            <circle cx="104" cy="46" r="4.2" fill={accent} />
            <circle cx="88" cy="68" r="4.5" fill={accent} />
            <circle cx="90" cy="54" r="5" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'chordate_spine' && (
          <g>
            {/* Graceful chordate body with glowing segmented spine */}
            <path
              d="M36 56 C54 34, 114 34, 134 55 C114 76, 54 76, 36 56 Z"
              fill={accent}
              opacity="0.18"
              stroke={accent}
              strokeWidth="2.4"
            />
            <path d="M134 55 L150 42 L146 55 L150 68 Z" fill={accent} opacity="0.32" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            {/* Luminous vertebral column */}
            <path d="M52 55 Q90 48 134 55" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            {[62, 74, 86, 98, 110, 122].map((vx) => (
              <circle key={vx} cx={vx} cy={vx < 95 ? 52.5 : 53.5} r="3" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
            ))}
            <circle cx="52" cy="52" r="3" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'arthropod_armor' && (
          <g>
            {/* Segmented armored body + jointed legs */}
            <ellipse cx="62" cy="55" rx="14" ry="12" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.2" />
            <ellipse cx="88" cy="55" rx="16" ry="14" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.2" />
            <ellipse cx="116" cy="55" rx="18" ry="13" fill={accent} opacity="0.18" stroke={accent} strokeWidth="2.2" />
            <path d="M50 48 Q40 36 34 38 M50 62 Q40 74 34 72" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            {[74, 90, 108].map((lx) => (
              <g key={lx} stroke={accent} strokeWidth="2.2" strokeLinecap="round">
                <path d={`M${lx} 42 L${lx - 4} 28 L${lx + 4} 22`} />
                <path d={`M${lx} 68 L${lx - 4} 82 L${lx + 4} 88`} />
              </g>
            ))}
            <circle cx="56" cy="51" r="2.5" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'mollusk_mantle' && (
          <g>
            {/* Soft curving mantle + spiraling shell */}
            <path d="M46 72 Q90 82 136 72 Q128 60 112 62 Q94 34 68 48 Q50 56 46 72 Z" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" />
            <circle cx="88" cy="52" r="18" fill="#FFFFFF" opacity="0.82" stroke={accent} strokeWidth="2.2" />
            <path d="M88 52 m0 -11 a11 11 0 1 1 -10 14 a7 7 0 1 1 8 -9" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="122" cy="64" r="2.5" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'cnidarian_bell' && (
          <g>
            {/* Pulsing jellyfish bell + flowing tendrils */}
            <path d="M56 54 C56 26, 124 26, 124 54 C112 58, 68 58, 56 54 Z" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.4" />
            <path d="M68 44 C76 34, 104 34, 112 44" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
            <path d="M68 56 Q62 72 68 88" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M82 57 Q88 74 82 92" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M98 57 Q92 74 98 92" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M112 56 Q118 72 112 88" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'sponge_pores' && (
          <g>
            {/* Porous reef barrel sponge + gentle rising bubbles */}
            <path d="M66 84 C62 62, 66 38, 74 30 L106 30 C114 38, 118 62, 114 84 Z" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.4" />
            <ellipse cx="90" cy="30" rx="16" ry="5.5" fill="#FFFFFF" opacity="0.9" stroke={accent} strokeWidth="2.2" />
            {[
              [78, 50, 3.2],
              [96, 46, 3.5],
              [84, 66, 3.8],
              [102, 68, 3],
              [92, 57, 2.5],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
            ))}
            <circle cx="84" cy="18" r="2.8" fill={accent} opacity="0.45" />
            <circle cx="96" cy="14" r="2.2" fill={accent} opacity="0.35" />
          </g>
        )}

        {stage.visualForm === 'echinoderm_star' && (
          <g>
            {/* Five-sided sea star */}
            <path
              d="M90 18 L99 42 L126 44 L105 60 L112 86 L90 71 L68 86 L75 60 L54 44 L81 42 Z"
              fill={accent}
              opacity="0.24"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="90" cy="54" r="6" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
            {[
              [90, 32],
              [110, 48],
              [103, 72],
              [77, 72],
              [70, 48],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.4" fill={accent} />
            ))}
          </g>
        )}

        {stage.visualForm === 'tardigrade_body' && (
          <g>
            {/* Plump microscopic water bear with 4 pairs of stubby legs */}
            <rect x="52" y="36" width="76" height="36" rx="18" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" />
            <circle cx="52" cy="54" r="6.5" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
            {[66, 84, 102, 118].map((lx) => (
              <path key={lx} d={`M${lx} 71 L${lx - 2} 82 M${lx} 71 L${lx + 3} 82`} stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            ))}
            <path d="M74 37 Q74 54 74 71 M94 37 Q94 54 94 71 M112 37 Q112 54 112 71" stroke={accent} strokeWidth="1.4" opacity="0.45" />
          </g>
        )}

        {stage.visualForm === 'mammal_warm' && (
          <g>
            {/* Warm-blooded mammal silhouette with soft ears & glowing heart */}
            <path
              d="M52 78 L52 60 C52 46, 66 42, 82 42 L106 42 C118 42, 126 50, 126 62 L126 78 L116 78 L116 66 L64 66 L64 78 Z"
              fill={accent}
              opacity="0.24"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="56" cy="44" r="14" fill="#FFFFFF" stroke={accent} strokeWidth="2.4" />
            <path d="M46 34 L43 22 L54 30 Z M60 31 L67 21 L67 34 Z" fill={accent} opacity="0.38" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <path d="M126 54 Q142 46 144 58" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            {/* Warm-blooded heart glow */}
            <circle cx="90" cy="54" r="6" fill={accent} opacity="0.85" />
            <circle cx="52" cy="42" r="2.4" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'bird_wings' && (
          <g>
            {/* Feathered soaring bird silhouette */}
            <path
              d="M36 58 Q64 26 92 48 Q116 26 144 48 Q122 54 106 62 Q92 72 72 68 Q56 64 36 58 Z"
              fill={accent}
              opacity="0.22"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M68 48 Q84 36 96 48" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
            <path d="M104 48 Q118 36 130 46" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
            <circle cx="62" cy="56" r="2.5" fill={accent} />
            <path d="M40 56 L30 58 L39 61 Z" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'reptile_scales' && (
          <g>
            {/* Scaled reptile silhouette with diamond scale pattern */}
            <path
              d="M42 64 C54 44, 92 40, 114 54 C128 62, 138 58, 148 48 C142 68, 122 76, 102 70 C80 64, 58 72, 42 64 Z"
              fill={accent}
              opacity="0.24"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M68 54 L76 48 L84 54 L76 60 Z M86 55 L94 49 L102 55 L94 61 Z" fill="#FFFFFF" opacity="0.82" stroke={accent} strokeWidth="1.6" />
            <circle cx="54" cy="57" r="2.6" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'amphibian_webbed' && (
          <g>
            {/* Friendly amphibian silhouette with smooth shimmer & webbed feet */}
            <ellipse cx="90" cy="58" rx="28" ry="20" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" />
            <circle cx="76" cy="40" r="7" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
            <circle cx="104" cy="40" r="7" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
            <circle cx="76" cy="40" r="2.6" fill={accent} />
            <circle cx="104" cy="40" r="2.6" fill={accent} />
            <path d="M62 72 L50 82 L64 82 Z M118 72 L130 82 L116 82 Z" fill={accent} opacity="0.35" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <path d="M78 58 Q90 66 102 58" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'rayfin_fish' && (
          <g>
            {/* Delicate ray-finned fish */}
            <path d="M44 55 C60 32, 108 32, 124 55 C108 78, 60 78, 44 55 Z" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" />
            <path d="M124 55 L146 38 L140 55 L146 72 Z" fill={accent} opacity="0.34" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M72 38 L86 24 L102 38" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
            <path d="M84 26 L86 38 M92 31 L92 38 M132 50 L142 44 M132 60 L142 66" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            <circle cx="62" cy="52" r="3" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'shark_cartilage' && (
          <g>
            {/* Sleek hydrodynamic shark silhouette */}
            <path d="M36 58 C56 42, 106 40, 128 56 C106 70, 56 70, 36 58 Z" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.4" />
            <path d="M82 44 L94 22 L104 45" fill={accent} opacity="0.36" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M128 56 L148 34 L140 56 L146 72 Z" fill={accent} opacity="0.36" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M72 52 L72 62 M78 52 L78 62 M84 52 L84 62" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            <circle cx="54" cy="54" r="2.6" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'cephalopod_arms' && (
          <g>
            {/* Clever octopus mantle + curling arms */}
            <path d="M68 54 C68 28, 112 28, 112 54 C104 60, 76 60, 68 54 Z" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.4" />
            <circle cx="80" cy="48" r="3.2" fill={accent} />
            <circle cx="100" cy="48" r="3.2" fill={accent} />
            <path d="M72 58 Q56 70 48 64 Q44 76 58 82" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M84 59 Q76 76 68 88" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M96 59 Q104 76 112 88" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M108 58 Q124 70 132 64 Q136 76 122 82" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'insect_sixlegs' && (
          <g>
            {/* Shimmering insect wings + 3 body parts */}
            <ellipse cx="76" cy="42" rx="22" ry="12" transform="rotate(-22 76 42)" fill={accent} opacity="0.2" stroke={accent} strokeWidth="2" />
            <ellipse cx="104" cy="42" rx="22" ry="12" transform="rotate(22 104 42)" fill={accent} opacity="0.2" stroke={accent} strokeWidth="2" />
            <circle cx="90" cy="36" r="6" fill={accent} opacity="0.85" />
            <ellipse cx="90" cy="52" rx="8" ry="11" fill={accent} opacity="0.45" stroke={accent} strokeWidth="2" />
            <ellipse cx="90" cy="72" rx="7" ry="12" fill={accent} opacity="0.3" stroke={accent} strokeWidth="2" />
            <path d="M86 30 Q80 20 74 20 M94 30 Q100 20 106 20" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'crustacean_claws' && (
          <g>
            {/* Armored crustacean with front claws & stalked eyes */}
            <ellipse cx="90" cy="58" rx="26" ry="16" fill={accent} opacity="0.24" stroke={accent} strokeWidth="2.4" />
            <path d="M64 52 Q48 40 46 30 Q56 32 60 40" fill={accent} opacity="0.32" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M116 52 Q132 40 134 30 Q124 32 120 40" fill={accent} opacity="0.32" stroke={accent} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M80 42 L78 34 M100 42 L102 34" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="78" cy="33" r="2.8" fill={accent} />
            <circle cx="102" cy="33" r="2.8" fill={accent} />
            <path d="M70 70 L62 82 M84 74 L80 86 M96 74 L100 86 M110 70 L118 82" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'arachnid_eightlegs' && (
          <g>
            {/* Two-part arachnid body + eight graceful jointed legs */}
            <circle cx="90" cy="40" r="10" fill={accent} opacity="0.34" stroke={accent} strokeWidth="2.2" />
            <ellipse cx="90" cy="64" rx="16" ry="18" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" />
            <circle cx="85" cy="37" r="2.2" fill={accent} />
            <circle cx="95" cy="37" r="2.2" fill={accent} />
            <circle cx="81" cy="40" r="1.4" fill={accent} />
            <circle cx="99" cy="40" r="1.4" fill={accent} />
            {[
              ['M80 38 L58 24 L46 34', 'M100 38 L122 24 L134 34'],
              ['M79 44 L52 40 L42 52', 'M101 44 L128 40 L138 52'],
              ['M80 50 L54 58 L44 72', 'M100 50 L126 58 L136 72'],
              ['M82 56 L60 76 L54 90', 'M98 56 L120 76 L126 90'],
            ].map(([leftD, rightD], i) => (
              <g key={i} stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d={leftD} />
                <path d={rightD} />
              </g>
            ))}
          </g>
        )}

        {stage.visualForm === 'gastropod_shell' && (
          <g>
            {/* Gliding gastropod foot + golden-ratio spiral shell + feeler stalks */}
            <path d="M40 76 Q90 84 142 74 Q138 64 120 65 L52 68 Q40 70 40 76 Z" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.3" />
            <circle cx="84" cy="50" r="21" fill="#FFFFFF" opacity="0.88" stroke={accent} strokeWidth="2.4" />
            <path d="M84 50 m0 -13 a13 13 0 1 1 -12 16 a8 8 0 1 1 9 -10 a4 4 0 1 1 -3 5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M126 65 L136 48 M118 65 L125 50" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="136" cy="47" r="2.6" fill={accent} />
            <circle cx="125" cy="49" r="2.2" fill={accent} />
          </g>
        )}

        {stage.visualForm === 'bivalve_shells' && (
          <g>
            {/* Hinged fluted scallop/clam twin shells with glowing pearl */}
            <path d="M48 64 C48 30, 132 30, 132 64 L104 82 L76 82 Z" fill={accent} opacity="0.22" stroke={accent} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M90 80 L64 42 M90 80 L78 36 M90 80 L90 34 M90 80 L102 36 M90 80 L116 42" stroke={accent} strokeWidth="1.7" opacity="0.55" strokeLinecap="round" />
            <circle cx="90" cy="60" r="9" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
            <circle cx="87" cy="57" r="2.5" fill={accent} opacity="0.35" />
          </g>
        )}

        {stage.visualForm === 'coral_polyp' && (
          <g>
            {/* Blooming sea anemone / coral polyp column with swaying crown */}
            <path d="M72 84 C74 68, 76 58, 74 52 L106 52 C104 58, 106 68, 108 84 Z" fill={accent} opacity="0.26" stroke={accent} strokeWidth="2.4" />
            <ellipse cx="90" cy="52" rx="18" ry="6" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
            {[
              'M74 51 Q56 42 54 28',
              'M80 48 Q70 32 72 20',
              'M88 47 Q86 28 90 18',
              'M96 48 Q106 32 108 20',
              'M104 51 Q122 42 126 28',
            ].map((d, i) => (
              <path key={i} d={d} stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            ))}
            {[
              [54, 28],
              [72, 20],
              [90, 18],
              [108, 20],
              [126, 28],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.2" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
            ))}
          </g>
        )}

        {stage.visualForm === 'urchin_spines' && (
          <g>
            {/* Spiny spherical sea urchin with radial spines */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 90 + Math.cos(rad) * 20;
              const y1 = 55 + Math.sin(rad) * 20;
              const x2 = 90 + Math.cos(rad) * 38;
              const y2 = 55 + Math.sin(rad) * 38;
              return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth="2.4" strokeLinecap="round" />;
            })}
            <circle cx="90" cy="55" r="21" fill={accent} opacity="0.28" stroke={accent} strokeWidth="2.4" />
            <circle cx="90" cy="55" r="7" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {stage.visualForm === 'annelid_rings' && (
          <g>
            {/* Segmented annelid body with repeating living rings + feathery plume */}
            <path d="M44 66 Q66 36 90 54 T136 44" stroke={accent} strokeWidth="15" strokeLinecap="round" opacity="0.24" />
            <path d="M44 66 Q66 36 90 54 T136 44" stroke={accent} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            {[
              [54, 55],
              [68, 46],
              [82, 50],
              [96, 56],
              [110, 58],
              [124, 52],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="6.5" fill="#FFFFFF" opacity="0.86" stroke={accent} strokeWidth="2" />
            ))}
            {/* Delicate plume crown on marine annelids */}
            <path d="M136 44 Q146 30 154 32 M136 44 Q150 42 156 48 M136 44 Q142 26 144 20" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {stage.visualForm === 'mystery_slot' && (
          <g>
            <circle cx="90" cy="55" r="30" fill="#FFFFFF" stroke={accent} strokeWidth="2.4" strokeDasharray="6 4" />
            <text
              x="90"
              y="65"
              textAnchor="middle"
              fill={accent}
              fontSize="30"
              fontWeight="700"
              fontFamily="var(--font-display)"
            >
              ?
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
