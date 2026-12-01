'use client';

import { MustChangePassword } from './password-form';
import { IncomingCall } from './incoming-call';
import { addMonths, dueDate, monthChecklist, monthKey, monthLabel } from '@/lib/focal';
import { COUNTRY_LEAD_TYPES, activeFocalCo, focalOpenActions } from '@/lib/hsse';
import { equipmentState } from '@/lib/equipment';
import { canReviewPermit, myStationIds } from '@/lib/access';
import { fmtOman } from '@/lib/permit-rules';
import { fmtDate } from '@/lib/training';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Role, ROLE_LABEL, roleLabelOf } from '@/lib/types';
import { initials } from '@/lib/roles';
import { BrandLockup, PrototypeRibbon, Wordmark } from './brand';
import { SosButton } from './sos';
import { WelfareButton } from './welfare-button';
import { Tour, TIPS } from './tour';
import { ProctorPip } from './proctor';
import { LangToggle } from './i18n';
import {
  LayoutDashboard,
  Users,
  Fuel,
  FileStack,
  ScrollText,
  ClipboardCheck,
  Building2,
  FilePlus2,
  UserCircle,
  LogOut,
  RefreshCw,
  GraduationCap,
  Route,
  Award,
  BadgeCheck,
  Radar,
  Map,
  Contact,
  ShieldAlert,
  Megaphone,
  Bell,
  HelpCircle,
  Menu,
  X,
  PlayCircle,
  Lightbulb,
  Siren,
  Trophy,
  CreditCard,
  LayoutGrid,
  FileBadge,
  Gift,
  ClipboardList,
  Wallet,
  ListChecks,
  Gauge,
  Eye,
  BookOpenCheck,
  Wrench,
  HeartHandshake,
} from 'lucide-react';

type NavItem = { href: string; label: string; icon: React.ElementType };
type NavGroup = { title?: string; items: NavItem[] };

const HSSE: NavGroup = {
  title: 'HSSE',
  items: [
    { href: '/hsse/report', label: 'SOS report', icon: Megaphone },
    { href: '/hsse', label: 'SOS & HSSE reports', icon: ShieldAlert },
    { href: '/rewards', label: 'My points & rewards', icon: Gift },
    { href: '/lmra', label: 'Last Minute Risk Assessment', icon: Gauge },
  ],
};

const STAFF_TRAINING = {
  title: 'Training',
  items: [
    { href: '/training', label: 'Training', icon: GraduationCap },
    { href: '/training/roadmap', label: 'Roadmap', icon: Map },
    { href: '/training/passport', label: 'Safety Passport', icon: Contact },
    { href: '/training/certificates', label: 'Certificates', icon: Award },
  ],
};

