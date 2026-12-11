import { useEffect, useState } from 'react';
import SlickModule from 'react-slick';
import { Link, useLocation } from 'react-router-dom';

import './styles/ProceduresScarification.scss';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import BookingForm from '../components/BookingForm';
import Footer from '../components/Footer';
import useProcedureCoupon from '../hooks/useProcedureCoupon';

import { COUPONS } from '../data/coupons';

import Scar1 from '../../Images/Procedimientos/Scarification/Scar_1.jpeg';
import Scar2 from '../../Images/Procedimientos/Scarification/Scar_2.jpeg';
import Scar3 from '../../Images/Procedimientos/Scarification/Scar_3.jpeg';

const Slider = SlickModule.default ?? SlickModule;

const scarificationCoupon = COUPONS.find(
    coupon =>
        coupon.procedure?.trim().toLowerCase() === 'scarification'
);

export default function ProceduresScarification() {
    const location = useLocation();
    const [formCoupon, setFormCoupon] = useState('');

    const assignedCoupon = useProcedureCoupon(
        location.pathname,
        scarificationCoupon?.code,
        scarificationCoupon?.validityMonths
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
        <main className="procedures-scarification">
            <header className="procedures-scarification__header">
                <Link
                    to="/"
                    state={{ scrollToProcedures: true }}
                    className="procedures-scarification__back"
                    aria-label="Volver a explorar los procedimientos"
                >
                    <span aria-hidden="true">←</span>
                    <span>Explorar otros procedimientos</span>
                </Link>
            </header>

            <section className="procedures-scarification__slider">
                <Slider {...settings}>
                    <div className="procedures-scarification__slide">
                        <img
                            src={Scar1}
                            alt="Trabajo de escarificación artística"
                        />
                    </div>

                    <div className="procedures-scarification__slide">
                        <img
                            src={Scar2}
                            alt="Detalle de un diseño de escarificación"
                        />
                    </div>

                    <div className="procedures-scarification__slide">
                        <img
                            src={Scar3}
                            alt="Resultado artístico de escarificación"
                        />
                    </div>
                </Slider>
            </section>

            <section className="procedures-scarification__description">
                <span className="procedures-scarification__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION · México
                </span>

                <h1>Scarification</h1>

                <p>
                    A través de incisiones y lesiones cuidadosamente
                    diseñadas, la escarificación crea composiciones
                    orgánicas que evolucionan durante la cicatrización,
                    dando lugar a relieves, contrastes y texturas
                    irrepetibles. Cada pieza constituye una transformación
                    permanente cuya apariencia final también depende de la
                    respuesta biológica de cada persona.
                </p>

                <p>
                    Por su naturaleza invasiva, existen riesgos y resultados
                    impredecibles, como infecciones, cicatrización
                    hipertrófica o queloide, alteraciones de la sensibilidad
                    y cambios en la pigmentación. La respuesta del tejido
                    varía y no se puede garantizar un acabado idéntico al
                    diseño inicial.
                </p>

                <p>
                    En el trabajo de Anton Gorbach, cada proyecto se aborda
                    desde el diseño anatómico personalizado y la evaluación
                    de cada caso. Para solicitar información sobre técnicas,
                    cuidados y riesgos, completa el formulario a
                    continuación.
                </p>
            </section>

            <section
                id="scarification-booking"
                className="procedures-scarification__booking"
            >
                <BookingForm initialCoupon={formCoupon} />
            </section>

            <section className="procedures-scarification__footer">
                <Footer />
            </section>
        </main>
    );
}