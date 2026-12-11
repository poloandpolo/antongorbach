import { useEffect, useState } from 'react';
import SlickModule from 'react-slick';
import { Link, useLocation } from 'react-router-dom';

import './styles/ProceduresSubdermalImplant.scss';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import BookingForm from '../components/BookingForm';
import Footer from '../components/Footer';
import useProcedureCoupon from '../hooks/useProcedureCoupon';

import { COUPONS } from '../data/coupons';

import Implant1 from '../../Images/Procedimientos/Subdermal Implant/Implant_1.jpeg';

const Slider = SlickModule.default ?? SlickModule;

const implantCoupon = COUPONS.find(
    coupon =>
        coupon.procedure?.trim().toLowerCase() ===
        'subdermal implant'
);

export default function ProceduresSubdermalImplant() {
    const location = useLocation();
    const [formCoupon, setFormCoupon] = useState('');

    const assignedCoupon = useProcedureCoupon(
        location.pathname,
        implantCoupon?.code,
        implantCoupon?.validityMonths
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
        <main className="procedures-subdermal-implant">
            <header className="procedures-subdermal-implant__header">
                <Link
                    to="/"
                    state={{ scrollToProcedures: true }}
                    className="procedures-subdermal-implant__back"
                    aria-label="Volver a explorar los procedimientos"
                >
                    <span aria-hidden="true">←</span>
                    <span>Explorar otros procedimientos</span>
                </Link>
            </header>

            <section className="procedures-subdermal-implant__slider">
                <Slider {...settings}>
                    <div className="procedures-subdermal-implant__slide">
                        <img
                            src={Implant1}
                            alt="Procedimiento de implante subdérmico"
                        />
                    </div>

                    <div className="procedures-subdermal-implant__slide">
                        <img
                            src="/images/subdermal-implant-2.jpg"
                            alt="Detalle de modificación corporal con implante subdérmico"
                        />
                    </div>

                    <div className="procedures-subdermal-implant__slide">
                        <img
                            src="/images/subdermal-implant-3.jpg"
                            alt="Resultado de un implante subdérmico"
                        />
                    </div>
                </Slider>
            </section>

            <section className="procedures-subdermal-implant__description">
                <span className="procedures-subdermal-implant__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION · MEXICO
                </span>

                <h1>Subdermal Implant</h1>

                <p>
                    Los implantes subdérmicos son una modificación corporal
                    que cambia el relieve de la piel mediante la colocación
                    de piezas bajo los tejidos. El diseño requiere considerar
                    la zona, la anatomía y las expectativas de cada persona.
                </p>

                <p>
                    El procedimiento puede implicar riesgos como infección,
                    sangrado, cicatrización anómala, rechazo o desplazamiento
                    del implante y posibles daños a estructuras cercanas. La
                    recuperación y el resultado varían según cada caso.
                </p>

                <p>
                    Cada proyecto se evalúa considerando la anatomía, los
                    materiales y la viabilidad del diseño. Para solicitar una
                    valoración e información sobre cuidados y riesgos,
                    completa el formulario a continuación.
                </p>
            </section>

            <section
                className="procedures-subdermal-implant__booking"
                data-booking-form
            >
                <BookingForm initialCoupon={formCoupon} />
            </section>

            <section className="procedures-subdermal-implant__footer">
                <Footer />
            </section>
        </main>
    );
}