const NAV: Record<Role, NavGroup[]> = {
  ADMIN: [
    {
      items: [
        { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/admin/users', label: 'Users & imports', icon: Users },
        { href: '/admin/companies', label: 'Companies & ranking', icon: Trophy },
        { href: '/admin/stations', label: 'Sites & PM / ROMs', icon: Fuel },
        { href: '/admin/permit-types', label: 'Permit types', icon: FileStack },
      ],
    },
    {
      title: 'Competence',
      items: [
        { href: '/admin/training', label: 'Training modules', icon: GraduationCap },
        { href: '/admin/training/preview', label: 'Course preview', icon: Eye },
        { href: '/admin/competency', label: 'Competency matrix', icon: LayoutGrid },
        { href: '/admin/ptw-cards', label: 'PTW cards', icon: CreditCard },
        { href: '/admin/certificates', label: 'Certificate checks', icon: FileBadge },
      ],
    },
    { title: 'Operations', items: [{ href: '/hsse', label: 'SOS & HSSE reports', icon: ShieldAlert }, { href: '/inspections', label: 'Inspections & audits', icon: ClipboardCheck }, { href: '/welfare', label: 'Welfare grievances', icon: HeartHandshake }, { href: '/admin/rewards', label: 'Points & rewards', icon: Gift }, { href: '/admin/payments', label: 'Payments & subscriptions', icon: Wallet }, { href: '/admin/focal', label: 'HSSE Focal', icon: ClipboardList }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }, { href: '/equipment', label: 'Equipment certificates', icon: Wrench }, { href: '/journeys/monitor', label: 'Journey management', icon: Radar }, { href: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText }] },
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
  ARTELIA_MANAGER: [
    { items: [{ href: '/approver/dashboard', label: 'Permit review (all risks)', icon: ClipboardCheck }, { href: '/journeys/monitor', label: 'Journey management', icon: Radar }, { href: '/journeys', label: 'My journeys (JMP)', icon: Route }, { href: '/admin/focal', label: 'HSSE Focal statistics', icon: ClipboardList }, { href: '/inspections', label: 'Inspections & audits', icon: ClipboardCheck }, { href: '/inspections?kind=ASSET', label: 'Asset condition survey', icon: Wrench }, { href: '/welfare', label: 'Welfare grievances', icon: HeartHandshake }, { href: '/swc', label: 'Start Work Checks', icon: ListChecks }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }, { href: '/equipment', label: 'Equipment certificates', icon: Wrench }] },
    STAFF_TRAINING,
    HSSE,
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
  COMPANY_MANAGER: [
    { items: [{ href: '/approver/dashboard', label: 'Permit review (low & medium)', icon: ClipboardCheck }, { href: '/company/pay', label: 'Pay for staff', icon: Wallet }, { href: '/inspections', label: 'Inspections & audits', icon: ClipboardCheck }, { href: '/journeys', label: 'My journeys (JMP)', icon: Route }, { href: '/swc', label: 'Start Work Checks', icon: ListChecks }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }, { href: '/equipment', label: 'Equipment certificates', icon: Wrench }] },
    HSSE,
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
  APPROVER: [
    { items: [{ href: '/approver/dashboard', label: 'Permit Issuer queue', icon: ClipboardCheck }, { href: '/journeys/monitor', label: 'Journey management', icon: Radar }, { href: '/journeys', label: 'My journeys (JMP)', icon: Route }, { href: '/swc', label: 'Start Work Checks', icon: ListChecks }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }, { href: '/equipment', label: 'Equipment certificates', icon: Wrench }, { href: '/ptw-card', label: 'My PTW card', icon: CreditCard }] },
    HSSE,
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
  STATION: [{ items: [{ href: '/station/dashboard', label: 'Station overview', icon: Building2 }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }] }, HSSE, { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] }],
  ROM: [{ items: [{ href: '/station/dashboard', label: 'My sites', icon: Building2 }, { href: '/inspections', label: 'Inspections & audits', icon: ClipboardCheck }, { href: '/inspections?kind=ASSET', label: 'Asset condition survey', icon: Wrench }, { href: '/swc', label: 'Start Work Checks', icon: ListChecks }, { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck }, { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck }, { href: '/equipment', label: 'Equipment certificates', icon: Wrench }] }, STAFF_TRAINING, HSSE, { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] }],
  APPLICANT: [
    {
      items: [
        { href: '/applicant/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/applicant/applications/new', label: 'New permit request', icon: FilePlus2 },
        { href: '/journeys', label: 'My journeys (JMP)', icon: Route },
        { href: '/swc', label: 'Start Work Checks', icon: ListChecks },
        { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck },
        { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck },
        { href: '/equipment', label: 'Equipment certificates', icon: Wrench },
        { href: '/subscription', label: 'Subscription', icon: Wallet },
      ],
    },
    {
      title: 'Competence',
      items: [
        { href: '/training', label: 'Training', icon: GraduationCap },
        { href: '/training/roadmap', label: 'Roadmap', icon: Map },
        { href: '/training/passport', label: 'Safety Passport', icon: Contact },
        { href: '/my-details', label: 'My details & certificates', icon: FileBadge },
        { href: '/ptw-card', label: 'My PTW card', icon: CreditCard },
        { href: '/training/certificates', label: 'Certificates', icon: Award },
      ],
    },
    HSSE,
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
  TRAINEE: [
    {
      items: [
        { href: '/training', label: 'My learning', icon: GraduationCap },
        { href: '/training/roadmap', label: 'Roadmap', icon: Map },
        { href: '/training/passport', label: 'Safety Passport', icon: Contact },
        { href: '/my-details', label: 'My details & certificates', icon: FileBadge },
        { href: '/training/certificates', label: 'Certificates', icon: Award },
        { href: '/training/register', label: 'Become a Permit Holder', icon: BadgeCheck },
        { href: '/swc', label: 'Start Work Checks', icon: ListChecks },
        { href: '/site-log', label: 'Site safety logbook', icon: BookOpenCheck },
        { href: '/checklists', label: 'Pre-job checklists', icon: ClipboardCheck },
        { href: '/subscription', label: 'Subscription', icon: Wallet },
      ],
    },
    HSSE,
    { items: [{ href: '/profile', label: 'My profile', icon: UserCircle }] },
  ],
};

