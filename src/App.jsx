import { useEffect, useState, useCallback } from 'react';
import {
    Routes,
    Route,
    useLocation,
} from 'react-router-dom';

import './App.scss';

import MainCarousel from './components/MainCarousel';
import BookingForm from './components/BookingForm';
import ProcedureGrid from './components/ProcedureGrid';
import Footer from './components/Footer';
import ArtistBio from './components/ArtistBio';
import CouponModal from './components/CouponModal';
import CouponButton from './components/CouponButton';
import CouponListModal from './components/CouponListModal';

import ProceduresEyeball from './pages/ProceduresEyeball';
import ProceduresScarification from './pages/ProceduresScarification';
import ProceduresTongueSplit from './pages/ProceduresToungeSplit';
import ProceduresSubdermalImplant from './pages/ProceduresSubdermalImplant';
import ProceduresTattoo from './pages/ProceduresTattoo';
import ProceduresEarPointing from './pages/ProceduresEarPointing';
import PriorityAppointmentCheckout from './pages/PriorityAppointmentCheckout';
import PriorityAppointmentTransferCheckout from './pages/PriorityAppointmentTransferCheckout';

import { COUPONS } from './data/coupons';

const CAROUSEL_STORAGE_KEY = 'anton-carousel-seen';
const PROCEDURE_STORAGE_KEY = 'procedureCouponsAssigned';
const EYEBALL_STORAGE_KEY = 'eyeballCouponAssignment';
const COUPON_TO_USE_KEY = 'couponToUse';
const USED_COUPONS_STORAGE_KEY = 'usedCoupons';
const COUPON_SEEN_PREFIX = 'couponSeen-';

const PROCEDURE_COUPON_CODES = {
    '/procedures-scarification': 'SCAR50',
    '/procedures-tongue-split': 'TONGUE60',
    '/procedures-subdermal-implant': 'IMPLANT60',
    '/procedures-tattoo': 'TATTOO60',
    '/procedures-ear-pointing': 'EAR50',
};

function normalizeCouponCode(code) {
    return String(code || '').trim().toUpperCase();
}

function readJSON(key, storage = localStorage) {
    try {
        return JSON.parse(storage.getItem(key) || 'null');
    } catch {
        return null;
    }
}

function getUsedCouponCodes() {
    const codes = readJSON(USED_COUPONS_STORAGE_KEY, localStorage);

    return Array.isArray(codes)
        ? codes.map(normalizeCouponCode)
        : [];
}

function migrateStorage(key) {
    const localValue = readJSON(key, localStorage);

    if (localValue !== null) {
        return localValue;
    }

    const sessionValue = readJSON(key, sessionStorage);

    if (sessionValue !== null) {
        localStorage.setItem(key, JSON.stringify(sessionValue));
        return sessionValue;
    }

    return null;
}

function getCouponInfo(assignment) {
    if (!assignment?.code) return null;

    const catalogCoupon = COUPONS.find(
        coupon =>
            normalizeCouponCode(coupon.code) ===
            normalizeCouponCode(assignment.code)
    );

    if (!catalogCoupon) return null;

    if (assignment.expiresAt && assignment.expiresAt <= Date.now()) {
        return null;
    }

    return {
        ...catalogCoupon,
        title: catalogCoupon.title || catalogCoupon.procedure,
        assignedAt: assignment.assignedAt,
        expiresAt: assignment.expiresAt,
    };
}

function assignEyeballCoupon() {
    const catalogCoupon = COUPONS.find(
        coupon =>
            normalizeCouponCode(coupon.code) === 'EYEBALL70'
    );

    if (!catalogCoupon) return null;

    const savedAssignment = migrateStorage(EYEBALL_STORAGE_KEY);
    const savedCoupon = getCouponInfo(savedAssignment);

    if (savedCoupon) return savedCoupon;

    // Descarta una asignación anterior, por ejemplo EYEBALL60.
    localStorage.removeItem(EYEBALL_STORAGE_KEY);
    sessionStorage.removeItem(EYEBALL_STORAGE_KEY);

    const assignedAt = Date.now();
    const expiration = new Date(assignedAt);

    expiration.setMonth(
        expiration.getMonth() +
        (catalogCoupon.validityMonths || 12)
    );

    const assignment = {
        code: catalogCoupon.code,
        assignedAt,
        expiresAt: expiration.getTime(),
    };

    localStorage.setItem(
        EYEBALL_STORAGE_KEY,
        JSON.stringify(assignment)
    );

    return getCouponInfo(assignment);
}

