import React from 'react';
import './CoolTip.css';

const CoolTip = ({ text, children, className = '' }) => {
    return (
        <div className={`cooltip-wrapper ${className}`}>
            {children}
            <div className={`cooltip-content`}>
                {text}
            </div>
        </div>
    );
};

export default CoolTip;
