import React from 'react';

import ProcedureCard from './ProcedureCard';
import './styles/ProcedureGrid.scss';

import Eyeball from '../../Images/Procedimientos/Eyeball/Eyeball_2.jpeg';
import Scarification from '../../Images/Procedimientos/scar.jpeg';
import Tongue from '../../Images/Procedimientos/tounge split.jpeg';
import Implant from '../../Images/Procedimientos/subdemal implants.jpeg';
import Ear from '../../Images/Procedimientos/Ear.jpg';
import Tattoo from '../../Images/Procedimientos/tattoo.jpeg';

const ProcedureGrid = () => {
    const procedures = [
        {
            slug: 'eyeball-tattoo',
            title: 'Eyeball Tattoo',
            path: '/procedures-eyeball',
            image: Eyeball,
        },
        {
            slug: 'scarification',
            title: 'Scarification',
            path: '/procedures-scarification',
            image: Scarification,
        },
        {
            slug: 'tongue-split',
            title: 'Tongue Split',
            path: '/procedures-tongue-split',
            image: Tongue,
        },
        {
            slug: 'subdermal-implant',
            title: 'Subdermal / Implant',
            path: '/procedures-subdermal-implant',
            image: Implant,
        },
        {
            slug: 'ear-pointing',
            title: 'Ear Pointing',
            path: '/procedures-ear-pointing',
            image: Ear,
        },
        {
            slug: 'tattoo',
            title: 'Tattoo',
            path: '/procedures-tattoo',
            image: Tattoo,
        },
    ];

    return (
        <section className="procedure-grid">
            <div className="procedure-grid__header">
                <h2>Procedimientos</h2>
            </div>

            <div className="procedure-grid__content">
                {procedures.map(procedure => (
                    <ProcedureCard
                        key={procedure.slug}
                        procedure={procedure}
                    />
                ))}
            </div>
        </section>
    );
};

export default ProcedureGrid;