function getAllAssignedCoupons() {
    const procedureAssignments =
        migrateStorage(PROCEDURE_STORAGE_KEY);

    const eyeballAssignment =
        migrateStorage(EYEBALL_STORAGE_KEY);

    const assignments = [
        ...(Array.isArray(procedureAssignments)
            ? procedureAssignments
            : []),
        ...(eyeballAssignment ? [eyeballAssignment] : []),
    ];

    const seen = new Set();
    const usedCodes = new Set(getUsedCouponCodes());

    return assignments
        .filter(assignment => {
            const code = normalizeCouponCode(assignment?.code);

            if (!code || seen.has(code) || usedCodes.has(code)) {
                return false;
            }

            seen.add(code);
            return true;
        })
        .map(getCouponInfo)
        .filter(Boolean);
}

function getAssignedCouponForPath(pathname) {
    const couponCode = PROCEDURE_COUPON_CODES[pathname];

    if (!couponCode) return null;

    const assignments = migrateStorage(PROCEDURE_STORAGE_KEY);

    if (!Array.isArray(assignments)) return null;

    const assignment = [...assignments]
        .reverse()
        .find(
            item =>
                normalizeCouponCode(item?.code) ===
                normalizeCouponCode(couponCode)
        );

    return getCouponInfo(assignment);
}

function HomePage({ onCarouselFinish }) {
    const [showMain, setShowMain] = useState(
        () => localStorage.getItem(CAROUSEL_STORAGE_KEY) === 'true'
    );

    const [formCoupon, setFormCoupon] = useState(
        () =>
            localStorage.getItem(COUPON_TO_USE_KEY) ||
            sessionStorage.getItem(COUPON_TO_USE_KEY) ||
            ''
    );

    const location = useLocation();

    useEffect(() => {
        if (formCoupon) {
            localStorage.removeItem(COUPON_TO_USE_KEY);
            sessionStorage.removeItem(COUPON_TO_USE_KEY);
        }
    }, []);

    useEffect(() => {
        if (showMain) {
            localStorage.setItem(CAROUSEL_STORAGE_KEY, 'true');
            onCarouselFinish?.();
        }
    }, [showMain, onCarouselFinish]);

    useEffect(() => {
        const handleApplyCoupon = event => {
            const code =
                typeof event.detail === 'string'
                    ? event.detail
                    : event.detail?.code;

            if (code) {
                setFormCoupon(code);
            }
        };

        window.addEventListener('apply-coupon', handleApplyCoupon);

        return () => {
            window.removeEventListener(
                'apply-coupon',
                handleApplyCoupon
            );
        };
    }, []);

    useEffect(() => {
        if (location.state?.scrollToProcedures && showMain) {
            requestAnimationFrame(() => {
                document
                    .getElementById('app_procedures')
                    ?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                    });
            });
        }
    }, [location, showMain]);

    useEffect(() => {
        if (!showMain || !formCoupon) return;

        requestAnimationFrame(() => {
            document.getElementById('booking')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        });
    }, [showMain, formCoupon]);

    const handleCarouselFinish = () => {
        localStorage.setItem(CAROUSEL_STORAGE_KEY, 'true');
        setShowMain(true);
        onCarouselFinish?.();
    };

    return (
        <main className={`app ${showMain ? 'app--main-visible' : ''}`}>
            {!showMain && (
                <div className="app__carousel">
                    <MainCarousel onFinish={handleCarouselFinish} />
                </div>
            )}

            <div className="app__main">
                <section id="booking" className="app__booking">
                    <BookingForm initialCoupon={formCoupon} />
                </section>

                <div className="app__background">
                    <section id="app_artist" className="app_artist">
                        <ArtistBio />
                    </section>

                    <section
                        id="app_procedures"
                        className="app_procedures"
                    >
                        <ProcedureGrid />
                    </section>
                </div>

                <Footer />
            </div>
        </main>
    );
}

