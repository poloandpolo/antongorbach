import { useEffect, useMemo, useRef, useState } from 'react';
import './styles/PriorityAppointmentTransferCheckout.scss';

const CONTACT_STORAGE_KEY = 'priorityBookingContact';

const transferInfo = {
    bank: import.meta.env.VITE_TRANSFER_BANK_NAME || '',
    holder: import.meta.env.VITE_TRANSFER_ACCOUNT_HOLDER || '',
    clabe: import.meta.env.VITE_TRANSFER_CLABE || '',
    cardNumber: import.meta.env.VITE_TRANSFER_CARD_NUMBER || '',
    whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
};

function getPriorityContact() {
    try {
        const savedContact = sessionStorage.getItem(CONTACT_STORAGE_KEY);
        return savedContact ? JSON.parse(savedContact) : null;
    } catch {
        return null;
    }
}

function getTodayInMexicoCity() {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Mexico_City',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts
            .filter(part => part.type !== 'literal')
            .map(part => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
}

async function readResponse(response) {
    return response.json().catch(() => ({}));
}

function formatMoney(amountMinor, currency = 'mxn') {
    if (!Number.isFinite(amountMinor)) return '—';

    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: currency.toUpperCase(),
    }).format(amountMinor / 100);
}

function formatDate(date) {
    if (!date) return '';

    return new Intl.DateTimeFormat('es-MX', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(`${date}T12:00:00Z`));
}

