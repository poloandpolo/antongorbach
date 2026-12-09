import eyeballCouponImage from '../../Images/Procedimientos/Eyeball/Eyeball_3.jpeg';
import scarificationCouponImage from '../../Images/Procedimientos/Scarification/Scar_2.jpeg';
import tongueSplitCouponImage from '../../Images/Procedimientos/ToungeSplit/Tongue_1.jpeg';
import implantCouponImage from '../../Images/Procedimientos/Subdermal Implant/Implant_1.jpeg';
import earPointingCouponImage from '../../Images/Procedimientos/Ear Pointing/Ear_3.jpeg';
import tattooCouponImage from '../../Images/Procedimientos/Tattoo/Tatto_3.jpeg';

export const COUPONS = [
    {
        code: 'EYEBALL70',
        procedure: 'Eyeball Tattoo',
        discount: 70,
        image: eyeballCouponImage,
        validityMonths: 12,
        description: 'Promoción de tatuaje escleral.',
        automatic: true,
    },
    {
        code: 'SCAR50',
        procedure: 'Scarification',
        discount: 50,
        image: scarificationCouponImage,
        validityMonths: 5,
        description: '50% de descuento en escarificación.',
        automatic: false,
    },
    {
        code: 'TONGUE60',
        procedure: 'Tongue Split',
        discount: 60,
        image: tongueSplitCouponImage,
        validityMonths: 6,
        description: 'Promoción de tongue split.',
        automatic: false,
    },
    {
        code: 'IMPLANT60',
        procedure: 'Subdermal Implant',
        discount: 60,
        image: implantCouponImage,
        validityMonths: 6,
        description: 'Promoción de implantes subdérmicos.',
        automatic: false,
    },
    {
        code: 'EAR50',
        procedure: 'Ear Pointing',
        discount: 50,
        image: earPointingCouponImage,
        validityMonths: 5,
        description: 'Promoción de Ear Pointing.',
        automatic: false,
    },
    {
        code: 'TATTOO40',
        procedure: 'Tattoo',
        discount: 40,
        image: tattooCouponImage,
        validityMonths: 3,
        description: 'Promoción de tatuajes.',
        automatic: false,
    },
];