import React from 'react';
import arrowIcon from '../assets/arrow-right.svg';

const DistroItem = ({icon, name, categories = [], link}) => {

    const getTagClass = (cat) => {
        if (!cat) return '';
        const c = cat.toLowerCase();
        if (c.includes('iniciantes')) return 'beginner';
        if (c.includes('game')) return 'games';
        if (c.includes('fraco') || c.includes('low')) return 'low-spec';
        if (c.includes('atomica') || c.includes('atômica')) return 'atomic';
        if (c.includes('pendrive')) return 'pendrive';
        if (c.includes('minimalista')) return 'minimalist';
        if (c.includes('recomendado')) return 'recommended';
        if (c.includes('popular')) return 'popular';
        return 'advanced';
    };

    return (
        <a href={link} target="_blank" rel="noopener noreferrer" className="distros-item-link">
            <div className="distros-item">
                <div className="distro-logoname">
                    <img src={icon} alt={name} className="distro-icon"/>
                    <span className="distro-name">{name}</span>
                </div>
                <div className="distro-info-wrapper">
                    <div className="distro-tags-container">
                        {categories && categories.length > 0 && categories.map((cat, index) => (
                            <span key={index} className={`distro-tag ${getTagClass(cat)}`}>
                                {cat}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="distro-arrow-wrapper">
                    <img src={String(arrowIcon)} alt="Ir" className="distro-arrow-svg" />
                </div>
            </div>
        </a>
    );
};

export default DistroItem;
