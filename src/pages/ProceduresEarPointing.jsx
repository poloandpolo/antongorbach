import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import SlickModule from 'react-slick';

import './styles/ProceduresEarPointing.scss';

import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import BookingForm from '../components/BookingForm';
import Footer from '../components/Footer';
import useProcedureCoupon from '../hooks/useProcedureCoupon';

import EarPointing1 from '../../Images/Procedimientos/Ear Pointing/Ear_1.jpg';
import EarPointing2 from '../../Images/Procedimientos/Ear Pointing/Ear_2.jpg';
import EarPointing3 from '../../Images/Procedimientos/Ear Pointing/Ear_3.jpeg';

const Slider = SlickModule.default ?? SlickModule;

export default function ProceduresEarPointing() {
    const location = useLocation();

    const [formCoupon, setFormCoupon] = useState('');

    const assignedCoupon = useProcedureCoupon(
        location.pathname,
        'EAR50',
        5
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
        <main className="procedures-ear-pointing">
            <header className="procedures-ear-pointing__header">
                <Link
                    to="/"
                    state={{ scrollToProcedures: true }}
                    className="procedures-ear-pointing__back"
                    aria-label="Volver a explorar los procedimientos"
                >
                    <span aria-hidden="true">←</span>
                    <span>Explorar otros procedimientos</span>
                </Link>
            </header>

            <section className="procedures-ear-pointing__slider">
                <Slider {...settings}>
                    <div className="procedures-ear-pointing__slide">
                        <img
                            src={EarPointing3}
                            alt="Procedimiento de Ear Pointing"
                        />
                    </div>

                    <div className="procedures-ear-pointing__slide">
                        <img
                            src={EarPointing2}
                            alt="Detalle del procedimiento Ear Pointing"
                        />
                    </div>

                    <div className="procedures-ear-pointing__slide">
                        <img
                            src={EarPointing1}
                            alt="Resultado de Ear Pointing"
                        />
                    </div>
                </Slider>
            </section>

            <section className="procedures-ear-pointing__description">
                <span className="procedures-ear-pointing__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION · México
                </span>

                <h1>Ear Pointing</h1>

                <p>
                    Ear Pointing es una modificación corporal que cambia la
                    forma de la oreja para darle una apariencia puntiaguda.
                    Cada caso requiere una valoración individual de la
                    anatomía, las expectativas y los cuidados necesarios.
                </p>

                <p>
                    Como toda modificación corporal, puede implicar riesgos y
                    un proceso de recuperación. Los resultados y la
                    cicatrización varían entre personas, por lo que es
                    importante recibir información clara antes de tomar una
                    decisión.
                </p>

                <p>
                    <strong>
                        Para solicitar información sobre el procedimiento,
                        completa el formulario a continuación.
                    </strong>
                </p>
            </section>

            <section
                id="ear-pointing-booking"
                className="procedures-ear-pointing__booking"
            >
                <BookingForm initialCoupon={formCoupon} />
            </section>

            <section className="procedures-ear-pointing__footer">
                <Footer />
            </section>
        </main>
    );
}