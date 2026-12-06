'use strict';

const { h } = require('./h');
const { useEffect, useMemo, useState } = require('react');
const { createPublicReports, createProfileReports } = require('./data/synthetic');
const { AppHeader, AppFooter, PrototypeRibbon } = require('./components/Layout');
const { OverviewScreen } = require('./screens/Overview');
const { SignInScreen } = require('./screens/SignIn');
const { DiaryScreen } = require('./screens/Diary');
const { ReportScreen } = require('./screens/Report');
const { ReceiptScreen } = require('./screens/Receipt');
const { HomeScreen, ReportChoiceScreen } = require('./screens/Home');

const { countyById, municipalityById } = require('./data/geography');

const ROUTES = ['forside', 'oversikt', 'dagbok', 'logg-inn', 'rapporter', 'rapporter-valg', 'kvittering', 'endre'];

// Områdesider for fangsttall: #/fylke/<id> og #/kommune/<id>.
function readRoute() {
  const route = window.location.hash.replace(/^#\/?/, '');
  if (route === '') return 'forside';
  const [base, id] = route.split('/');
  if (base === 'fylke' && countyById(id)) return route;
  if (base === 'kommune' && municipalityById(id)) return route;
  return ROUTES.includes(route) ? route : null;
}

function areaOf(route) {
  if (route === '') return 'forside';
  const [base, id] = route.split('/');
  if (base === 'fylke') return { countyId: id };
  if (base === 'kommune') {
    const m = municipalityById(id);
    return { countyId: m.countyId, municipality: m.name };
  }
  return {};
}

function App() {
  const today = useMemo(() => new Date(), []);
  const publicReports = useMemo(() => createPublicReports(today), [today]);
  const [signedIn, setSignedIn] = useState(false);
  const [profileReports, setProfileReports] = useState(() => createProfileReports(today));
  const [route, setRoute] = useState(() => readRoute() || 'forside');
  const [receipt, setReceipt] = useState(null);
  const [signInIntent, setSignInIntent] = useState('login');
  const [flash, setFlash] = useState(null);
  // Rapporten som endres, og hvor endringen ble startet (fangstdagboken eller kvitteringen).
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute() || 'forside');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [signedIn]);

  function navigate(next) {
    setRoute(next);
    if (readRoute() !== next) window.location.hash = next === 'forside' ? '/' : `/${next}`;
    window.scrollTo(0, 0);
  }

  function startSignIn(intent) {
    setSignInIntent(intent);
    navigate('logg-inn');
  }

  function completeSignIn() {
    setSignedIn(true);
    if (signInIntent === 'attach' && receipt && receipt.report && !receipt.attached) {
      setProfileReports((reports) => [receipt.report, ...reports].sort((a, b) => b.date.localeCompare(a.date)));
      setReceipt({ ...receipt, attached: true });
      setFlash('Rapporten er lagt i fangstdagboken til testprofilen (simulert).');
      navigate('dagbok');
    } else if (signInIntent === 'report') {
      navigate('rapporter');
    } else {
      navigate('dagbok');
    }
  }

  function signOut() {
    setSignedIn(false);
    setFlash(null);
    navigate('forside');
  }

  function submitReport(report) {
    if (signedIn) {
      setProfileReports((reports) => [report, ...reports].sort((a, b) => b.date.localeCompare(a.date)));
    }
    setReceipt({ report, signedInAtSubmit: signedIn, attached: signedIn });
    navigate('kvittering');
  }

  const sortByDate = (reports) => [...reports].sort((a, b) => b.date.localeCompare(a.date));

  function startEdit(report, from) {
    setEditing({ report, from });
    setFlash(null);
    navigate('endre');
  }

  function finishEdit() {
    const from = editing && editing.from;
    setEditing(null);
    navigate(from === 'kvittering' && receipt ? 'kvittering' : 'dagbok');
  }

  // Lagring erstatter rapporten med samme id i dagboken og i kvitteringen. Ingen nye rapporter opprettes.
  function saveEdit(report) {
    setProfileReports((reports) => sortByDate(reports.map((r) => (r.id === report.id ? report : r))));
    if (receipt && receipt.report && receipt.report.id === report.id) setReceipt({ ...receipt, report, edited: true });
    if (editing.from !== 'kvittering') setFlash('Endringene er lagret i fangstdagboken (simulert).');
    finishEdit();
  }

  // Sletting starter fra redigeringsmodus og går tilbake dit brukeren kom fra.
  function deleteReport(report) {
    const from = editing && editing.from;
    setProfileReports((reports) => reports.filter((r) => r.id !== report.id));
    const deletesReceipt = receipt && receipt.report && receipt.report.id === report.id;
    if (deletesReceipt) setReceipt({ deleted: true });
    if (from !== 'kvittering') setFlash('Rapporten er slettet fra fangstdagboken (simulert).');
    setEditing(null);
    navigate(from === 'kvittering' && (receipt || deletesReceipt) ? 'kvittering' : 'dagbok');
    window.scrollTo(0, 0);
  }

  // Forsiden har rapportering som primærhandling. Innloggede brukere kommer til fangstdagboken etter innlogging.
  let effectiveRoute = route;
  if (route === 'dagbok' && !signedIn) effectiveRoute = 'forside';
  if (route === 'logg-inn' && signedIn) effectiveRoute = 'dagbok';
  if (route === 'rapporter-valg' && signedIn) effectiveRoute = 'rapporter';
  if (route === 'kvittering' && !receipt) effectiveRoute = signedIn ? 'dagbok' : 'forside';
  if (route === 'endre' && !editing) effectiveRoute = signedIn ? 'dagbok' : 'forside';

  const routeBase = effectiveRoute.split('/')[0];
  let screen;
  switch (routeBase) {
    case 'logg-inn':
      screen = h(SignInScreen, { intent: signInIntent, onSignIn: completeSignIn, onCancel: () => navigate(receipt && signInIntent === 'attach' ? 'kvittering' : 'forside') });
      break;
    case 'dagbok':
      screen = h(DiaryScreen, {
        reports: profileReports,
        today,
        flash,
        onDismissFlash: () => setFlash(null),
        onEditReport: (report) => startEdit(report, 'dagbok'),
      });
      break;
    case 'rapporter':
      screen = h(ReportScreen, { signedIn, today, onSubmit: submitReport, onCancel: () => navigate(signedIn ? 'dagbok' : 'forside'), onSignIn: () => startSignIn('report') });
      break;
    case 'kvittering':
      screen = h(ReceiptScreen, {
        receipt,
        signedIn,
        publicReports,
        today,
        onAttach: () => startSignIn('attach'),
        onDone: () => navigate(signedIn ? 'dagbok' : 'forside'),
        onReportAnother: () => navigate('rapporter'),
        onEdit: (report) => startEdit(report, 'kvittering'),
      });
      break;
    case 'endre':
      screen = h(ReportScreen, {
        key: editing.report.id,
        signedIn,
        today,
        initialReport: editing.report,
        cancelLabel: editing.from === 'kvittering' ? '‹ Avbryt og gå til kvitteringen' : '‹ Avbryt og gå til fangstdagboken',
        onSubmit: saveEdit,
        onCancel: finishEdit,
        onDelete: deleteReport,
      });
      break;
    case 'forside':
      screen = h(HomeScreen, {
        signedIn,
        onSignInAndReport: () => startSignIn('report'),
        onReportWithoutSignIn: () => navigate('rapporter'),
        onReport: () => navigate('rapporter'),
        onShowCounts: () => navigate('oversikt'),
      });
      break;
    case 'rapporter-valg':
      screen = h(ReportChoiceScreen, {
        signedIn,
        onSignInAndReport: () => startSignIn('report'),
        onReportWithoutSignIn: () => navigate('rapporter'),
        onReport: () => navigate('rapporter'),
      });
      break;
    default:
      screen = h(OverviewScreen, {
        ...areaOf(effectiveRoute),
        onNavigate: navigate,
        reports: publicReports,
        today,
      });
  }

  // Rapporteringen vises i fullskjerm uten topp- og bunnfelt. Prototypemerkingen beholdes.
  const focused = effectiveRoute === 'rapporter' || effectiveRoute === 'endre';

  return h(
    'div',
    { className: focused ? 'app app--focus' : 'app' },
    h(PrototypeRibbon),
    !focused &&
      h(AppHeader, {
        signedIn,
        onNavigate: navigate,
        onHome: () => navigate('forside'),
        onReport: () => navigate(signedIn ? 'rapporter' : 'rapporter-valg'),
        onSignIn: () => startSignIn('login'),
        onSignOut: signOut,
      }),
    h('main', { id: 'main', className: 'app__main' }, screen),
    !focused && h(AppFooter),
  );
}

module.exports = { App };
