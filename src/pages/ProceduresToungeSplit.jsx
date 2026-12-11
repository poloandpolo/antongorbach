import { useEffect, useState } from 'react';
import SlickModule from 'react-slick';
import { Link, useLocation } from 'react-router-dom';

import './styles/ProceduresToungeSplit.scss';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import BookingForm from '../components/BookingForm';
import Footer from '../components/Footer';
import useProcedureCoupon from '../hooks/useProcedureCoupon';

import { COUPONS } from '../data/coupons';

import Tougue1 from '../../Images/Procedimientos/ToungeSplit/Tongue_1.jpeg';
import Tougue2 from '../../Images/Procedimientos/ToungeSplit/Tongue_2.jpeg';
import Tougue3 from '../../Images/Procedimientos/ToungeSplit/Tongue_3.jpeg';

const Slider = SlickModule.default ?? SlickModule;

const tongueSplitCoupon = COUPONS.find(
    coupon =>
        coupon.procedure?.trim().toLowerCase() === 'tongue split'
);

export default function ProceduresTongueSplit() {
    const location = useLocation();
    const [formCoupon, setFormCoupon] = useState('');

    const assignedCoupon = useProcedureCoupon(
        location.pathname,
        tongueSplitCoupon?.code,
        tongueSplitCoupon?.validityMonths
    );

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant',
        });
    }, [location.pathname]);

    useEffect(() => {
        if (assignedCoupon) {
            setFormCoupon(assignedCoupon);
        }
    }, [assignedCoupon]);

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
        <main className="procedures-tongue-split">
            <header className="procedures-tongue-split__header">
                <Link
                    to="/"
                    state={{ scrollToProcedures: true }}
                    className="procedures-tongue-split__back"
                    aria-label="Volver a explorar los procedimientos"
                >
                    <span aria-hidden="true">←</span>
                    <span>Explorar otros procedimientos</span>
                </Link>
            </header>

            <section className="procedures-tongue-split__slider">
                <Slider {...settings}>
                    <div className="procedures-tongue-split__slide">
                        <img
                            src={Tougue3}
                            alt="Procedimiento de bifurcación lingual"
                        />
                    </div>

                    <div className="procedures-tongue-split__slide">
                        <img
                            src={Tougue2}
                            alt="Detalle de modificación lingual"
                        />
                    </div>

                    <div className="procedures-tongue-split__slide">
                        <img
                            src={Tougue1}
                            alt="Resultado de una bifurcación lingual"
                        />
                    </div>
                </Slider>
            </section>

            <section className="procedures-tongue-split__description">
                <span className="procedures-tongue-split__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION · México
                </span>

                <h1>Tongue Split</h1>

                <p>
                    La bifurcación lingual, conocida internacionalmente como
                    <i> tongue split</i>, es una modificación corporal
                    compleja y permanente que cambia la forma de la lengua.
                    Cada caso requiere una valoración individual y una
                    conversación clara sobre sus posibles resultados.
                </p>

                <p>
                    El procedimiento puede implicar complicaciones, como
                    hemorragias, infecciones, alteraciones de la sensibilidad
                    o dificultades en el habla y la deglución. La recuperación
                    y los resultados varían de una persona a otra.
                </p>

                <p>
                    Si estás considerando esta modificación, completa el
                    formulario para solicitar una evaluación e información
                    individualizada sobre sus riesgos, limitaciones y
                    cuidados.
                </p>
            </section>

            <section
                className="procedures-tongue-split__booking"
                data-booking-form
            >
                <BookingForm initialCoupon={formCoupon} />
            </section>

            <section className="procedures-tongue-split__footer">
                <Footer />
            </section>
        </main>
    );
}