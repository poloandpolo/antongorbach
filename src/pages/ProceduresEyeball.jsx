import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import SlickModule from 'react-slick';

import './styles/ProceduresEyeball.scss';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import BookingForm from '../components/BookingForm';
import Footer from '../components/Footer';
import CouponModal from '../components/CouponModal';

import { COUPONS } from '../data/coupons';

import Eyeball1 from '../../Images/Procedimientos/Eyeball/Eyeball_1.jpeg';
import Eyeball2 from '../../Images/Procedimientos/Eyeball/Eyeball_2.jpeg';
import Eyeball3 from '../../Images/Procedimientos/Eyeball/Eyeball_3.jpeg';

const Slider = SlickModule.default ?? SlickModule;

const eyeballCoupon = COUPONS.find(
    coupon => coupon.code?.trim().toUpperCase() === 'EYEBALL70'
);

export default function ProceduresEyeball() {
    const location = useLocation();
    const [formCoupon, setFormCoupon] = useState('');

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant',
        });
    }, [location.pathname]);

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

    const settings = {
        dots: true,
        infinite: true,
        speed: 600,
        slidesToShow: 1,
        slidesToScroll: 1,
        arrows: true,
        autoplay: false,
        adaptiveHeight: false,
        accessibility: true,
        pauseOnHover: true,
    };

    return (
        <main className="procedures-eyeball">
            <header className="procedures-eyeball__header">
                <Link
                    to="/"
                    state={{ scrollToProcedures: true }}
                    className="procedures-eyeball__back"
                    aria-label="Volver a explorar los procedimientos"
                >
                    <span aria-hidden="true">←</span>
                    <span>Explorar otros procedimientos</span>
                </Link>
            </header>

            <section className="procedures-eyeball__slider">
                <Slider {...settings}>
                    <div className="procedures-eyeball__slide">
                        <img
                            src={Eyeball3}
                            alt="Procedimiento de tatuaje escleral realizado por Anton Gorbach"
                        />
                    </div>

                    <div className="procedures-eyeball__slide">
                        <img
                            src={Eyeball2}
                            alt="Detalle de modificación ocular"
                        />
                    </div>

                    <div className="procedures-eyeball__slide">
                        <img
                            src={Eyeball1}
                            alt="Resultado de tatuaje escleral"
                        />
                    </div>
                </Slider>
            </section>

            <section className="procedures-eyeball__description">
                <span className="procedures-eyeball__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION · México
                </span>

                <h1>Eyeball Tattoo</h1>

                <p>
                    El tatuaje escleral representa una de las expresiones más
                    singulares y definitivas de la modificación corporal
                    contemporánea. Mediante la introducción directa de
                    pigmento en la esclerótica —la estructura blanca que
                    recubre el globo ocular—, busca transformar la apariencia
                    de la mirada. Es una intervención extraordinaria que
                    exige comprender su complejidad y sus consecuencias
                    irreversibles.
                </p>

                <p>
                    Intervenir el ojo conlleva riesgos críticos, desde
                    infecciones severas y alteraciones anatómicas hasta la
                    pérdida permanente de la visión. No existen garantías
                    estéticas ni margen para el error.
                </p>

                <p>
                    Por este nivel de riesgo, la experiencia técnica y el
                    criterio de <strong>Anton Gorbach</strong> resultan
                    indispensables. Su enfoque se basa en la transparencia,
                    la evaluación rigurosa de cada caso y la comprensión de
                    las limitaciones de la disciplina.
                </p>

                <p>
                    <strong>
                        Si estás considerando este procedimiento, completa el
                        formulario a continuación para solicitar una
                        evaluación.
                    </strong>
                </p>
            </section>

            <section
                id="eyeball-booking"
                className="procedures-eyeball__booking"
            >
                <BookingForm initialCoupon={formCoupon} />
            </section>

            <section className="procedures-eyeball__footer">
                <Footer />
            </section>

            {eyeballCoupon && (
                <CouponModal
                    procedure={eyeballCoupon.procedure}
                    discount={eyeballCoupon.discount}
                    image={eyeballCoupon.image}
                    code={eyeballCoupon.code}
                    validityMonths={eyeballCoupon.validityMonths}
                    delay={5000}
                    storageKey="eyeballCouponSeenOnProcedurePage"
                    redirectTo={location.pathname}
                />
            )}
        </main>
    );
}