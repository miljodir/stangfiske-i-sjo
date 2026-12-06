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

const { countyById, municipalityById } = require('./data/geography');

const ROUTES = ['oversikt', 'dagbok', 'logg-inn', 'rapporter', 'kvittering'];

// Områdesider for fangsttall: #/fylke/<id> og #/kommune/<id>.
function readRoute() {
  const route = window.location.hash.replace(/^#\/?/, '');
  const [base, id] = route.split('/');
  if (base === 'fylke' && countyById(id)) return route;
  if (base === 'kommune' && municipalityById(id)) return route;
  return ROUTES.includes(route) ? route : null;
}

function areaOf(route) {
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
  const [route, setRoute] = useState(() => readRoute() || 'oversikt');
  const [receipt, setReceipt] = useState(null);
  const [signInIntent, setSignInIntent] = useState('login');
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute() || (signedIn ? 'dagbok' : 'oversikt'));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [signedIn]);

  function navigate(next) {
    setRoute(next);
    if (readRoute() !== next) window.location.hash = `/${next}`;
    window.scrollTo(0, 0);
  }

  function startSignIn(intent) {
    setSignInIntent(intent);
    navigate('logg-inn');
  }

  function completeSignIn() {
    setSignedIn(true);
    if (signInIntent === 'attach' && receipt && !receipt.attached) {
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
    navigate('oversikt');
  }

  function submitReport(report) {
    if (signedIn) {
      setProfileReports((reports) => [report, ...reports].sort((a, b) => b.date.localeCompare(a.date)));
    }
    setReceipt({ report, signedInAtSubmit: signedIn, attached: signedIn });
    navigate('kvittering');
  }

  // Innloggede brukere har fangstdagboken som hjem; offentlig oversikt er forsiden før innlogging.
  let effectiveRoute = route;
  if (route === 'dagbok' && !signedIn) effectiveRoute = 'oversikt';
  if (route === 'logg-inn' && signedIn) effectiveRoute = 'dagbok';
  if (route === 'kvittering' && !receipt) effectiveRoute = signedIn ? 'dagbok' : 'oversikt';

  const routeBase = effectiveRoute.split('/')[0];
  let screen;
  switch (routeBase) {
    case 'logg-inn':
      screen = h(SignInScreen, { intent: signInIntent, onSignIn: completeSignIn, onCancel: () => navigate(receipt && signInIntent === 'attach' ? 'kvittering' : 'oversikt') });
      break;
    case 'dagbok':
      screen = h(DiaryScreen, { reports: profileReports, today, flash, onDismissFlash: () => setFlash(null), onReport: () => navigate('rapporter') });
      break;
    case 'rapporter':
      screen = h(ReportScreen, { signedIn, today, onSubmit: submitReport, onCancel: () => navigate(signedIn ? 'dagbok' : 'oversikt'), onSignIn: () => startSignIn('report') });
      break;
    case 'kvittering':
      screen = h(ReceiptScreen, {
        receipt,
        signedIn,
        publicReports,
        today,
        onAttach: () => startSignIn('attach'),
        onDone: () => navigate(signedIn ? 'dagbok' : 'oversikt'),
        onReportAnother: () => navigate('rapporter'),
      });
      break;
    default:
      screen = h(OverviewScreen, {
        ...areaOf(effectiveRoute),
        onNavigate: navigate,
        reports: publicReports,
        today,
        signedIn,
        onSignInAndReport: () => startSignIn('report'),
        onReportWithoutSignIn: () => navigate('rapporter'),
        onReport: () => navigate('rapporter'),
      });
  }

  return h(
    'div',
    { className: 'app' },
    h(PrototypeRibbon),
    h(AppHeader, { signedIn, active: ['fylke', 'kommune'].includes(routeBase) ? 'oversikt' : routeBase, onNavigate: navigate, onHome: () => navigate(signedIn ? 'dagbok' : 'oversikt'), onSignIn: () => startSignIn('login'), onSignOut: signOut }),
    h('main', { id: 'main', className: 'app__main' }, screen),
    h(AppFooter),
  );
}

module.exports = { App };