function useNotifications() {
  const { state, currentUser } = useStore();
  if (!currentUser) return [];
  const out: { id: string; text: string; href: string; tone: 'red' | 'amber' | 'blue' }[] = [];
  const activeSos = state.sosAlerts.filter((a) => a.status === 'ACTIVE');
  if (['ADMIN', 'APPROVER', 'ARTELIA_MANAGER'].includes(currentUser.role))
    activeSos.forEach((a) => out.push({ id: a.id, text: `SOS ${a.refNo}: ${a.kind} — ${a.userName}`, href: '/hsse#sos', tone: 'red' }));
  if (currentUser.role !== 'ADMIN')
    state.applications.filter((a) => ['SUBMITTED', 'RESUBMITTED'].includes(a.status) && canReviewPermit(currentUser, a)).forEach((a) => out.push({ id: a.id, text: `${a.applicationNumber} waiting for review`, href: `/approver/applications/${a.id}`, tone: 'blue' }));
  if (currentUser.role === 'ADMIN')
    state.registrations.filter((r) => r.status === 'PENDING').forEach((r) => out.push({ id: r.id, text: `${r.fullName} wants to become a Permit Holder`, href: '/admin/training#registrations', tone: 'amber' }));
  const sosCo = activeFocalCo(currentUser);
  if (sosCo)
    state.hsseReports.filter((r) => r.status !== 'CLOSED').forEach((r) => {
      const open = focalOpenActions(r, sosCo);
      if (r.reporterCompany === sosCo && !r.ramConfirmed) out.push({ id: `focal-ram-${r.id}`, text: `${r.refNo}: confirm how serious it was (RAM)`, href: `/hsse/${r.id}`, tone: 'amber' });
      if (open.length) out.push({ id: `focal-act-${r.id}`, text: `${r.refNo}: ${open.length} action(s) for ${sosCo}`, href: `/hsse/${r.id}`, tone: 'red' });
      else if (r.reporterCompany === sosCo && r.status === 'OPEN' && !r.actions.length) out.push({ id: `focal-rep-${r.id}`, text: `${r.refNo} reported by ${sosCo} staff: ${r.title}`, href: `/hsse/${r.id}`, tone: 'amber' });
    });
  {
    const co = activeFocalCo(currentUser) ?? currentUser.company;
    state.certUploads
      .filter((c) => c.equipment && c.status !== 'REJECTED' && (c.userId === currentUser.id || (co && c.equipment.company === co)) && ['EXPIRED', 'DUE'].includes(equipmentState(c)))
      .slice(0, 4)
      .forEach((c) => out.push({ id: `eq-${c.id}`, text: `${c.equipment?.type}${c.equipment?.serialNo ? ` ${c.equipment.serialNo}` : ''}: certificate ${equipmentState(c) === 'EXPIRED' ? 'expired' : 'due'} ${c.expires}`, href: '/equipment', tone: equipmentState(c) === 'EXPIRED' ? 'red' : 'amber' }));
  }
  if (['STATION', 'ROM'].includes(currentUser.role))
    state.applications
      .filter((a) => myStationIds(currentUser).includes(a.stationId) && ((a.status === 'APPROVED' && !a.siteAck) || (a.status === 'CLOSED' && !a.siteCloseAck)))
      .slice(0, 4)
      .forEach((a) => out.push({ id: `site-${a.id}`, text: `${a.permitNumber ?? a.applicationNumber}: ${a.status === 'APPROVED' ? 'sign that work may start' : 'sign that the site was left safe'}`, href: `/station/permits/${a.id}`, tone: 'amber' }));
  if (['APPROVER', 'ARTELIA_MANAGER', 'ADMIN'].includes(currentUser.role))
    state.applications.filter((a) => a.status === 'CLOSED' && !a.issuerCloseOut).slice(0, 4)
      .forEach((a) => out.push({ id: `ico-${a.id}`, text: `${a.permitNumber ?? a.applicationNumber}: closed by the holder — issuer close-out needed`, href: `/approver/applications/${a.id}`, tone: 'blue' }));
  if (currentUser.countryLead) {
    const weekAgo = Date.now() - 7 * 86_400_000;
    state.hsseReports
      .filter((r) => (r.types ?? [r.type]).some((t) => COUNTRY_LEAD_TYPES.includes(t)) && new Date(r.createdAt).getTime() > weekAgo && r.status !== 'CLOSED')
      .slice(0, 5)
      .forEach((r) => out.push({ id: `lead-${r.id}`, text: `Country Lead: ${(r.types ?? [r.type]).includes('POTENTIAL_INCIDENT') ? 'Potential Incident' : 'Near Miss'} ${r.refNo} — ${r.title}`, href: `/hsse/${r.id}`, tone: 'red' }));
  }
  if (currentUser.hsseFocal?.active) {
    const prev = addMonths(monthKey(), -1);
    const owed = monthChecklist(state, currentUser, prev).filter((x) => x.report?.status !== 'SUBMITTED');
    if (owed.length) out.push({ id: `focal-${prev}`, text: `HSSE Focal: ${owed.length} report(s) for ${monthLabel(prev)} due by ${fmtDate(dueDate(prev))}`, href: '/focal', tone: new Date().toISOString().slice(0, 10) > dueDate(prev) ? 'red' : 'amber' });
  }
  state.applications
    .filter((a) => a.applicantId === currentUser.id && a.status === 'APPROVED' && a.expiresAt && new Date(a.expiresAt).getTime() < Date.now())
    .forEach((a) => out.push({ id: `close-${a.id}`, text: `${a.permitNumber ?? a.applicationNumber} has expired — close the permit`, href: `/applicant/applications/${a.id}`, tone: 'red' }));
  state.applications
    .filter((a) => a.scheduledCall && Math.abs(new Date(a.scheduledCall.at).getTime() - Date.now()) < 30 * 60_000 && (a.applicantId === currentUser.id || canReviewPermit(currentUser, a)))
    .forEach((a) => out.push({ id: `sched-${a.id}`, text: `${a.applicationNumber}: scheduled video call at ${fmtOman(a.scheduledCall!.at)}`, href: a.applicantId === currentUser.id ? `/applicant/applications/${a.id}` : `/approver/applications/${a.id}`, tone: 'blue' }));
  if (currentUser.role === 'APPLICANT')
    state.applications.filter((a) => a.applicantId === currentUser.id && a.callStatus === 'IN_PROGRESS').forEach((a) => out.push({ id: `call-${a.id}`, text: `${a.applicationNumber}: the Permit Issuer is calling you — join now`, href: `/applicant/applications/${a.id}`, tone: 'red' }));
  if (currentUser.role === 'APPLICANT')
    state.applications.filter((a) => a.applicantId === currentUser.id && a.status === 'CHANGES_REQUIRED').forEach((a) => out.push({ id: a.id, text: `${a.applicationNumber}: changes requested`, href: `/applicant/applications/${a.id}`, tone: 'amber' }));
  if (['ADMIN', 'APPROVER', 'STATION', 'ROM'].includes(currentUser.role))
    state.hsseReports
      .filter((r) => r.status === 'OPEN' && (!['STATION', 'ROM'].includes(currentUser.role) || myStationIds(currentUser).includes(r.stationId ?? '')))
      .slice(0, 3)
      .forEach((r) => out.push({ id: r.id, text: `${r.refNo} open: ${r.title}`, href: `/hsse/${r.id}`, tone: 'amber' }));
  return out;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currentUser, signOut, resetDemoData, restartTour, state, mode, mustChange, sync } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const notes = useNotifications();
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setBellOpen(false);
        setHelpOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!currentUser) return null;
  if (mode === 'live' && mustChange) return <MustChangePassword />;

  const focalItems = [{ href: '/focal', label: 'HSSE Focal', icon: ClipboardList }, { href: '/inspections', label: 'Inspections & audits', icon: ClipboardCheck }, ...(currentUser.role === 'APPLICANT' || currentUser.role === 'TRAINEE' ? [{ href: '/approver/dashboard', label: 'Company permit review', icon: ClipboardCheck }] : [])];
  const groups = currentUser.hsseFocal?.active
    ? [NAV[currentUser.role][0], { title: 'HSSE Focal', items: focalItems }, ...NAV[currentUser.role].slice(1)]
    : NAV[currentUser.role];
  const all = groups.flatMap((g) => g.items);
  const activeHref = all
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const activeSos = state.sosAlerts.filter((a) => a.status === 'ACTIVE');
  const station = currentUser.stationId ? state.stations.find((s) => s.id === currentUser.stationId) : undefined;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="relative border-b border-petrol-100 px-5 pb-4 pt-5">
        <div className="shell-stripe absolute inset-x-0 top-0 h-1" />
        <BrandLockup compact />
        <Wordmark className="mt-3 block text-xl leading-none" />
        <p className="mt-1 font-display text-[12px] font-semibold leading-tight text-ink">Permit to Work &amp; Competence</p>
        <p className="text-[10px] uppercase tracking-wider text-slate-400">Retail HSSE · Oman{mode === 'demo' ? ' · Demo' : ''}</p>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.title && <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">{g.title}</p>}
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const active = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-tour={`nav:${item.href}`}
                    className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active ? 'bg-petrol-500 text-white shadow-sm' : 'text-ink hover:bg-petrol-50'
                    }`}
                  >
                    {active && <span className="absolute -left-3 top-1.5 h-6 w-1 rounded-r bg-sand-500" />}
                    <Icon size={16} strokeWidth={2} className={active ? 'text-sand-400' : 'text-slate-400 group-hover:text-petrol-500'} />
                    {item.label}
                    {item.href === '/hsse' && activeSos.length > 0 && ['ADMIN', 'APPROVER'].includes(currentUser.role) && (
                      <span className="ml-auto rounded-full bg-rust-500 px-1.5 text-[10px] font-bold text-white">{activeSos.length}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-petrol-100 px-3 py-3">
        <button
          onClick={() => {
            signOut();
            router.push('/');
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-petrol-50 hover:text-ink"
        >
          <LogOut size={16} /> Sign out
        </button>
        {mode === 'live' && (
          <p className="flex items-center gap-1.5 px-3 pb-1 text-[11px] text-slate-400">
            <span className={`h-1.5 w-1.5 rounded-full ${sync.offline ? 'bg-rust-500' : sync.saving ? 'bg-sand-500' : 'bg-leaf-500'}`} />
            {sync.offline ? 'Offline — changes will retry' : sync.saving ? 'Saving…' : 'All changes saved'}
          </p>
        )}
        {mode === 'demo' && <button
          onClick={() => {
            if (confirm('Reset all prototype data back to the seeded demo state?')) {
              resetDemoData();
              router.push('/');
            }
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:bg-petrol-50 hover:text-ink"
        >
          <RefreshCw size={13} /> Reset demo data
        </button>}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <PrototypeRibbon />
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-petrol-100 bg-white lg:block">{sidebar}</aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl animate-fade-up">{sidebar}</aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-petrol-100 bg-white/85 px-4 backdrop-blur sm:px-6">
            <button className="rounded-lg p-1.5 text-slate-500 hover:bg-petrol-50 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="lg:hidden"><BrandLockup compact /></div>
            {activeSos.length > 0 && ['ADMIN', 'APPROVER'].includes(currentUser.role) && (
              <Link href="/hsse#sos" className="hidden items-center gap-2 rounded-full bg-rust-500 px-3 py-1 text-xs font-semibold text-white animate-pulse-ring sm:flex">
                <Siren size={14} /> {activeSos.length} active emergency — respond now
              </Link>
            )}
            <div className="ms-auto flex items-center gap-1" ref={popRef}>
              <LangToggle compact />
              <div className="relative">
                <button data-tour="help" onClick={() => { setHelpOpen((v) => !v); setBellOpen(false); }} className="rounded-lg p-2 text-slate-500 hover:bg-petrol-50 hover:text-ink" aria-label="Help and tips">
                  <HelpCircle size={19} />
                </button>
                {helpOpen && (
                  <div className="absolute end-0 top-11 w-80 rounded-2xl border border-petrol-100 bg-white p-4 shadow-xl animate-pop">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-ink"><Lightbulb size={15} className="text-sand-600" /> Tips for {roleLabelOf(currentUser)}s</p>
                    <ul className="mt-3 space-y-2">
                      {TIPS[currentUser.role].map((t) => (
                        <li key={t} className="flex gap-2 text-[13px] leading-snug text-slate-600"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sand-500" />{t}</li>
                      ))}
                    </ul>
                    <button onClick={() => { restartTour(); setHelpOpen(false); }} className="btn-secondary mt-4 w-full">
                      <PlayCircle size={15} /> Replay the guided tour
                    </button>
                  </div>
                )}
              </div>
              <div className="relative">
                <button onClick={() => { setBellOpen((v) => !v); setHelpOpen(false); }} className="relative rounded-lg p-2 text-slate-500 hover:bg-petrol-50 hover:text-ink" aria-label={`Notifications (${notes.length})`}>
                  <Bell size={19} />
                  {notes.length > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rust-500 px-1 text-[9px] font-bold text-white">{notes.length}</span>}
                </button>
                {bellOpen && (
                  <div className="absolute end-0 top-11 w-80 rounded-2xl border border-petrol-100 bg-white p-2 shadow-xl animate-pop">
                    <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Notifications</p>
                    {notes.length === 0 ? (
                      <p className="px-2 py-4 text-center text-sm text-slate-400">You&apos;re all caught up.</p>
                    ) : (
                      <ul className="max-h-80 overflow-y-auto">
                        {notes.map((n) => (
                          <li key={n.id}>
                            <Link href={n.href} onClick={() => setBellOpen(false)} className="flex items-start gap-2 rounded-lg px-2 py-2 text-[13px] text-ink hover:bg-petrol-50">
                              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.tone === 'red' ? 'bg-rust-500' : n.tone === 'amber' ? 'bg-sand-500' : 'bg-petrol-400'}`} />
                              {n.text}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
              <Link href={['APPLICANT', 'TRAINEE'].includes(currentUser.role) ? '/profile' : '#'} className="ms-2 flex items-center gap-2.5 rounded-xl py-1 ps-1 pe-2 hover:bg-petrol-50">
                {currentUser.facePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentUser.facePhoto} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-leaf-400" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-petrol-500 text-[11px] font-semibold text-white">{initials(currentUser.fullName)}</span>
                )}
                <span className="hidden text-start sm:block">
                  <span className="block text-[13px] font-medium leading-tight text-ink">{currentUser.fullName}</span>
                  <span className="block text-[11px] leading-tight text-slate-400">{station ? station.name : roleLabelOf(currentUser)}</span>
                </span>
              </Link>
            </div>
          </header>

          <main className="flex-1 pb-24 lg:pb-0">{children}</main>
        </div>
      </div>
      <SosButton />
      <WelfareButton />
      <IncomingCall />
      <ProctorPip />
      <Tour />
    </div>
  );
}