export default function PriorityAppointmentTransferCheckout() {
    const [contact] = useState(getPriorityContact);

    const [date, setDate] = useState('');
    const [slots, setSlots] = useState([]);
    const [selectedTime, setSelectedTime] = useState('');
    const [checkingDate, setCheckingDate] = useState(false);

    const [priceQuote, setPriceQuote] = useState(null);
    const [loadingPrice, setLoadingPrice] = useState(true);
    const [priceError, setPriceError] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showTransferDetails, setShowTransferDetails] = useState(false);

    const availabilityRequest = useRef(null);
    const minDate = getTodayInMexicoCity();

    const selectedSlot = slots.find(
        slot => slot.start === selectedTime
    );

    const formattedDate = useMemo(
        () => formatDate(date),
        [date]
    );

    const whatsappLink = useMemo(() => {
        if (!transferInfo.whatsapp) return '';

        const message = [
            'Hola, enviaré el comprobante de mi anticipo para una cita prioritaria.',
            `Nombre: ${contact?.name || 'Cliente'}`,
            `Fecha: ${formattedDate || 'Por confirmar'}`,
            `Horario: ${selectedSlot
                ? `${selectedSlot.start} - ${selectedSlot.end}`
                : 'Por confirmar'
            }`,
            `Importe del anticipo: ${priceQuote
                ? formatMoney(
                    priceQuote.amountMinor,
                    priceQuote.currency
                )
                : 'Por confirmar'
            }`,
            'Adjunto mi comprobante de depósito.',
        ].join('\n');

        return `https://wa.me/${transferInfo.whatsapp}?text=${encodeURIComponent(
            message
        )}`;
    }, [contact, formattedDate, priceQuote, selectedSlot]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadPrice() {
            setLoadingPrice(true);
            setPriceError('');

            try {
                const response = await fetch(
                    '/api/payments/priority-price',
                    { signal: controller.signal }
                );

                const data = await readResponse(response);

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        'No se pudo consultar el importe del anticipo.'
                    );
                }

                if (
                    !Number.isFinite(data.amountMinor) ||
                    !Number.isFinite(data.usdAmount) ||
                    !Number.isFinite(data.exchangeRate) ||
                    !data.currency
                ) {
                    throw new Error(
                        'El servidor devolvió una cotización incompleta.'
                    );
                }

                setPriceQuote(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setPriceError(
                        err.message ||
                        'No se pudo consultar el importe del anticipo.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingPrice(false);
                }
            }
        }

        loadPrice();

        return () => controller.abort();
    }, []);

    const handleDateChange = async event => {
        const selectedDate = event.target.value;

        availabilityRequest.current?.abort();

        setDate(selectedDate);
        setSlots([]);
        setSelectedTime('');
        setShowTransferDetails(false);
        setError('');

        if (!selectedDate) return;

        const controller = new AbortController();
        availabilityRequest.current = controller;
        setCheckingDate(true);

        try {
            const response = await fetch(
                `/api/appointments/availability?date=${encodeURIComponent(
                    selectedDate
                )}`,
                { signal: controller.signal }
            );

            const data = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'No se pudo consultar la disponibilidad.'
                );
            }

            const availableSlots = Array.isArray(data.slots)
                ? data.slots
                : [];

            setSlots(availableSlots);

            if (availableSlots.length === 0) {
                setError(
                    'No hay horarios disponibles para esa fecha. Elige otro día.'
                );
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                setSlots([]);
                setError(
                    err.message ||
                    'No se pudo consultar la disponibilidad.'
                );
            }
        } finally {
            if (!controller.signal.aborted) {
                setCheckingDate(false);
            }
        }
    };

    const handleContinue = async () => {
        if (!date || !selectedTime || loading || !priceQuote) return;

        if (!contact?.bookingId || !contact?.name || !contact?.phone) {
            setError(
                'No encontramos tus datos de contacto. Regresa al formulario y envíalo de nuevo.'
            );
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Comprueba que el horario siga libre antes de mostrar
            // las instrucciones para el depósito.
            const response = await fetch(
                `/api/appointments/availability?date=${encodeURIComponent(
                    date
                )}`
            );

            const data = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    'No se pudo verificar el horario. Inténtalo de nuevo.'
                );
            }

            const latestSlots = Array.isArray(data.slots)
                ? data.slots
                : [];

            const stillAvailable = latestSlots.some(
                slot => slot.start === selectedTime
            );

            if (!stillAvailable) {
                setSlots(latestSlots);
                setSelectedTime('');
                throw new Error(
                    'Ese horario acaba de dejar de estar disponible. Elige otro.'
                );
            }

            setSlots(latestSlots);
            setShowTransferDetails(true);
        } catch (err) {
            setError(
                err.message ||
                'No se pudo continuar. Inténtalo de nuevo.'
            );
        } finally {
            setLoading(false);
        }
    };

    const displayCurrency = priceQuote?.currency || 'mxn';

    return (
        <main className="priority-transfer-checkout">
            <header className="priority-transfer-checkout__header">
                <a
                    className="priority-transfer-checkout__back"
                    href="/"
                >
                    ← Volver
                </a>

                <span className="priority-transfer-checkout__eyebrow">
                    ANTON GORBACH · BODY MODIFICATION
                </span>

                <h1>Agenda tu cita prioritaria</h1>

                <p>
                    Elige una fecha y un horario. Después podrás realizar el
                    depósito del anticipo y enviar tu comprobante por
                    WhatsApp.
                </p>
            </header>

            <div className="priority-transfer-checkout__grid">
                <section
                    className="priority-transfer-checkout__panel"
                    aria-labelledby="transfer-date-title"
                >
                    <span className="priority-transfer-checkout__step">
                        PASO 1
                    </span>

                    <h2 id="transfer-date-title">
                        Selecciona fecha y horario
                    </h2>

                    <label htmlFor="transfer-date">
                        Fecha para tu cita
                    </label>

                    <input
                        id="transfer-date"
                        className="priority-transfer-checkout__date"
                        type="date"
                        min={minDate}
                        value={date}
                        onChange={handleDateChange}
                        disabled={loading}
                    />

                    {checkingDate && (
                        <p className="priority-transfer-checkout__notice">
                            Consultando horarios disponibles…
                        </p>
                    )}

                    {date && !checkingDate && slots.length > 0 && (
                        <>
                            <label htmlFor="transfer-time">
                                Horario disponible
                            </label>

                            <select
                                id="transfer-time"
                                className="priority-transfer-checkout__time"
                                value={selectedTime}
                                onChange={event => {
                                    setSelectedTime(event.target.value);
                                    setShowTransferDetails(false);
                                    setError('');
                                }}
                                disabled={loading}
                            >
                                <option value="">
                                    Selecciona un horario
                                </option>

                                {slots.map(slot => (
                                    <option
                                        key={slot.start}
                                        value={slot.start}
                                    >
                                        {slot.start} – {slot.end}
                                    </option>
                                ))}
                            </select>
                        </>
                    )}

                    {selectedSlot && (
                        <p className="priority-transfer-checkout__selected">
                            Cita seleccionada: {formattedDate}, de{' '}
                            {selectedSlot.start} a {selectedSlot.end}
                        </p>
                    )}

                    {error && (
                        <p
                            className="priority-transfer-checkout__error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    {!showTransferDetails && (
                        <button
                            className="priority-transfer-checkout__continue"
                            type="button"
                            disabled={
                                !date ||
                                !selectedTime ||
                                checkingDate ||
                                loading ||
                                loadingPrice ||
                                !priceQuote
                            }
                            onClick={handleContinue}
                        >
                            {loading
                                ? 'VERIFICANDO HORARIO…'
                                : 'CONTINUAR CON EL PAGO'}
                        </button>
                    )}
                </section>

                <aside
                    className="priority-transfer-checkout__summary"
                    aria-label="Resumen del anticipo"
                >
                    <span className="priority-transfer-checkout__step">
                        RESUMEN
                    </span>

                    <h2>Prioridad de cita</h2>

                    <p>Cliente: {contact?.name || '—'}</p>

                    {selectedSlot && (
                        <p>
                            {formattedDate}
                            <br />
                            {selectedSlot.start} – {selectedSlot.end}
                        </p>
                    )}

                    <div className="priority-transfer-checkout__total">
                        <span>Anticipo</span>
                        <strong>
                            {loadingPrice
                                ? 'Consultando…'
                                : priceQuote
                                    ? formatMoney(
                                        priceQuote.amountMinor,
                                        displayCurrency
                                    )
                                    : 'No disponible'}
                        </strong>
                    </div>

                    {priceQuote && (
                        <p className="priority-transfer-checkout__usd">
                            Equivalente a{' '}
                            {new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'USD',
                            }).format(priceQuote.usdAmount)}{' '}
                            USD
                            <p>
                                <small>
                                Tipo de cambio: 1 USD ={' '}
                                {Number(priceQuote.exchangeRate).toFixed(4)} MXN
                                {priceQuote.rateDate ? ` · ${priceQuote.rateDate}` : ''}
                            </small>
                            </p>
                        </p>

                    )}

                    {priceError && (
                        <p
                            className="priority-transfer-checkout__error"
                            role="alert"
                        >
                            {priceError}
                        </p>
                    )}
                </aside>
            </div>

            {showTransferDetails && priceQuote && (
                <section
                    className="priority-transfer-checkout__transfer"
                    aria-labelledby="transfer-details-title"
                >
                    <span className="priority-transfer-checkout__step">
                        PASO 2
                    </span>

                    <h2 id="transfer-details-title">
                        Realiza el depósito
                    </h2>

                    <p>
                        Deposita exactamente{' '}
                        <strong>
                            {formatMoney(
                                priceQuote.amountMinor,
                                priceQuote.currency
                            )}
                        </strong>{' '}
                        para tu anticipo.
                    </p>

                    <dl className="priority-transfer-checkout__bank-details">
                        <div>
                            <dt>Banco</dt>
                            <dd>
                                {transferInfo.bank || 'Configura el banco'}
                            </dd>
                        </div>

                        <div>
                            <dt>Titular de la cuenta</dt>
                            <dd>
                                {transferInfo.holder ||
                                    'Configura el titular'}
                            </dd>
                        </div>

                        <div>
                            <dt>CLABE</dt>
                            <dd>
                                {transferInfo.clabe || 'Configura la CLABE'}
                            </dd>
                        </div>

                        <div>
                            <dt>Número de tarjeta</dt>
                            <dd>
                                {transferInfo.cardNumber ||
                                    'Configura el número de tarjeta'}
                            </dd>
                        </div>
                    </dl>

                    <p className="priority-transfer-checkout__whatsapp-copy">
                        Cuando realices el depósito, envía tu recibo por
                        WhatsApp para que podamos revisarlo.
                    </p>

                    {whatsappLink ? (
                        <a
                            className="priority-transfer-checkout__whatsapp"
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            ENVIAR RECIBO POR WHATSAPP
                            <span aria-hidden="true"> ↗</span>
                        </a>
                    ) : (
                        <p
                            className="priority-transfer-checkout__error"
                            role="alert"
                        >
                            Falta configurar el número de WhatsApp.
                        </p>
                    )}

                    <small>
                        La fecha y el horario no quedan confirmados hasta
                        revisar el comprobante y registrar el pago.
                    </small>
                </section>
            )}
        </main>
    );
}