function AppLayout() {
    const location = useLocation();

    const isHomePage = location.pathname === '/';
    const isCheckout = location.pathname.startsWith(
        '/priority-appointment-checkout'
    );

    const [showCouponList, setShowCouponList] = useState(false);
    const [assignedCoupons, setAssignedCoupons] = useState([]);
    const [eyeballCoupon, setEyeballCoupon] = useState(null);
    const [activeProcedureCoupon, setActiveProcedureCoupon] =
        useState(null);

    const [carouselFinished, setCarouselFinished] = useState(
        () => localStorage.getItem(CAROUSEL_STORAGE_KEY) === 'true'
    );

    const refreshCoupons = useCallback(() => {
        setAssignedCoupons(getAllAssignedCoupons());
    }, []);

    const handleCarouselFinish = useCallback(() => {
        localStorage.setItem(CAROUSEL_STORAGE_KEY, 'true');
        setCarouselFinished(true);
    }, []);

    useEffect(() => {
        const assignedEyeballCoupon = assignEyeballCoupon();

        refreshCoupons();

        if (assignedEyeballCoupon) {
            setEyeballCoupon(assignedEyeballCoupon);
        }

        // Recupera el cupón si se entra directamente a una página
        // y el evento de asignación ocurrió antes de montar AppLayout.
        const routeCoupon = getAssignedCouponForPath(
            location.pathname
        );

        if (routeCoupon) {
            setActiveProcedureCoupon({
                ...routeCoupon,
                assignedOnPath: location.pathname,
            });
        }

        const handleCouponsUpdated = event => {
            refreshCoupons();

            if (!event.detail?.code) return;

            const coupon = getCouponInfo(event.detail);

            if (!coupon) return;

            if (
                normalizeCouponCode(coupon.code) === 'EYEBALL70'
            ) {
                setEyeballCoupon(previous => {
                    if (
                        previous?.assignedAt === coupon.assignedAt &&
                        normalizeCouponCode(previous?.code) ===
                        normalizeCouponCode(coupon.code)
                    ) {
                        return previous;
                    }

                    return coupon;
                });
            } else {
                setActiveProcedureCoupon({
                    ...coupon,
                    assignedOnPath: location.pathname,
                });
            }
        };

        const handleCouponUsed = event => {
            const code =
                typeof event.detail === 'string'
                    ? event.detail
                    : event.detail?.code;

            const normalizedCode = normalizeCouponCode(code);

            if (!normalizedCode) return;

            const usedCodes = new Set(getUsedCouponCodes());
            usedCodes.add(normalizedCode);

            try {
                localStorage.setItem(
                    USED_COUPONS_STORAGE_KEY,
                    JSON.stringify([...usedCodes])
                );
            } catch (error) {
                console.error(
                    'No se pudo guardar el cupón utilizado:',
                    error
                );
            }

            setAssignedCoupons(previous =>
                previous.filter(
                    coupon =>
                        normalizeCouponCode(coupon.code) !==
                        normalizedCode
                )
            );
        };

        const handleStorage = event => {
            if (
                event.key === PROCEDURE_STORAGE_KEY ||
                event.key === EYEBALL_STORAGE_KEY ||
                event.key === USED_COUPONS_STORAGE_KEY
            ) {
                refreshCoupons();

                const assignment = migrateStorage(EYEBALL_STORAGE_KEY);
                const coupon = getCouponInfo(assignment);

                if (coupon) {
                    setEyeballCoupon(coupon);
                }
            }
        };

        window.addEventListener(
            'coupons-updated',
            handleCouponsUpdated
        );
        window.addEventListener('coupon-used', handleCouponUsed);
        window.addEventListener('storage', handleStorage);

        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                refreshCoupons();
            }
        };

        document.addEventListener(
            'visibilitychange',
            handleVisibility
        );

        return () => {
            window.removeEventListener(
                'coupons-updated',
                handleCouponsUpdated
            );
            window.removeEventListener('coupon-used', handleCouponUsed);
            window.removeEventListener('storage', handleStorage);
            document.removeEventListener(
                'visibilitychange',
                handleVisibility
            );
        };
    }, [refreshCoupons, location.pathname]);

    const handleUseCoupon = coupon => {
        if (!coupon?.code) return;

        // CouponListModal guarda y aplica el código.
        // El envío exitoso del formulario lo marcará como usado.
        setShowCouponList(false);
    };

    const eyeballStorageKey = eyeballCoupon
        ? `${COUPON_SEEN_PREFIX}${eyeballCoupon.code}-${eyeballCoupon.assignedAt}`
        : null;

    const procedureStorageKey = activeProcedureCoupon
        ? `${COUPON_SEEN_PREFIX}${activeProcedureCoupon.code}-${activeProcedureCoupon.assignedAt}`
        : null;

    const eyeballModalWasSeen = eyeballStorageKey
        ? localStorage.getItem(eyeballStorageKey) === 'true'
        : false;

    // En otras páginas el modal de procedimiento no compite con Eyeball.
    const canShowOtherCouponModal =
        !isHomePage || !eyeballCoupon || eyeballModalWasSeen;

    const procedureCouponBelongsToCurrentPage =
        activeProcedureCoupon?.assignedOnPath === location.pathname;

    // En la página principal, espera a que termine el carrusel.
    const canShowCouponUi =
        !isHomePage || carouselFinished;

    return (
        <>
            <Routes>
                <Route
                    path="/"
                    element={
                        <HomePage
                            onCarouselFinish={handleCarouselFinish}
                        />
                    }
                />

                <Route
                    path="/procedures-eyeball"
                    element={<ProceduresEyeball />}
                />

                <Route
                    path="/procedures-scarification"
                    element={<ProceduresScarification />}
                />

                <Route
                    path="/procedures-tongue-split"
                    element={<ProceduresTongueSplit />}
                />

                <Route
                    path="/procedures-subdermal-implant"
                    element={<ProceduresSubdermalImplant />}
                />

                <Route
                    path="/procedures-tattoo"
                    element={<ProceduresTattoo />}
                />

                <Route
                    path="/procedures-ear-pointing"
                    element={<ProceduresEarPointing />}
                />

                <Route
                    path="/priority-appointment-checkout"
                    element={<PriorityAppointmentCheckout />}
                />

                <Route
                    path="/priority-appointment-checkout/:name/:amountUsd"
                    element={<PriorityAppointmentCheckout />}
                />
                <Route
                    path="/priority-appointment-transfer"
                    element={<PriorityAppointmentTransferCheckout />}
                />
            </Routes>

            {canShowCouponUi && !isCheckout && (
                <CouponButton
                    count={assignedCoupons.length}
                    onClick={() => setShowCouponList(true)}
                />
            )}

            <CouponListModal
                isOpen={
                    showCouponList &&
                    canShowCouponUi &&
                    !isCheckout
                }
                onClose={() => setShowCouponList(false)}
                coupons={assignedCoupons}
                onUseCoupon={handleUseCoupon}
            />

            {carouselFinished &&
                isHomePage &&
                !showCouponList &&
                eyeballCoupon && (
                    <CouponModal
                        key={`eyeball-${eyeballCoupon.assignedAt}`}
                        procedure={eyeballCoupon.title}
                        discount={eyeballCoupon.discount}
                        image={eyeballCoupon.image}
                        code={eyeballCoupon.code}
                        expiresAt={eyeballCoupon.expiresAt}
                        storageKey={eyeballStorageKey}
                        delay={3000}
                        onClose={() => setEyeballCoupon(null)}
                    />
                )}

            {canShowCouponUi &&
                !isCheckout &&
                !showCouponList &&
                canShowOtherCouponModal &&
                procedureCouponBelongsToCurrentPage &&
                activeProcedureCoupon &&
                normalizeCouponCode(activeProcedureCoupon.code) !==
                'EYEBALL70' && (
                    <CouponModal
                        key={`procedure-${activeProcedureCoupon.code}-${activeProcedureCoupon.assignedAt}`}
                        procedure={activeProcedureCoupon.title}
                        discount={activeProcedureCoupon.discount}
                        image={activeProcedureCoupon.image}
                        code={activeProcedureCoupon.code}
                        expiresAt={activeProcedureCoupon.expiresAt}
                        storageKey={procedureStorageKey}
                        delay={0}
                        onClose={() => setActiveProcedureCoupon(null)}
                    />
                )}
        </>
    );
}

export default function App() {
    return <AppLayout />;
}