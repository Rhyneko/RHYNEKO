import { type User } from 'firebase/auth';
import {
  Check,
  ExternalLink,
  HeartHandshake,
  Loader2,
  Mail,
  MessageSquarePlus,
  Settings2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DonationSetting,
  fetchDonationSetting,
  saveDonationSetting,
  submitSupportTicket,
  subscribeToSupportTickets,
  SUPPORT_MESSAGE_MAX,
  SupportCategory,
  SupportTicket,
  toggleSupportTicketStatus,
} from '../services/supportService';

interface SupportAndDonateSectionProps {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<void>;
}

const CREATOR_EMAIL = 'rhynekomedia@gmail.com';
const PRESET_AMOUNTS = [1, 5, 10, 25] as const;
const PROMO_TIERS = [
  { amount: 25, label: 'Track Spotlight' },
  { amount: 50, label: 'Homepage Feature' },
  { amount: 100, label: 'Full Promo' },
] as const;
const DEFAULT_DONATION: DonationSetting = {
  donationUrl: 'https://cash.app/$presidentalchief',
  platformLabel: 'Cash App',
};

export function SupportAndDonateSection({
  user,
  authReady,
  isSigningIn,
  onSignIn,
}: SupportAndDonateSectionProps) {
  const isCreator = Boolean(
    user?.emailVerified && user.email === CREATOR_EMAIL,
  );

  // Support form state
  const [category, setCategory] = useState<SupportCategory>('advice');
  const [message, setMessage] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // Payment mode & amounts (Donate vs Ads & Promo)
  const [paymentMode, setPaymentMode] = useState<'donate' | 'promo'>('donate');
  const [selectedAmount, setSelectedAmount] = useState<number | 'custom'>(5);
  const [customAmount, setCustomAmount] = useState('');
  const [promoAmount, setPromoAmount] = useState<number>(25);
  const [promoNote, setPromoNote] = useState('');
  const [promoContact, setPromoContact] = useState('');
  const [promoSent, setPromoSent] = useState(false);
  const [donation, setDonation] = useState<DonationSetting>(DEFAULT_DONATION);
  const [editingLink, setEditingLink] = useState(false);
  const [draftUrl, setDraftUrl] = useState(DEFAULT_DONATION.donationUrl);
  const [draftLabel, setDraftLabel] = useState(DEFAULT_DONATION.platformLabel);
  const [savingDonation, setSavingDonation] = useState(false);
  const [donationError, setDonationError] = useState('');

  useEffect(() => {
    if (!authReady || !user) {
      setTickets([]);
      return;
    }

    const unsub = subscribeToSupportTickets(
      user.uid,
      isCreator,
      (items) => setTickets(items),
      (err) => console.error('Support subscription error:', err),
    );

    fetchDonationSetting()
      .then((setting) => {
        if (setting.donationUrl) {
          setDonation(setting);
          setDraftUrl(setting.donationUrl);
          setDraftLabel(setting.platformLabel);
        }
      })
      .catch((err) => console.error('Donation setting error:', err));

    return unsub;
  }, [authReady, user, isCreator]);

  async function handleTicketSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTicketError('');
    setTicketFeedback('');

    if (!user) {
      await onSignIn();
      return;
    }

    setSubmittingTicket(true);
    try {
      await submitSupportTicket(user.uid, category, message);
      setMessage('');
      setTicketFeedback('Sent. Thanks for the note.');
    } catch (err) {
      setTicketError(
        err instanceof Error ? err.message : 'Could not send message.',
      );
    } finally {
      setSubmittingTicket(false);
    }
  }

  async function handleSaveDonation(e: React.FormEvent) {
    e.preventDefault();
    setDonationError('');
    setSavingDonation(true);
    try {
      const saved = await saveDonationSetting(draftUrl, draftLabel);
      setDonation(saved);
      setEditingLink(false);
    } catch (err) {
      setDonationError(
        err instanceof Error ? err.message : 'Could not save link.',
      );
    } finally {
      setSavingDonation(false);
    }
  }

  return (
    <section id="support" className="py-12 lg:py-16 border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="mb-8">
          <p className="text-xs font-mono text-[#3B82F6] uppercase tracking-widest mb-1.5">
            Support
          </p>
          <h2 className="font-display font-bold text-3xl lg:text-4xl text-white tracking-tight">
            Help shape or fuel RHYNEKO
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Advice & Bug Report */}
          <div className="lg:col-span-7 bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2.5">
                  <MessageSquarePlus
                    className="w-4 h-4 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display font-semibold text-xl text-white">
                    Advice &amp; Bug Reports
                  </h3>
                </div>

                <div
                  role="group"
                  aria-label="Feedback type"
                  className="inline-flex items-center p-1 bg-[#070709] border border-white/10 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setCategory('advice')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === 'advice'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Give Advice
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('problem')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === 'problem'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Report Problem
                  </button>
                </div>
              </div>

              <form onSubmit={handleTicketSubmit}>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="support-message"
                    className="text-xs font-medium text-zinc-300"
                  >
                    {category === 'advice'
                      ? 'Ideas or feedback'
                      : 'What broke or felt off?'}
                  </label>
                  <span className="text-xs font-mono text-zinc-500 tabular-nums">
                    {message.length}/{SUPPORT_MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="support-message"
                  rows={3}
                  maxLength={SUPPORT_MESSAGE_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    category === 'advice'
                      ? 'Tell the creator what to add or improve...'
                      : 'Describe the issue so it can be fixed...'
                  }
                  className="w-full p-3 text-sm bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB] resize-none"
                />

                {ticketError && (
                  <p className="text-xs text-red-400 mt-2" role="alert">
                    {ticketError}
                  </p>
                )}
                {ticketFeedback && (
                  <p className="text-xs text-[#60A5FA] mt-2 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{ticketFeedback}</span>
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500">
                    Goes straight to{' '}
                    <a
                      href={`mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
                        category === 'advice'
                          ? 'RHYNEKO Advice'
                          : 'RHYNEKO Problem Report',
                      )}`}
                      className="text-zinc-300 hover:text-white underline underline-offset-4"
                    >
                      {CREATOR_EMAIL}
                    </a>
                  </span>

                  {user ? (
                    <button
                      type="submit"
                      disabled={submittingTicket || message.trim().length < 3}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {submittingTicket ? (
                        <>
                          <Loader2
                            className="w-3.5 h-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <span>Send Note</span>
                      )}
                    </button>
                  ) : (
                    <a
                      href={`mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
                        category === 'advice'
                          ? 'RHYNEKO Advice / Suggestion'
                          : 'RHYNEKO Problem Report',
                      )}&body=${encodeURIComponent(
                        message.trim() || '(Write your advice or issue here)',
                      )}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-[#070709] rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Email {CREATOR_EMAIL}</span>
                    </a>
                  )}
                </div>
              </form>
            </div>

            {tickets.length > 0 && (
              <div className="mt-6 pt-5 border-t border-white/10">
                <p className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-3">
                  {isCreator ? 'Creator Inbox' : 'Your Sent Notes'} (
                  {tickets.length})
                </p>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 bg-[#070709] border border-white/10 rounded-lg flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-zinc-400 mb-0.5 capitalize">
                          {t.category} · {t.status}
                        </p>
                        <p className="text-xs text-zinc-200 leading-relaxed break-words">
                          {t.message}
                        </p>
                      </div>
                      {isCreator && (
                        <button
                          type="button"
                          onClick={() =>
                            toggleSupportTicketStatus(
                              t.id,
                              t.status === 'open' ? 'resolved' : 'open',
                            )
                          }
                          className="px-2.5 py-1 text-xs font-medium border border-white/15 text-zinc-300 rounded-md hover:border-white/40 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.status === 'open' ? 'Resolve' : 'Reopen'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Donate or Pay for Ads & Promo */}
          <div className="lg:col-span-5 bg-[#111216] border border-white/10 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2.5">
                  <HeartHandshake
                    className="w-4 h-4 text-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <h3 className="font-display font-semibold text-xl text-white">
                    {paymentMode === 'donate'
                      ? 'Keep RHYNEKO Going'
                      : 'Ads & Promo'}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Payment option"
                    className="inline-flex items-center p-1 bg-[#070709] border border-white/10 rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setPaymentMode('donate')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        paymentMode === 'donate'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Donate
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('promo')}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        paymentMode === 'promo'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Ads &amp; Promo
                    </button>
                  </div>

                  {isCreator && (
                    <button
                      type="button"
                      onClick={() => setEditingLink((v) => !v)}
                      aria-label="Configure payment link"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-white/15 text-zinc-300 rounded-md hover:border-white/40 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {paymentMode === 'donate' ? (
                <>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    Chip in to keep the site running and push updates forward.
                  </p>

                  <div
                    role="group"
                    aria-label="Choose donation amount"
                    className="space-y-2.5 mb-6"
                  >
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setSelectedAmount(amt)}
                          className={`h-10 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums cursor-pointer ${
                            selectedAmount === amt
                              ? 'bg-[#1D4ED8] border-[#2563EB] text-white'
                              : 'bg-[#070709] border-white/15 text-zinc-300 hover:border-white/40'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedAmount('custom')}
                      className={`w-full h-10 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selectedAmount === 'custom'
                          ? 'bg-[#1D4ED8] border-[#2563EB] text-white'
                          : 'bg-[#070709] border-white/15 text-zinc-300 hover:border-white/40'
                      }`}
                    >
                      Choose your own amount
                    </button>

                    {selectedAmount === 'custom' && (
                      <div className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400"
                        >
                          $
                        </span>
                        <input
                          id="custom-donation-amount"
                          type="number"
                          inputMode="decimal"
                          min="1"
                          step="any"
                          aria-label="Custom donation amount in dollars"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          placeholder="Enter amount (e.g. 15)"
                          className="w-full h-10 pl-7 pr-3 text-xs font-mono bg-[#070709] border border-[#2563EB] rounded-lg text-white placeholder:text-zinc-500 focus:outline-none tabular-nums"
                        />
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                    Promote your song, album, or brand. All promo requests go to{' '}
                    <a
                      href={`mailto:${CREATOR_EMAIL}`}
                      className="text-white underline underline-offset-4 hover:text-[#60A5FA]"
                    >
                      {CREATOR_EMAIL}
                    </a>
                    .
                  </p>

                  <div
                    role="group"
                    aria-label="Choose promo tier"
                    className="grid grid-cols-3 gap-2 mb-4"
                  >
                    {PROMO_TIERS.map((tier) => (
                      <button
                        key={tier.amount}
                        type="button"
                        onClick={() => setPromoAmount(tier.amount)}
                        className={`py-2.5 px-2 text-center rounded-lg border transition-colors cursor-pointer ${
                          promoAmount === tier.amount
                            ? 'bg-[#1D4ED8] border-[#2563EB] text-white'
                            : 'bg-[#070709] border-white/15 text-zinc-300 hover:border-white/40'
                        }`}
                      >
                        <span className="block text-xs font-mono font-semibold tabular-nums">
                          ${tier.amount}
                        </span>
                        <span className="block text-[11px] opacity-80 mt-0.5 truncate">
                          {tier.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3 mb-4">
                    <div>
                      <label
                        htmlFor="promo-note"
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        Song, brand, or link to promote
                      </label>
                      <input
                        id="promo-note"
                        type="text"
                        maxLength={320}
                        value={promoNote}
                        onChange={(e) => {
                          setPromoNote(e.target.value);
                          setPromoSent(false);
                        }}
                        placeholder="Paste track link or details..."
                        className="w-full h-10 px-3 text-xs bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="promo-contact"
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        Your Cash App $tag or email
                      </label>
                      <input
                        id="promo-contact"
                        type="text"
                        maxLength={120}
                        value={promoContact}
                        onChange={(e) => {
                          setPromoContact(e.target.value);
                          setPromoSent(false);
                        }}
                        placeholder="So we can match your payment..."
                        className="w-full h-10 px-3 text-xs bg-[#070709] border border-white/15 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    {promoSent && (
                      <p className="text-xs text-[#60A5FA]">
                        Promo details saved for {CREATOR_EMAIL}.
                      </p>
                    )}
                  </div>
                </>
              )}

              {isCreator && editingLink && (
                <form
                  onSubmit={handleSaveDonation}
                  className="mb-5 p-4 bg-[#070709] border border-[#1D4ED8]/40 rounded-lg space-y-3"
                >
                  <div>
                    <label
                      htmlFor="donation-label"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Platform name
                    </label>
                    <input
                      id="donation-label"
                      type="text"
                      maxLength={60}
                      value={draftLabel}
                      onChange={(e) => setDraftLabel(e.target.value)}
                      placeholder="Cash App, PayPal..."
                      className="w-full h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="donation-url"
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      Payment link (https://)
                    </label>
                    <input
                      id="donation-url"
                      type="url"
                      maxLength={500}
                      value={draftUrl}
                      onChange={(e) => setDraftUrl(e.target.value)}
                      placeholder="https://cash.app/$presidentalchief"
                      className="w-full h-9 px-3 text-xs bg-[#111216] border border-white/15 rounded-md text-white focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  {donationError && (
                    <p className="text-xs text-red-400">{donationError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={savingDonation}
                    className="w-full h-9 text-xs font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-[#2563EB] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {savingDonation ? 'Saving...' : 'Save Link'}
                  </button>
                </form>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              {(() => {
                const parsedCustom = Number.parseFloat(customAmount);
                const validCustom =
                  selectedAmount === 'custom' &&
                  Number.isFinite(parsedCustom) &&
                  parsedCustom >= 1
                    ? Math.round(parsedCustom * 100) / 100
                    : null;
                const activeAmt =
                  paymentMode === 'donate'
                    ? selectedAmount === 'custom'
                      ? validCustom
                      : selectedAmount
                    : promoAmount;
                const activeTier =
                  PROMO_TIERS.find((t) => t.amount === promoAmount)?.label ||
                  'Promo';
                const baseCashUrl = donation.donationUrl.replace(/\/+$/, '');
                const href = donation.donationUrl.includes('cash.app/$')
                  ? activeAmt
                    ? `${baseCashUrl}/${activeAmt}`
                    : baseCashUrl
                  : donation.donationUrl;

                const promoEmailHref = `mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
                  `RHYNEKO Ads & Promo ($${promoAmount} - ${activeTier})`,
                )}&body=${encodeURIComponent(
                  `Tier: $${promoAmount} (${activeTier})\nPromo link / details: ${
                    promoNote.trim() || '(Add your song, album, or brand link)'
                  }\nCash App $tag / Contact: ${
                    promoContact.trim() || '(Add your $cashtag or email)'
                  }\n\n(Attach screenshot/receipt if completed or requesting a refund for a failed transaction/promo.)`,
                )}`;

                const savePromoNote = () => {
                  if (
                    paymentMode === 'promo' &&
                    user &&
                    (promoNote.trim().length >= 3 ||
                      promoContact.trim().length >= 2)
                  ) {
                    const combined = [
                      `[ADS & PROMO $${promoAmount} - ${activeTier}]`,
                      promoNote.trim(),
                      promoContact.trim() ? `Contact: ${promoContact.trim()}` : '',
                    ]
                      .filter(Boolean)
                      .join(' | ');
                    submitSupportTicket(user.uid, 'advice', combined)
                      .then(() => {
                        setPromoSent(true);
                      })
                      .catch((err) =>
                        console.error('Promo note submit error:', err),
                      );
                  }
                };

                const platformName = donation.platformLabel || 'Cash App';
                const donateCtaLabel =
                  selectedAmount === 'custom' && !validCustom
                    ? `Donate via ${platformName}`
                    : `Donate $${activeAmt} via ${platformName}`;

                return (
                  <>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={savePromoNote}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold bg-[#1D4ED8] text-white rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                    >
                      <span>
                        {paymentMode === 'donate'
                          ? donateCtaLabel
                          : `Pay $${promoAmount} for Promo via ${platformName}`}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    {paymentMode === 'promo' && (
                      <a
                        href={promoEmailHref}
                        onClick={savePromoNote}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-white/15 text-zinc-200 rounded-lg hover:border-[#2563EB] hover:text-white transition-colors whitespace-nowrap"
                      >
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Email Details to {CREATOR_EMAIL}</span>
                      </a>
                    )}
                  </>
                );
              })()}

              {paymentMode === 'promo' && (
                <p className="text-[11px] text-zinc-400 leading-relaxed text-center pt-1">
                  Refunds are possible with proof of failed transactions or
                  unfulfilled promo — email receipt proof to{' '}
                  <a
                    href={`mailto:${CREATOR_EMAIL}?subject=${encodeURIComponent(
                      'RHYNEKO Promo / Refund Proof',
                    )}`}
                    className="text-zinc-200 underline underline-offset-2 hover:text-white"
                  >
                    {CREATOR_EMAIL}
                  </a>
                  .
                </p>
              )}

              {donation.donationUrl.includes('cash.app/$') && (
                <p className="text-xs font-mono text-zinc-500 text-center">
                  Cash App: $presidentalchief
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
