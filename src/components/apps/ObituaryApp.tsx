import { assetUrl } from '../../utils/assetUrl';
import {
  OBITUARY_CLOSING,
  OBITUARY_GUESTBOOK_ENTRIES,
  OBITUARY_HEADER,
  OBITUARY_PARAGRAPHS,
  OBITUARY_PORTRAIT_URL,
} from '../../config/obituaryData';
import type { GuestbookEntry } from '../../config/obituaryData';

function UniversityCrestEmblem() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="w-11 h-11 text-[#9a7e49]"
      aria-hidden="true"
    >
      {/* Shield outline */}
      <path
        d="M16 12H48V31C48 42.2 40.7 49.4 32 53.5C23.3 49.4 16 42.2 16 31V12Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M20 16H44V30.5C44 39.2 38.4 44.8 32 48.1C25.6 44.8 20 39.2 20 30.5V16Z"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
      {/* Open book / musical staff motif */}
      <path
        d="M25.5 29.5C27.8 28.4 30.1 28.6 32 30C33.9 28.6 36.2 28.4 38.5 29.5V37.5C36.2 36.4 33.9 36.6 32 38C30.1 36.6 27.8 36.4 25.5 37.5V29.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <line x1="32" y1="30" x2="32" y2="38" stroke="currentColor" strokeWidth="1.2" />
      {/* Subtle laurel accent dot above */}
      <circle cx="32" cy="22.5" r="1.8" fill="currentColor" opacity="0.85" />
      <path
        d="M26 22.5H28.6M35.4 22.5H38"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Side wreath hints */}
      <path
        d="M11.5 20C9.5 26 9.5 35 13 42.5M52.5 20C54.5 26 54.5 35 51 42.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

function OrnamentRule() {
  return (
    <div className="flex items-center justify-center gap-3 my-8" aria-hidden="true">
      <div className="h-px w-16 sm:w-24 bg-[#c9b998]" />
      <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 text-[#a38752]" fill="currentColor">
        <path d="M8 1L10.2 5.8L15 8L10.2 10.2L8 15L5.8 10.2L1 8L5.8 5.8L8 1Z" />
      </svg>
      <div className="h-px w-16 sm:w-24 bg-[#c9b998]" />
    </div>
  );
}

function GuestbookItem({ entry }: { entry: GuestbookEntry }) {
  return (
    <article className="py-6 border-b border-[#dfd5c3] last:border-b-0">
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2.5">
        <span className="font-memorial-display text-[19px] sm:text-[20px] font-semibold text-[#231d15] tracking-[-0.005em]">
          {entry.author}
        </span>
        <span className="text-[#a38f6e] select-none" aria-hidden="true">
          —
        </span>
        <time className="font-memorial-body text-[15px] italic text-[#6d6253]">
          {entry.date}
        </time>
      </header>
      <p className="font-memorial-body text-[17px] sm:text-[17.5px] leading-[1.78] text-[#352d23]">
        {entry.message}
      </p>
    </article>
  );
}

interface ObituaryAppProps {
  guestbookEntries?: GuestbookEntry[];
}

export function ObituaryApp({
  guestbookEntries = OBITUARY_GUESTBOOK_ENTRIES,
}: ObituaryAppProps) {
  return (
    <div className="h-full w-full overflow-y-auto memorial-scroll bg-[#f7f2e8] text-[#2b241c] select-text">
      {/* Subtle top accent border */}
      <div className="h-1 w-full bg-gradient-to-r from-[#d8ccb4] via-[#a38752] to-[#d8ccb4]" />

      {/* Centered memorial sheet */}
      <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="bg-[#fffdf9] border border-[#ddd2be] shadow-[0_14px_42px_-24px_rgba(45,35,20,0.22)] px-6 sm:px-14 py-10 sm:py-14">
          {/* University Masthead */}
          <header className="flex flex-col items-center text-center">
            <UniversityCrestEmblem />
            <div className="mt-2.5 font-memorial-display text-[13px] sm:text-[14px] font-semibold tracking-[0.26em] uppercase text-[#7a6845]">
              {OBITUARY_HEADER.institutionLabel}
            </div>
            <div className="mt-4 h-px w-full max-w-[320px] bg-gradient-to-r from-transparent via-[#c7b795] to-transparent" />

            <h1 className="mt-8 font-memorial-display text-[32px] sm:text-[42px] font-semibold leading-[1.18] tracking-[-0.01em] text-[#1f1912]">
              {OBITUARY_HEADER.title}
            </h1>
            <p className="mt-3 font-memorial-display text-[18px] sm:text-[20px] italic text-[#6c604f] tracking-[0.02em]">
              {OBITUARY_HEADER.dates}
            </p>
          </header>

          {/* Framed Portrait */}
          <figure className="mt-9 mb-10 flex flex-col items-center">
            <div className="w-full max-w-[260px] sm:max-w-[290px] p-2.5 bg-[#fcf9f2] border border-[#cfc2a8] shadow-[0_10px_28px_-16px_rgba(38,30,18,0.34)]">
              <div className="aspect-[5/6] w-full overflow-hidden border border-[#e5dcc9] bg-[#1e2430]">
                <img
                  src={assetUrl(OBITUARY_PORTRAIT_URL)}
                  alt="Portrait of Jeb Whistleflare"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </figure>

          <OrnamentRule />

          {/* Obituary Text */}
          <section
            aria-label="Obituary"
            className="max-w-[60ch] mx-auto space-y-5 font-memorial-body text-[17.5px] sm:text-[18.5px] leading-[1.82] text-[#2e261d]"
          >
            {OBITUARY_PARAGRAPHS.map((segments, pIdx) => (
              <p key={pIdx}>
                {segments.map((seg, sIdx) =>
                  seg.bold ? (
                    <strong key={sIdx} className="font-bold text-[#1d1710]">
                      {seg.text}
                    </strong>
                  ) : (
                    <span key={sIdx}>{seg.text}</span>
                  ),
                )}
              </p>
            ))}

            <div className="pt-6 text-center space-y-2.5">
              <p className="font-memorial-display text-[22px] sm:text-[24px] font-bold text-[#1d1710]">
                {OBITUARY_CLOSING.leadBold}
              </p>
              <p className="font-memorial-body text-[17.5px] sm:text-[18.5px] italic text-[#554a3b]">
                {OBITUARY_CLOSING.epitaph}
              </p>
            </div>
          </section>

          {/* Divider between Obituary and Guestbook */}
          <div className="my-12 border-t border-[#d8cbb4]" />

          {/* Guestbook Section */}
          <section aria-labelledby="obituary-guestbook-heading" className="max-w-[60ch] mx-auto">
            <h2
              id="obituary-guestbook-heading"
              className="font-memorial-display text-[28px] sm:text-[31px] font-semibold text-[#1f1912] text-center tracking-[0.01em] mb-2"
            >
              Guestbook
            </h2>
            <div className="mx-auto mb-6 h-px w-16 bg-[#b89f6d]" />

            <div>
              {guestbookEntries.map((entry) => (
                <GuestbookItem key={entry.id} entry={entry} />
              ))}
            </div>
          </section>

          {/* Restrained institutional footer */}
          <footer className="mt-14 pt-6 border-t border-[#e5dccb] text-center">
            <p className="font-memorial-display text-[13px] tracking-[0.16em] uppercase text-[#887a62]">
              University Memorials · In Memoriam Archive
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
